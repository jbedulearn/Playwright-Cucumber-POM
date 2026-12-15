// Cucumber hooks for browser setup, teardown, screenshots, and screen recording
const path = require('path');
const { Before, After, setDefaultTimeout } = require('@cucumber/cucumber');
const BaseClass = require('../../tests/BaseClass/BaseClass');

// Set default step timeout to 60 seconds for live website navigation
setDefaultTimeout(60 * 1000);

Before(async function () {
  this.baseClass = new BaseClass();
  this.page = await this.baseClass.launchBrowser();
});

After(async function (scenario) {
  const scenarioName = scenario?.pickle?.name || 'scenario';
  const status = scenario?.result?.status || 'UNKNOWN';

  if (this.baseClass) {
    try {
      const screenshotResult = await this.baseClass.captureScreenshot(scenarioName, status);
      if (screenshotResult?.buffer) {
        this.attach(screenshotResult.buffer, 'image/png');
      }
    } catch (error) {
      this.attach(`Screenshot capture skipped: ${error.message}`, 'text/plain');
    }

    try {
      const videoPath = await this.baseClass.closeBrowser(scenarioName, status);
      if (videoPath) {
        const relativePath = path.relative(process.cwd(), videoPath);
        this.attach(`Screen recording saved: ${relativePath}`, 'text/plain');
      }
    } catch (error) {
      this.attach(`Browser close/recording warning: ${error.message}`, 'text/plain');
    }
  }
});
