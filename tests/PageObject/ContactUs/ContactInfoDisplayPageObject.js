/**
 * Page Object for TS_17: Contact Information Display (Company, Address, Email, Phone, Maps).
 */
class ContactInfoDisplayPageObject {
  /**
   * @param {import('playwright').Page} page
   */
  constructor(page) {
    this.page = page;

    this.contactDetailsSection = page.locator('section.address_contact');
    this.companyNameText = page.locator('section.address_contact').getByText('EDUREKA', { exact: false }).first();
    this.officeAddressText = page.locator('.address-text').first();
    this.emailLinks = page.locator('a[href^="mailto:"]');
    this.phoneLinks = page.locator('a[href^="tel:"]');
    this.googleMapsLink = page.locator('a[href*="goo.gl/maps"]').first();
  }
}

module.exports = ContactInfoDisplayPageObject;
