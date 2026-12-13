const fs = require('fs');
const path = require('path');
const { BeforeAll, AfterAll, Before, After, setDefaultTimeout } = require('@cucumber/cucumber');
const BrowserUtility = require('../../tests/BaseClass/BrowserUtility');
const UserDetailsPageAction = require('../../tests/PageAction/UserDetailsPageAction');

// Increase Cucumber step timeout to 120 seconds for slow visual pacing and cross-browser runs
setDefaultTimeout(120 * 1000);

const rootDir = path.join(__dirname, '../..');
const authDir = path.join(rootDir, '.auth');
const authFile = path.join(authDir, 'state.json');

const screenshotsDir = path.join(rootDir, 'screenshots');
const recordingsDir = path.join(rootDir, 'recordings');
let tempVideoDir = path.join(recordingsDir, '.tmp');

let sharedBrowser;
let activeBrowserName = 'chrome';
let currentFeatureUri = null;
let currentGroupKey = null;
let currentRecordingCategory = 'positive';
let groupScenarioNames = [];
let featureContext = null;
let featurePage = null;
let scenarioCounter = 0;
let runDate = new Date();
const runSavedFileCounts = new Map();

// Helper: clean filename for Windows paths
function cleanName(text) {
  return String(text)
    .replace(/[<>:"/\\|?*]+/g, '')
    .replace(/\s+/g, '_')
    .slice(0, 60);
}

// Helper: save 1 video recording per feature + positive/negative group inside recordings/<DD MMM YYYY>/<positive|negative>/
async function saveFeatureRecording() {
  if (!featurePage || !featureContext || !currentFeatureUri) return;

  const featureName = path.basename(currentFeatureUri, '.feature');
  const video = featurePage.video();

  await featurePage.close().catch(() => {});
  if (video) {
    const targetDir = BrowserUtility.ensureRecordingDir(recordingsDir, currentRecordingCategory, runDate);
    const uniqueScenarios = new Set(groupScenarioNames);
    // Include scenario name when only a single scenario (or single Scenario Outline) ran in this group
    const baseName =
      uniqueScenarios.size === 1
        ? `${featureName}_${cleanName(groupScenarioNames[0])}`
        : featureName;

    const countKey = `${currentRecordingCategory}::${baseName}::${activeBrowserName}`;
    const partNumber = (runSavedFileCounts.get(countKey) || 0) + 1;
    runSavedFileCounts.set(countKey, partNumber);

    const partSuffix = partNumber > 1 ? `_part${partNumber}` : '';
    const fileName = `${baseName}${partSuffix}_${activeBrowserName}.webm`;
    const outputVideoPath = path.join(targetDir, fileName);
    await video.saveAs(outputVideoPath).catch(() => {});
  }
  await featureContext.close().catch(() => {});

  featurePage = null;
  featureContext = null;
}

BeforeAll(async function () {
  runDate = new Date();
  // Pick browser from BROWSER env var or --world-parameters (chrome | edge | webkit)
  activeBrowserName = (process.env.BROWSER || this.parameters?.browser || 'chrome').toLowerCase().trim();
  const headless = process.env.HEADLESS === 'true';

  // Use browser-specific temp video folder so parallel cross-browser runs never collide
  tempVideoDir = path.join(recordingsDir, `.tmp_${activeBrowserName}`);

  // Ensure base screenshots and browser-isolated temp recordings folders exist
  fs.mkdirSync(screenshotsDir, { recursive: true });
  fs.mkdirSync(recordingsDir, { recursive: true });
  fs.mkdirSync(tempVideoDir, { recursive: true });

  sharedBrowser = await BrowserUtility.launchBrowser(activeBrowserName, headless);

  // Check if saved login session (.auth/state.json) is still active
  if (fs.existsSync(authFile)) {
    let checkContext;
    try {
      checkContext = await sharedBrowser.newContext({
        storageState: authFile,
        viewport: { width: 1366, height: 768 }
      });

      const checkPage = await checkContext.newPage();
      await checkPage.goto('https://learning.edureka.co/my-profile', {
        waitUntil: 'commit',
        timeout: 30000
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
    viewport: { width: 1366, height: 768 }
  });
  const loginPage = await loginContext.newPage();
  const action = new UserDetailsPageAction(loginPage);
  await action.openApp();
  await action.login('purvawork123@gmail.com', 'Work@123');

  fs.mkdirSync(authDir, { recursive: true });
  await loginContext.storageState({ path: authFile });
  await loginContext.close();
});

Before(async function (scenario) {
  const featureUri = scenario.gherkinDocument?.uri || 'Feature';
  const hasNegativeTag = (scenario.pickle?.tags || []).some((tag) => tag.name.toLowerCase() === '@negative');
  const scenarioCategory = hasNegativeTag ? 'negative' : 'positive';
  const groupKey = `${featureUri}::${scenarioCategory}`;

  if (featureUri !== currentFeatureUri) {
    scenarioCounter = 0;
  }

  // Start a new recorded context whenever feature or positive/negative category changes
  if (groupKey !== currentGroupKey) {
    await saveFeatureRecording();
    currentFeatureUri = featureUri;
    currentGroupKey = groupKey;
    currentRecordingCategory = scenarioCategory;
    groupScenarioNames = [];

    featureContext = await sharedBrowser.newContext({
      storageState: authFile,
      viewport: { width: 1366, height: 768 },
      recordVideo: {
        dir: tempVideoDir,
        size: { width: 1280, height: 720 }
      }
    });
    featurePage = await featureContext.newPage();
  }

  groupScenarioNames.push(scenario.pickle?.name || 'Scenario');
  this.page = featurePage;
});

After(async function (scenario) {
  if (!this.page) return;

  scenarioCounter++;
  const featureName = path.basename(scenario.gherkinDocument?.uri || 'Feature', '.feature');
  const scenarioName = cleanName(scenario.pickle?.name || 'Scenario');
  const isFailed = scenario.result?.status === 'FAILED';
  const hasNegativeTag = (scenario.pickle?.tags || []).some((tag) => tag.name.toLowerCase() === '@negative');

  // Store negative or failed screenshots in screenshots/<DD MMM YYYY>/negative/<Feature>/, positive in screenshots/<DD MMM YYYY>/positive/<Feature>/
  const shotCategory = isFailed || hasNegativeTag ? 'negative' : 'positive';
  const targetFolder = BrowserUtility.ensureDatedDir(screenshotsDir, shotCategory, featureName, runDate);

  const fileName = `${scenarioCounter}_${scenarioName}_${activeBrowserName}.png`;
  const screenshotPath = path.join(targetFolder, fileName);

  try {
    const buffer = await this.page.screenshot({ path: screenshotPath, timeout: 15000, animations: 'disabled' });
    if (isFailed) {
      this.attach(buffer, 'image/png');
    }
  } catch {
    // Fallback via CDP if a slow webfont hangs Playwright's font-ready wait in Chrome/Edge
    try {
      const cdp = await this.page.context().newCDPSession(this.page);
      const { data } = await cdp.send('Page.captureScreenshot', { format: 'png' });
      const buffer = Buffer.from(data, 'base64');
      fs.writeFileSync(screenshotPath, buffer);
      await cdp.detach().catch(() => {});
      if (isFailed) {
        this.attach(buffer, 'image/png');
      }
    } catch {
      // Ignore if page is already closed or browser does not support CDP
    }
  }
});

AfterAll(async function () {
  await saveFeatureRecording();
  if (sharedBrowser) await sharedBrowser.close();
  fs.rmSync(tempVideoDir, { recursive: true, force: true });
});
