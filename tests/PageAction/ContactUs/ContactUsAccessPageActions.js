const BasePage = require('../../BaseClass/BaseClass');
const ContactUsAccessPageObject = require('../../PageObject/ContactUs/ContactUsAccessPageObject');

/**
 * Page Actions for TS_16: Contact Us Option Visibility, Navigation, and Page Access.
 */
class ContactUsAccessPageActions extends BasePage {
  /**
   * @param {import('playwright').Page} page
   */
  constructor(page) {
    super(page);
    this.elements = new ContactUsAccessPageObject(page);
  }

  /**
   * Opens the Edureka homepage.
   * @param {string} url
   */
  async openHomePage(url) {
    await this.navigateTo(url);
  }

  /**
   * Checks whether the Contact Us link is visible and enabled on the homepage.
   * @returns {Promise<{ visible: boolean, enabled: boolean }>}
   */
  async getContactUsLinkState() {
    await this.elements.contactUsLink.scrollIntoViewIfNeeded();
    const [visible, enabled] = await Promise.all([
      this.isElementVisible(this.elements.contactUsLink),
      this.elements.contactUsLink.isEnabled()
    ]);
    return { visible, enabled };
  }

  /**
   * Clicks a Contact Us link on the homepage and waits for /contact-us navigation.
   * @param {import('playwright').Locator} linkLocator
   * @returns {Promise<{ url: string }>}
   */
  async clickAndNavigateToContactUs(linkLocator) {
    await this.page.waitForLoadState('load').catch(() => {});
    await this.page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
    await linkLocator.waitFor({ state: 'visible', timeout: 30000 });
    await linkLocator.click({ noWaitAfter: true });
    await this.page.waitForURL(/contact-us/i, { waitUntil: 'domcontentloaded', timeout: 30000 });
    return { url: this.page.url() };
  }

  /**
   * Navigates to the Contact Us page via the main homepage Contact Us link.
   * @returns {Promise<{ url: string }>}
   */
  async goToContactUs() {
    return this.clickAndNavigateToContactUs(this.elements.contactUsLink);
  }

  /**
   * Scrolls to the footer and clicks the footer Contact Us link.
   * @returns {Promise<{ url: string }>}
   */
  async openContactUsFromFooter() {
    return this.clickAndNavigateToContactUs(this.elements.footerContactUsLink);
  }

  /**
   * Attempts Contact Us navigation while network is offline and reports whether it failed.
   * @param {string} url
   * @returns {Promise<{ failed: boolean, errorMessage: string }>}
   */
  async openWhileOffline(url) {
    await this.page.context().setOffline(true);
    try {
      await this.page.goto(url, { waitUntil: 'domcontentloaded', timeout: 10000 });
      return { failed: false, errorMessage: '' };
    } catch (err) {
      return { failed: true, errorMessage: err.message };
    } finally {
      await this.page.context().setOffline(false);
    }
  }

  /**
   * Returns Contact Us page title, main heading, URL, and visible body text length.
   * @returns {Promise<{ title: string, heading: string, url: string, bodyLength: number }>}
   */
  async getPageOverview() {
    await this.elements.pageHeading.waitFor({ state: 'visible' });
    const [title, heading, bodyLength] = await Promise.all([
      this.page.title(),
      this.getElementText(this.elements.pageHeading),
      this.page.evaluate(() => document.body.innerText.trim().length)
    ]);
    return { title, heading, url: this.page.url(), bodyLength };
  }

  /**
   * Checks that key Contact Us layout sections are visible and stacked cleanly.
   * @returns {Promise<boolean>}
   */
  async isLayoutAligned() {
    const [headerVisible, detailsVisible, boxes] = await Promise.all([
      this.isElementVisible(this.elements.contactMainSection),
      this.isElementVisible(this.elements.contactDetailsSection),
      Promise.all([
        this.elements.contactMainSection.boundingBox(),
        this.elements.contactDetailsSection.boundingBox()
      ])
    ]);

    const [mainBox, detailsBox] = boxes;
    if (!headerVisible || !detailsVisible || !mainBox || !detailsBox) {
      return false;
    }

    return mainBox.width > 0 && detailsBox.width > 0 && detailsBox.y >= mainBox.y;
  }

  /**
   * Checks whether the Contact Us enquiry form input is currently visible.
   * @returns {Promise<boolean>}
   */
  async isEnquiryFormVisible() {
    return this.isElementVisible(this.elements.enquiryFormFirstName);
  }
}

module.exports = ContactUsAccessPageActions;
