const fs = require('fs');
const { BeforeAll, AfterAll, Before, After, setDefaultTimeout } = require('@cucumber/cucumber');
const BrowserUtil = require('../base-library/BrowserUtil');
const HomeActions = require('../page-actions/HomeActions');
const SearchResultsActions = require('../page-actions/SearchResultsActions');
const {
  initRunFolders,
  getRunFolders,
  getScenarioArtifactPaths,
  cleanupTempRecordingDir
} = require('../../utils/artifactFolderManager');

setDefaultTimeout(120 * 1000);

let browser;
let scenarioCounter = 0;

BeforeAll(async function () {
  initRunFolders(process.env.BROWSER);
  browser = await BrowserUtil.launchBrowser();
  scenarioCounter = 0;
});

Before(async function (scenario) {
  scenarioCounter += 1;
  this.scenarioIndex = scenarioCounter;
  this.scenarioName = scenario.pickle.name;
  this.scenarioTags = scenario.pickle.tags || [];
  this.dialogTriggered = false;

  const folders = getRunFolders();
  this.context = await BrowserUtil.createContext(browser, {
    recordVideoDir: folders.recordings.temp
  });
  this.page = await this.context.newPage();

  this.page.on('dialog', async (dialog) => {
    this.dialogTriggered = true;
    await dialog.dismiss().catch(() => {});
  });

  this.homeActions = new HomeActions(this.page);
  this.searchResultsActions = new SearchResultsActions(this.page);
});

After(async function (scenario) {
  const status = String(scenario.result?.status || 'UNKNOWN').toUpperCase();
  const { screenshotPath, recordingPath } = getScenarioArtifactPaths(
    this.scenarioIndex,
    this.scenarioName,
    status,
    this.scenarioTags
  );

  if (this.page) {
    try {
      const screenshotBuffer = await this.page.screenshot({
        path: screenshotPath,
        timeout: 35000,
        animations: 'disabled'
      });
      if (screenshotBuffer && this.attach) {
        await this.attach(screenshotBuffer, 'image/png');
      }
    } catch (err) {
      console.warn(`Screenshot capture warning for "${this.scenarioName}": ${err.message}`);
    }
  }

  let video = null;
  if (this.page) {
    video = this.page.video();
  }

  if (this.context) {
    await this.context.close().catch(() => {});
  }

  if (video) {
    try {
      const rawVideoPath = await video.path();
      await video.saveAs(recordingPath);
      if (rawVideoPath && rawVideoPath !== recordingPath && fs.existsSync(rawVideoPath)) {
        fs.unlinkSync(rawVideoPath);
      }
    } catch (err) {
      console.warn(`Video save warning for "${this.scenarioName}": ${err.message}`);
    }
  }
});

AfterAll(async function () {
  if (browser) {
    await browser.close().catch(() => {});
  }
  cleanupTempRecordingDir();
});
