const BasePage = require('../../BaseClass/BaseClass');
const ContactUsFormPageObject = require('../../PageObject/ContactUs/ContactUsFormPageObject');

/**
 * Page Actions for TS_18: Contact Us Form Fields (#contactform).
 * Also serves as the base action class for TS_19 (MandatoryValidations) and TS_20 (EnquirySubmission).
 */
class ContactUsFormPageActions extends BasePage {
  /**
   * @param {import('playwright').Page} page
   * @param {ContactUsFormPageObject} [elements]
   */
  constructor(page, elements = new ContactUsFormPageObject(page)) {
    super(page);
    this.elements = elements;
  }

  /**
   * Navigates to the Contact Us page and waits for the enquiry form to be ready.
   * @param {string} url
   */
  async open(url) {
    await this.navigateTo(url);
    await this.elements.firstNameInput.waitFor({ state: 'visible' });
    await this.elements.submitButton.waitFor({ state: 'visible' });
    await this.page.waitForFunction(() => document.readyState === 'interactive' || document.readyState === 'complete');
  }

  /**
   * Checks whether all Contact Us form fields and the Submit button are visible.
   * @returns {Promise<boolean>}
   */
  async isFormDisplayed() {
    await this.elements.firstNameInput.waitFor({ state: 'visible', timeout: 30000 });
    await this.elements.formHeading.scrollIntoViewIfNeeded({ timeout: 30000 }).catch(() => {});
    const checks = await Promise.all([
      this.isElementVisible(this.elements.formHeading),
      this.isElementVisible(this.elements.firstNameInput),
      this.isElementVisible(this.elements.mobileInput),
      this.isElementVisible(this.elements.emailInput),
      this.isElementVisible(this.elements.queryInput),
      this.isElementVisible(this.elements.submitButton)
    ]);
    return checks.every(Boolean);
  }

  /**
   * Fills the Contact Us enquiry form fields.
   * @param {{ name?: string, email?: string, mobile?: string, subject?: string, message?: string }} data
   */
  async fillForm({ name = '', email = '', mobile = '', subject = '', message = '' }) {
    await this.fillInput(this.elements.firstNameInput, name);
    await this.fillInput(this.elements.mobileInput, mobile);
    await this.fillInput(this.elements.emailInput, email);

    // Fill Subject only when Edureka renders a Subject field on this form
    if (subject && (await this.elements.subjectInput.count()) > 0) {
      await this.fillInput(this.elements.subjectInput, subject);
    }

    await this.fillInput(this.elements.queryInput, message);
  }

  /**
   * Clicks the "Send Message" submit button.
   */
  async submitForm() {
    await this.clickElement(this.elements.submitButton);
  }

  /**
   * Checks whether the Send Message button is visible and enabled.
   * @returns {Promise<{ visible: boolean, enabled: boolean }>}
   */
  async getSubmitButtonState() {
    const [visible, enabled] = await Promise.all([
      this.elements.submitButton.isVisible(),
      this.elements.submitButton.isEnabled()
    ]);
    return { visible, enabled };
  }

  /**
   * Returns the visible validation error message for a specific field ('name', 'email', 'mobile', 'query').
   * @param {string} field
   * @returns {Promise<string>}
   */
  async getFieldError(field) {
    const errorMap = {
      name: this.elements.nameError,
      email: this.elements.emailError,
      mobile: this.elements.mobileError,
      query: this.elements.queryError
    };

    const errorLocator = errorMap[String(field).toLowerCase()];
    if (!errorLocator) {
      throw new Error(`Unknown field "${field}" for validation error lookup.`);
    }

    await errorLocator.waitFor({ state: 'visible', timeout: 4000 }).catch(() => {});
    const visible = await this.isElementVisible(errorLocator);
    return visible ? this.getElementText(errorLocator) : '';
  }

  /**
   * Waits for all inline validation error messages to hide after valid submission.
   */
  async waitForErrorsToDisappear() {
    await Promise.all([
      this.elements.nameError.waitFor({ state: 'hidden', timeout: 5000 }),
      this.elements.emailError.waitFor({ state: 'hidden', timeout: 5000 }),
      this.elements.mobileError.waitFor({ state: 'hidden', timeout: 5000 }),
      this.elements.queryError.waitFor({ state: 'hidden', timeout: 5000 })
    ]);
  }

  /**
   * Checks whether any field validation error is currently visible.
   * @returns {Promise<boolean>}
   */
  async hasAnyValidationError() {
    const errors = await Promise.all([
      this.isElementVisible(this.elements.nameError),
      this.isElementVisible(this.elements.emailError),
      this.isElementVisible(this.elements.mobileError),
      this.isElementVisible(this.elements.queryError)
    ]);
    return errors.some(Boolean);
  }

  /**
   * Waits for the backend submission response: thank-you confirmation or rate-limit/token notice.
   * @returns {Promise<{ status: 'submitted' | 'rate_limited', message: string }>}
   */
  async getSubmissionOutcome() {
    await Promise.race([
      this.elements.thankYouMessage.waitFor({ state: 'visible', timeout: 12000 }),
      this.elements.tokenError.waitFor({ state: 'visible', timeout: 12000 })
    ]);

    if (await this.isElementVisible(this.elements.thankYouMessage)) {
      return {
        status: 'submitted',
        message: await this.getElementText(this.elements.thankYouMessage)
      };
    }

    return {
      status: 'rate_limited',
      message: await this.getElementText(this.elements.tokenError)
    };
  }

  /**
   * Checks whether the enquiry confirmation message is currently visible.
   * @returns {Promise<boolean>}
   */
  async isConfirmationVisible() {
    return this.isElementVisible(this.elements.thankYouMessage);
  }
}

module.exports = ContactUsFormPageActions;
