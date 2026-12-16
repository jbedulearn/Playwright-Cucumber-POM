const fs = require('fs');
const path = require('path');
const { BeforeAll, AfterAll, Before, After, setDefaultTimeout } = require('@cucumber/cucumber');
const BrowserUtility = require('../../tests/BaseClass/BrowserUtility');
const EvidenceManager = require('../../tests/BaseClass/EvidenceManager');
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

After(async function (scenario) {
  if (!this.evidenceMeta) return;

  try {
    await evidenceManager.finalizeScenarioEvidence({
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
});

AfterAll(async function () {
  if (sharedBrowser) {
    await sharedBrowser.close().catch(() => {});
    sharedBrowser = null;
  }
  evidenceManager.cleanupRunTempIfEmpty();
});
