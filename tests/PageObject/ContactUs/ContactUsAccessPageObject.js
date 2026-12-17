/**
 * Page Object for TS_16: Contact Us Option Visibility, Navigation, and Page Access.
 * Holds homepage link locators and Contact Us landing layout locators.
 */
class ContactUsAccessPageObject {
  /**
   * @param {import('playwright').Page} page
   */
  constructor(page) {
    this.page = page;

    // Homepage Contact Us link locators
    this.contactUsLink = page.getByRole('link', { name: 'Contact Us' }).first();
    this.footerContactUsLink = page.locator('[class*="footer"], footer').getByRole('link', { name: 'Contact Us' }).first();

    // Contact Us landing page & layout locators
    this.pageHeading = page.locator('.contact_us_main .title');
    this.contactMainSection = page.locator('section.contact_us_main');
    this.contactDetailsSection = page.locator('section.address_contact');
    this.enquiryFormFirstName = page.locator('#first_name');
  }
}

module.exports = ContactUsAccessPageObject;
