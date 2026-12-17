const ContactUsFormPageObject = require('./ContactUsFormPageObject');

/**
 * Page Object for TS_19: Mandatory Field Validations & Placeholders.
 * Inherits shared #contactform locators from ContactUsFormPageObject.
 */
class MandatoryValidationsPageObject extends ContactUsFormPageObject {
  /**
   * @param {import('playwright').Page} page
   */
  constructor(page) {
    super(page);

    this.mandatoryInputs = {
      name: this.firstNameInput,
      mobile: this.mobileInput,
      email: this.emailInput,
      query: this.queryInput
    };

    this.mandatoryErrors = {
      name: this.nameError,
      mobile: this.mobileError,
      email: this.emailError,
      query: this.queryError
    };
  }
}

module.exports = MandatoryValidationsPageObject;
