const BasePage = require('../base-library/BasePage');
const HomePageObject = require('../page-objects/HomePageObject');

/**
 * Page Actions for the Edureka Homepage.
 * Extends BasePage and performs actions using HomePageObject locators.
 */
class HomePageActions extends BasePage {
  /**
   * @param {import('playwright').Page} page
   */
  constructor(page) {
    super(page);
    this.elements = new HomePageObject(page);
  }

  /**
   * Opens the Edureka homepage.
   * @param {string} url
   */
  async open(url) {
    await this.navigateTo(url);
  }

  /**
   * Clicks the Contact Us link to navigate to the Contact Us page.
   */
  async goToContactUs() {
    await this.clickElement(this.elements.contactUsLink);
    await this.page.waitForURL(/contact-us/i, { waitUntil: 'domcontentloaded', timeout: 30000 });
  }
}

module.exports = HomePageActions;
