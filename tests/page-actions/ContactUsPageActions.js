const BasePage = require('../base-library/BasePage');
const ContactUsPageObject = require('../page-objects/ContactUsPageObject');

/**
 * Page Actions for the Edureka Contact Us Page (#contactform).
 * Extends BasePage and operates on ContactUsPageObject locators.
 */
class ContactUsPageActions extends BasePage {
  /**
   * @param {import('playwright').Page} page
   */
  constructor(page) {
    super(page);
    this.elements = new ContactUsPageObject(page);
  }

  /**
   * Navigates to the Contact Us page and waits for the form to be ready.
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
    await this.elements.formHeading.scrollIntoViewIfNeeded();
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

    // TC_175: Fill Subject only if Edureka exposes a Subject field on this form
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

    const errorLocator = errorMap[field.toLowerCase()];
    if (!errorLocator) {
      throw new Error(`Unknown field "${field}" for validation error lookup.`);
    }

    await errorLocator.waitFor({ state: 'visible', timeout: 4000 }).catch(() => {});
    const visible = await this.isElementVisible(errorLocator);
    return visible ? this.getElementText(errorLocator) : '';
  }

  /**
   * Waits for the backend submission response: either the thank-you confirmation
   * or Edureka's server-side rate-limit/token notice on repeated automated runs.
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
   * Returns placeholder labels of all mandatory fields on the Contact Us form.
   * @returns {Promise<{ name: string | null, mobile: string | null, email: string | null, query: string | null }>}
   */
  async getFieldPlaceholders() {
    const [name, mobile, email, query] = await Promise.all([
      this.elements.firstNameInput.getAttribute('placeholder'),
      this.elements.mobileInput.getAttribute('placeholder'),
      this.elements.emailInput.getAttribute('placeholder'),
      this.elements.queryInput.getAttribute('placeholder')
    ]);
    return { name, mobile, email, query };
  }

  /**
   * Waits for all mandatory field validation errors to become visible and returns their texts.
   * @returns {Promise<{ name: string, mobile: string, email: string, query: string }>}
   */
  async getAllMandatoryErrors() {
    const fields = ['name', 'mobile', 'email', 'query'];
    const entries = await Promise.all(fields.map(async (field) => [field, await this.getFieldError(field)]));
    return Object.fromEntries(entries);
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
   * Checks whether the enquiry confirmation message is currently visible.
   * @returns {Promise<boolean>}
   */
  async isConfirmationVisible() {
    return this.isElementVisible(this.elements.thankYouMessage);
  }
}

module.exports = ContactUsPageActions;
