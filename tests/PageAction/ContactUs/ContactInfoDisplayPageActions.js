const BasePage = require('../../BaseClass/BaseClass');
const ContactInfoDisplayPageObject = require('../../PageObject/ContactUs/ContactInfoDisplayPageObject');

/**
 * Page Actions for TS_17: Contact Information Display (Company, Address, Email, Phone, Maps).
 */
class ContactInfoDisplayPageActions extends BasePage {
  /**
   * @param {import('playwright').Page} page
   */
  constructor(page) {
    super(page);
    this.elements = new ContactInfoDisplayPageObject(page);
  }

  /**
   * Opens the Contact Us page and waits for the contact details section.
   * @param {string} url
   */
  async open(url) {
    await this.navigateTo(url);
    await this.elements.contactDetailsSection.waitFor({ state: 'visible' });
  }

  /**
   * Returns visible contact details (company name, office address, and section body text).
   * @returns {Promise<{ companyVisible: boolean, addressText: string, sectionText: string }>}
   */
  async getContactInfoSummary() {
    await this.elements.contactDetailsSection.scrollIntoViewIfNeeded();
    const [companyVisible, addressText, sectionText] = await Promise.all([
      this.isElementVisible(this.elements.companyNameText),
      this.getElementText(this.elements.officeAddressText),
      this.getElementText(this.elements.contactDetailsSection)
    ]);
    return { companyVisible, addressText, sectionText };
  }

  /**
   * Extracts visible link text and href values from a locator collection.
   * @param {import('playwright').Locator} linkLocator
   * @returns {Promise<Array<{ text: string, href: string }>>}
   */
  async getVisibleLinks(linkLocator) {
    return linkLocator.evaluateAll((els) =>
      els
        .filter((el) => el.offsetParent !== null)
        .map((el) => ({ text: el.textContent.trim(), href: el.getAttribute('href') || '' }))
    );
  }

  /**
   * Returns all visible mailto email addresses displayed on the Contact Us page.
   * @returns {Promise<Array<{ text: string, href: string }>>}
   */
  async getAllDisplayedEmails() {
    return this.getVisibleLinks(this.elements.emailLinks);
  }

  /**
   * Returns all visible tel phone numbers displayed on the Contact Us page.
   * @returns {Promise<Array<{ text: string, href: string }>>}
   */
  async getAllDisplayedPhones() {
    return this.getVisibleLinks(this.elements.phoneLinks);
  }

  /**
   * Returns Google Maps link visibility and attributes.
   * @returns {Promise<{ visible: boolean, href: string, target: string }>}
   */
  async getGoogleMapsLinkDetails() {
    await this.elements.googleMapsLink.scrollIntoViewIfNeeded();
    const [visible, href, target] = await Promise.all([
      this.isElementVisible(this.elements.googleMapsLink),
      this.elements.googleMapsLink.getAttribute('href'),
      this.elements.googleMapsLink.getAttribute('target')
    ]);
    return { visible, href: href || '', target: target || '' };
  }

  /**
   * Checks readability (visibility and font size >= 12px) of the contact info section.
   * @returns {Promise<boolean>}
   */
  async isContactInfoReadable() {
    return this.elements.contactDetailsSection.evaluate((section) => {
      const style = window.getComputedStyle(section);
      const fontSize = parseFloat(style.fontSize);
      return section.offsetParent !== null && !Number.isNaN(fontSize) && fontSize >= 12;
    });
  }
}

module.exports = ContactInfoDisplayPageActions;
