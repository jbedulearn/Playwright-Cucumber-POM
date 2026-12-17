const ContactUsFormPageActions = require('./ContactUsFormPageActions');
const EnquirySubmissionPageObject = require('../../PageObject/ContactUs/EnquirySubmissionPageObject');

/**
 * Page Actions for TS_20: Enquiry Submission, Field Reset, Offline Failure, and Duplicate Click Prevention.
 * Extends ContactUsFormPageActions to reuse form navigation, filling, submission, and confirmation checks.
 */
class EnquirySubmissionPageActions extends ContactUsFormPageActions {
  /**
   * @param {import('playwright').Page} page
   */
  constructor(page) {
    super(page, new EnquirySubmissionPageObject(page));
  }

  /**
   * Returns current values inside the enquiry form fields (used to verify post-submit field reset).
   * @returns {Promise<{ name: string, mobile: string, email: string, query: string }>}
   */
  async getFormFieldValues() {
    const { name, mobile, email, query } = this.elements.formResetInputs;
    const [nameVal, mobileVal, emailVal, queryVal] = await Promise.all([
      name.inputValue(),
      mobile.inputValue(),
      email.inputValue(),
      query.inputValue()
    ]);
    return { name: nameVal, mobile: mobileVal, email: emailVal, query: queryVal };
  }

  /**
   * Submits the form while network is offline and returns the displayed error banner text.
   * @returns {Promise<string>}
   */
  async submitWhileOffline() {
    await this.elements.submitButton.scrollIntoViewIfNeeded();
    await this.page.context().setOffline(true);
    try {
      await this.elements.submitButton.click();
      await this.elements.thankYouMessage.waitFor({ state: 'visible', timeout: 10000 });
      // Wait briefly for the AJAX failure callback to replace the default thank-you text
      await this.page
        .waitForFunction(
          () => {
            const msg = document.querySelector('.thnkyoubox .message');
            return msg && /error|sorry|fail/i.test(msg.textContent || '');
          },
          { timeout: 5000 }
        )
        .catch(() => {});
      return this.getElementText(this.elements.thankYouMessage);
    } finally {
      await this.page.context().setOffline(false);
    }
  }

  /**
   * Double-clicks the Submit button rapidly and counts how many POST feedback requests are triggered.
   * @returns {Promise<number>}
   */
  async doubleClickSubmitAndCountPosts() {
    let postCount = 0;
    const endpointPart = this.elements.feedbackEndpointPart;
    const onRequest = (req) => {
      if (req.url().includes(endpointPart) && req.method() === 'POST') {
        postCount += 1;
      }
    };

    this.page.on('request', onRequest);
    try {
      await this.elements.submitButton.scrollIntoViewIfNeeded();
      await this.elements.submitButton.dblclick();
      await this.page.waitForTimeout(2500);
      return postCount;
    } finally {
      this.page.off('request', onRequest);
    }
  }
}

module.exports = EnquirySubmissionPageActions;
