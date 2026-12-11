const fs = require('fs');
const path = require('path');
const { Before, After, setDefaultTimeout } = require('@cucumber/cucumber');
const { launchBrowser, closeBrowser } = require('../base-library/BrowserUtil');
const HomePageActions = require('../page-actions/HomePageActions');
const ContactUsPageActions = require('../page-actions/ContactUsPageActions');

// Increase Cucumber step timeout to 60 seconds for live web page navigation
setDefaultTimeout(60 * 1000);

const SCREENSHOTS_DIR = path.join(__dirname, '..', '..', 'screenshots');

/**
 * Before hook: launches the configured browser and initializes Page Actions.
 */
Before(async function () {
  const { browser, context, page } = await launchBrowser();
  this.browser = browser;
  this.context = context;
  this.page = page;

  // Initialize Page Actions on Cucumber World
  this.homePage = new HomePageActions(this.page);
  this.contactUsPage = new ContactUsPageActions(this.page);
});

/**
 * After hook: saves a screenshot file in screenshots/ and attaches it to the HTML report for every test case.
 */
After(async function (scenario) {
  if (this.context) {
    await this.context.setOffline(false).catch(() => {});
  }
  if (this.page) {
    fs.mkdirSync(SCREENSHOTS_DIR, { recursive: true });
    const browserName = (process.env.BROWSER || 'chrome').toLowerCase();
    const status = scenario.result?.status || 'UNKNOWN';
    const safeName = (scenario.pickle?.name || 'scenario')
      .replace(/[^a-zA-Z0-9_-]+/g, '_')
      .replace(/^_+|_+$/g, '')
      .slice(0, 80);
    const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
    const screenshotPath = path.join(SCREENSHOTS_DIR, `${browserName}_${safeName}_${status}_${timestamp}.png`);

    const screenshot = await this.page.screenshot({ path: screenshotPath }).catch(() => null);
    if (screenshot) {
      this.attach(screenshot, 'image/png');
    }
  }
  await closeBrowser(this.browser, this.context, this.page);
});
