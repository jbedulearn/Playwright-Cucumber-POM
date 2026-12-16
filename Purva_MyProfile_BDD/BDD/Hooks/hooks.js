const fs = require('fs');
const path = require('path');
const { BeforeAll, AfterAll, Before, After, AfterStep, setDefaultTimeout } = require('@cucumber/cucumber');
const BrowserUtility = require('../../utils/BrowserUtility');
const EvidenceManager = require('../../utils/EvidenceManager');
const DateTimeUtils = require('../../utils/DateTimeUtils');
const ReportGenerator = require('../../utils/ReportGenerator');
const UserDetailsPageAction = require('../../tests/PageAction/UserDetailsPageAction');

// Increase Cucumber step timeout to 120 seconds for slow visual pacing and cross-browser runs
setDefaultTimeout(120 * 1000);

const rootDir = path.join(__dirname, '../..');
const authDir = path.join(rootDir, '.auth');
const authFile = path.join(authDir, 'state.json');

const evidenceManager = new EvidenceManager(rootDir);

let sharedBrowser = null;
let activeBrowserName = 'chrome';

BeforeAll(async function () {
  // Pick browser from BROWSER env var or --world-parameters (chrome | chromium | edge | firefox | webkit)
  activeBrowserName = (process.env.BROWSER || this.parameters?.browser || 'chrome').toLowerCase().trim();
  const headless = process.env.HEADLESS === 'true';

  sharedBrowser = await BrowserUtility.launchBrowser(activeBrowserName, headless);

  // Check if saved login session (.auth/state.json) is still active
  if (fs.existsSync(authFile)) {
    let checkContext;
    try {
      checkContext = await sharedBrowser.newContext({
        storageState: authFile,
        viewport: { width: 1366, height: 768 },
      });

      const checkPage = await checkContext.newPage();
      await checkPage.goto('https://learning.edureka.co/my-profile', {
        waitUntil: 'commit',
        timeout: 30000,
      });
      await checkPage.locator('h4:has-text("User Details")').first().waitFor({ state: 'visible', timeout: 25000 });
      await checkContext.close();
      return;
    } catch {
      if (checkContext) await checkContext.close().catch(() => {});
    }
  }

  // Fresh login if no saved session or session expired
  const loginContext = await sharedBrowser.newContext({
    viewport: { width: 1366, height: 768 },
  });
  try {
    const loginPage = await loginContext.newPage();
    const action = new UserDetailsPageAction(loginPage);
    const email = process.env.EDUREKA_EMAIL || 'purvawork123@gmail.com';
    const password = process.env.EDUREKA_PASSWORD || 'Work@123';
    await action.openApp();
    await action.login(email, password);

    fs.mkdirSync(authDir, { recursive: true });
    await loginContext.storageState({ path: authFile });
  } finally {
    await loginContext.close().catch(() => {});
  }
});

Before(async function (scenario) {
  this.evidenceManager = evidenceManager;
  this.evidenceMeta = evidenceManager.beginScenario(scenario, activeBrowserName);

  const gherkinCtx = ReportGenerator.extractGherkinScenarioContext(scenario);
  const rawUri = scenario.gherkinDocument?.uri || '';
  const featureFile = rawUri
    ? path.relative(rootDir, path.resolve(rootDir, rawUri)).replace(/\\/g, '/')
    : '';

  this._gherkinStepMetaMap = gherkinCtx.stepMetaMap;
  this.reportRecord = {
    runId: this.evidenceMeta.runId,
    runDate: this.evidenceMeta.runDate,
    testCaseId: this.evidenceMeta.testCaseId,
    scenarioName: scenario.pickle?.name || this.evidenceMeta.scenarioName,
    featureName: gherkinCtx.featureName,
    featureFile,
    scenarioLine: gherkinCtx.scenarioLine,
    moduleName: this.evidenceMeta.moduleName,
    category: this.evidenceMeta.testCategory,
    browser: this.evidenceMeta.browserName,
    workerId: this.evidenceMeta.workerId,
    rowId: this.evidenceMeta.rowId,
    attemptId: this.evidenceMeta.attemptId,
    tags: (scenario.pickle?.tags || []).map((t) => t.name),
    startedAt: new Date().toISOString(),
    startedAtIst: DateTimeUtils.formatIstDisplayTimestamp(new Date()),
    startedPerfMs: Date.now(),
    steps: [],
    testDataRows: [...gherkinCtx.autoTestDataRows],
    screenshots: [],
    recordings: [],
    status: 'Passed',
    errorMessage: '',
    failedStep: null,
  };

  this.recordReportTestData = (source, data) => {
    if (this.reportRecord) {
      this.reportRecord.testDataRows.push({ source, data });
    }
  };

  // Create an isolated browser context per scenario with dedicated temp video recording folder
  const contextOptions = {
    viewport: { width: 1366, height: 768 },
    recordVideo: {
      dir: this.evidenceMeta.tempVideoDir,
      size: { width: 1280, height: 720 },
    },
  };
  if (fs.existsSync(authFile)) {
    contextOptions.storageState = authFile;
  }

  this.context = await sharedBrowser.newContext(contextOptions);
  this.page = await this.context.newPage();

  // Lightweight hook helper for data-driven steps to capture row-indexed intermediate screenshots
  this.captureStepEvidence = async (captureId = 'Step01', rowIndex = null) => {
    return await evidenceManager.captureIntermediateScreenshot(this.page, this.evidenceMeta, captureId, rowIndex);
  };
});

AfterStep(async function (step) {
  if (!this.reportRecord) return;

  const astId = step.pickleStep?.astNodeIds?.[0];
  const stepMeta = (astId && this._gherkinStepMetaMap?.get(astId)) || {};
  const durationObj = step.result?.duration || {};
  const durationMs = Math.round(
    (Number(durationObj.seconds) || 0) * 1000 + (Number(durationObj.nanos) || 0) / 1e6
  );
  const status = EvidenceManager.identifyExecutionStatus(step.result);
  const errorMessage = step.result?.message || step.result?.exception?.message || '';

  const entry = {
    keyword: stepMeta.keyword || 'Step',
    text: step.pickleStep?.text || stepMeta.text || '',
    line: stepMeta.line || this.reportRecord.scenarioLine || '-',
    status,
    durationMs,
    errorMessage,
  };

  this.reportRecord.steps.push(entry);
  if (status !== 'Passed' && !this.reportRecord.failedStep) {
    this.reportRecord.failedStep = entry;
    this.reportRecord.errorMessage = errorMessage;
  }
});

After(async function (scenario) {
  if (!this.evidenceMeta) return;

  let outcome = null;
  try {
    outcome = await evidenceManager.finalizeScenarioEvidence({
      page: this.page,
      context: this.context,
      meta: this.evidenceMeta,
      scenarioResult: scenario.result,
      attachFn: typeof this.attach === 'function' ? this.attach.bind(this) : null,
    });
  } catch (err) {
    console.warn(`[Evidence] Error during evidence finalization (${this.evidenceMeta.testCaseId}): ${err.message}`);
  } finally {
    this.page = null;
    this.context = null;
  }

  if (this.reportRecord) {
    this.reportRecord.status =
      outcome?.executionStatus || EvidenceManager.identifyExecutionStatus(scenario.result);
    this.reportRecord.durationMs = Math.max(
      0,
      Date.now() - (this.reportRecord.startedPerfMs || Date.now())
    );
    this.reportRecord.screenshots = outcome?.savedScreenshots || [];
    this.reportRecord.recordings = outcome?.savedRecordings || [];
    if (this.reportRecord.status !== 'Passed' && !this.reportRecord.errorMessage) {
      this.reportRecord.errorMessage =
        scenario.result?.message || scenario.result?.exception?.message || '';
    }

    const runTempDir = path.join(rootDir, '.evidence-temp', this.evidenceMeta.runId);
    fs.mkdirSync(runTempDir, { recursive: true });
    const recordsFile = path.join(runTempDir, `records_${process.pid}.jsonl`);
    fs.appendFileSync(recordsFile, `${JSON.stringify(this.reportRecord)}\n`, 'utf8');
  }
});

AfterAll(async function () {
  const runId = evidenceManager.runContext.runId;
  const runDate = evidenceManager.runContext.runDate;
  try {
    const records = ReportGenerator.collectRunRecords(rootDir, runId);
    ReportGenerator.generateAllReports({
      projectRoot: rootDir,
      runId,
      runDate,
      scenarios: records,
      silent: Boolean(process.env.CROSS_BROWSER_PARALLEL),
    });

    if (!process.env.CROSS_BROWSER_PARALLEL) {
      const runTempDir = path.join(rootDir, '.evidence-temp', runId);
      if (fs.existsSync(runTempDir)) {
        for (const f of fs.readdirSync(runTempDir)) {
          if (f.startsWith('records_') && f.endsWith('.jsonl')) {
            fs.rmSync(path.join(runTempDir, f), { force: true });
          }
        }
      }
    }
  } catch (err) {
    console.warn(`[ReportGenerator] Failed to build reports in AfterAll: ${err.message}`);
  }

  if (sharedBrowser) {
    // Cap browser shutdown wait so AfterAll cannot hit Cucumber's step timeout
    await Promise.race([
      sharedBrowser.close().catch(() => {}),
      new Promise((resolve) => setTimeout(resolve, 5000)),
    ]);
    sharedBrowser = null;
  }

  evidenceManager.cleanupRunTempIfEmpty();
});
