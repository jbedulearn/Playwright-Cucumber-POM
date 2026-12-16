
const {
  BeforeAll,
  AfterAll,
  Before,
  After,
  BeforeStep,
  AfterStep,
  Status
} = require('@cucumber/cucumber');

const fs = require('fs');
const path = require('path');

const BrowserManager = require('../../support/browser');
const config = require('../../support/config');
const Logger = require('../../utils/logger');

let sharedBrowser = null;
let sharedAuthState = null;

// Screenshot resolution
const SCREENSHOT_SIZE = {
  width: 1920,
  height: 1080
};

// Indian date-time timestamp
function getTimestamp() {
  const now = new Date();

  const date = now.toLocaleDateString('en-CA', {
    timeZone: 'Asia/Kolkata'
  });

  const time = now.toLocaleTimeString('en-GB', {
    timeZone: 'Asia/Kolkata',
    hour12: false
  }).replace(/:/g, '-');

  return `${date}_${time}`;
}

// Safe folder and file name
function getSafeName(name) {
  return (name || 'Scenario')
    .replace(/[^a-zA-Z0-9_-]/g, '_')
    .substring(0, 80);
}

// Create browser-specific report directories
function createReportDirectories(browserName) {

  const browserReportDir = path.resolve(
    process.cwd(),
    'reports',
    getSafeName(browserName)
  );

  const screenshotDir = path.join(
    browserReportDir,
    'screenshots'
  );

  const videoDir = path.join(
    browserReportDir,
    'videos'
  );

  fs.mkdirSync(screenshotDir, { recursive: true });
  fs.mkdirSync(videoDir, { recursive: true });

  return {
    browserReportDir,
    screenshotDir,
    videoDir
  };
}

// Get feature file name
function getFeatureName(pickle) {

  const uri = pickle.uri || 'Unknown_Feature';

  return getSafeName(path.basename(uri));
}

// BEFORE ALL
BeforeAll(
  { timeout: config.timeouts.cucumberStepTimeout },
  async function () {

    Logger.ensureDir(config.paths.reportsDir);

    sharedBrowser = await BrowserManager.launchBrowser();

    Logger.info(
      `Browser launched: ${config.browser.name}`
    );
  }
);

// BEFORE EACH SCENARIO
Before(
  { timeout: config.timeouts.cucumberStepTimeout },
  async function ({ pickle }) {

    // Browser name
    this.browserName = getSafeName(
      config.browser.name
    );

    // Create browser-specific directories
    const {
      screenshotDir,
      videoDir
    } = createReportDirectories(this.browserName);

    // Feature name
    this.featureName = getFeatureName(pickle);

    // Scenario name
    this.scenarioName = pickle.name;

    this.safeScenarioName = getSafeName(pickle.name);

    // Reset step counter
    this.stepCounter = 0;

    // Feature screenshot folder
    this.featureScreenshotDir = path.join(
      screenshotDir,
      this.featureName
    );

    // Feature video folder
    this.featureVideoDir = path.join(
      videoDir,
      this.featureName
    );

    // Scenario screenshot folder
    this.scenarioScreenshotDir = path.join(
      this.featureScreenshotDir,
      this.safeScenarioName
    );

    // Scenario video folder
    this.scenarioVideoDir = path.join(
      this.featureVideoDir,
      this.safeScenarioName
    );

    // Create folders without deleting previous files
    fs.mkdirSync(this.scenarioScreenshotDir, {
      recursive: true
    });

    fs.mkdirSync(this.scenarioVideoDir, {
      recursive: true
    });

    // Shared browser
    this.browser = sharedBrowser;

    // Create context with video recording
    this.context = await BrowserManager.createContext(
      sharedBrowser,
      sharedAuthState,
      this.scenarioVideoDir
    );

    // Create page
    this.page = await BrowserManager.createPage(
      this.context
    );

    // Initialize page objects
    this.initPages();

    // TC4 identification
    this.isTc4Scenario = pickle.tags.some(
      tag => tag.name === '@TC4'
    );

    Logger.info(`Browser: ${this.browserName}`);
    Logger.info(`Feature: ${this.featureName}`);
    Logger.info(`Scenario started: ${pickle.name}`);

    Logger.info(
      `Screenshot folder: ${this.scenarioScreenshotDir}`
    );

    Logger.info(
      `Video folder: ${this.scenarioVideoDir}`
    );
  }
);

// BEFORE EACH STEP
BeforeStep(async function ({ pickleStep }) {

  Logger.info(
    `Step started: ${pickleStep.text}`
  );

});

// AFTER EACH STEP
// Capture screenshot after every executed step
AfterStep(
  { timeout: config.timeouts.cucumberStepTimeout },
  async function ({ pickleStep, result }) {

    this.stepCounter = (this.stepCounter || 0) + 1;

    const status = result.status === Status.FAILED
      ? 'FAILED'
      : result.status;

    Logger.info(
      `Step completed: ${pickleStep.text} | Status: ${status}`
    );

    try {

      if (this.page && !this.page.isClosed()) {

        const timestamp = getTimestamp();

        const screenshotName =
          `${this.safeScenarioName}_Step${this.stepCounter}_${timestamp}.png`;

        const screenshotPath = path.join(
          this.scenarioScreenshotDir,
          screenshotName
        );

        // Capture screenshot in fixed resolution
        await this.page.screenshot({
          path: screenshotPath,
          fullPage: false,
          animations: 'disabled',
          timeout: 15000
        });

        Logger.info(
          `Screenshot saved: ${screenshotPath}`
        );

      } else {

        Logger.error(
          'Screenshot unavailable: Page is already closed.'
        );

      }

    } catch (error) {

      Logger.error(
        `Screenshot capture error: ${error.message}`
      );

    }
  }
);

// AFTER EACH SCENARIO
// Save video inside browser/feature/scenario folder
After(
  { timeout: config.timeouts.cucumberStepTimeout },
  async function ({ pickle, result }) {

    const timestamp = getTimestamp();

    const context = this.context;
    const page = this.page;

    let video = null;

    try {

      // Get video reference before closing context
      if (page && !page.isClosed()) {

        video = page.video();

      }

    } catch (error) {

      Logger.error(
        `Unable to get video reference: ${error.message}`
      );

    }

    // Close context to finalize video
    if (context) {

      try {

        await context.close();

        Logger.info(
          'Browser context closed successfully'
        );

      } catch (error) {

        Logger.error(
          `Context close error: ${error.message}`
        );

      }
    }

    // Save finalized video
    if (video) {

      try {

        const videoName =
          `${this.safeScenarioName}_${timestamp}.webm`;

        const videoPath = path.join(
          this.scenarioVideoDir,
          videoName
        );

        await video.saveAs(videoPath);

        Logger.info(
          `Scenario video saved: ${videoPath}`
        );

      } catch (error) {

        Logger.error(
          `Video saving error: ${error.message}`
        );

      }
    }

    Logger.info(
      `Scenario completed: ${pickle.name} | Status: ${result.status}`
    );
  }
);

// AFTER ALL
AfterAll(async function () {

  if (sharedBrowser) {

    await sharedBrowser.close();

    sharedBrowser = null;

  }

  Logger.info(
    `Browser closed: ${config.browser.name}`
  );

});
