const ContactUsFormPageObject = require('./ContactUsFormPageObject');

/**
 * Page Object for TS_20: Enquiry Submission, Reset, Offline Error, and Double-Click Prevention.
 * Inherits shared #contactform locators from ContactUsFormPageObject.
 */
class EnquirySubmissionPageObject extends ContactUsFormPageObject {
  /**
   * @param {import('playwright').Page} page
   */
  constructor(page) {
    super(page);

    this.feedbackEndpointPart = '/pages/feedback';
    this.formResetInputs = {
      name: this.firstNameInput,
      mobile: this.mobileInput,
      email: this.emailInput,
      query: this.queryInput
    };
  }
}

module.exports = EnquirySubmissionPageObject;
