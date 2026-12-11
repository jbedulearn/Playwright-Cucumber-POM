const { Before, After, setDefaultTimeout } = require('@cucumber/cucumber');
const { launchBrowser, closeBrowser } = require('../base-library/BrowserUtil');
const HomePageActions = require('../page-actions/HomePageActions');
const ContactUsPageActions = require('../page-actions/ContactUsPageActions');

// Increase Cucumber step timeout to 60 seconds for live web page navigation
setDefaultTimeout(60 * 1000);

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
 * After hook: attaches a screenshot of the form/page to the HTML report and closes the browser.
 */
After(async function () {
  if (this.context) {
    await this.context.setOffline(false).catch(() => {});
  }
  if (this.page) {
    const screenshot = await this.page.screenshot().catch(() => null);
    if (screenshot) {
      this.attach(screenshot, 'image/png');
    }
  }
  await closeBrowser(this.browser, this.context, this.page);
});
