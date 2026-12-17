/**
 * Page Object for TS_18: Contact Us Form Fields (#contactform).
 * Demonstrates multiple Playwright locator strategies (Text, ID, Placeholder, CSS Attribute, XPath, Role, Class).
 */
class ContactUsFormPageObject {
  /**
   * @param {import('playwright').Page} page
   */
  constructor(page) {
    this.page = page;

    // 1. Text locator: form heading
    this.formHeading = page.getByText('Send us a message', { exact: true });

    // 2. CSS ID selector: First Name field
    this.firstNameInput = page.locator('#first_name');

    // 3. Placeholder locator (scoped to #contactform): Mobile Number field
    this.mobileInput = page.locator('#contactform').getByPlaceholder('Mobile Number', { exact: true });

    // 4. CSS Attribute selector: Email field
    this.emailInput = page.locator('input[name="data[Feedback][email]"]');

    // 5. XPath selector: Your Query (Message) textarea
    this.queryInput = page.locator('//textarea[@id="query"]');

    // Optional Subject field (XPath)
    this.subjectInput = page.locator('//form[@id="contactform"]//input[contains(@name,"subject")]');

    // 6. Role locator: Send Message submit button
    this.submitButton = page.locator('#contactform').getByRole('button', { name: 'Send Message' });

    // 7. CSS Class selectors: inline validation errors & confirmation banners
    this.nameError = page.locator('#contactform .name_error');
    this.mobileError = page.locator('#contactform .mobile_error');
    this.emailError = page.locator('#contactform .email_error');
    this.queryError = page.locator('#contactform .query_error');
    this.tokenError = page.locator('#contactform .token_error');
    this.thankYouMessage = page.locator('.thnkyoubox .message');
  }
}

module.exports = ContactUsFormPageObject;
