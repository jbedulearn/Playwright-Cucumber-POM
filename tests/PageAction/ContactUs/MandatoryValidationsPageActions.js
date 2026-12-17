const ContactUsFormPageActions = require('./ContactUsFormPageActions');
const MandatoryValidationsPageObject = require('../../PageObject/ContactUs/MandatoryValidationsPageObject');

/**
 * Page Actions for TS_19: Contact Us Mandatory Field Validations & Placeholders.
 * Extends ContactUsFormPageActions to reuse form navigation, filling, and error lookups.
 */
class MandatoryValidationsPageActions extends ContactUsFormPageActions {
  /**
   * @param {import('playwright').Page} page
   */
  constructor(page) {
    super(page, new MandatoryValidationsPageObject(page));
  }

  /**
   * Returns placeholder labels of all mandatory fields on the Contact Us form.
   * @returns {Promise<{ name: string | null, mobile: string | null, email: string | null, query: string | null }>}
   */
  async getFieldPlaceholders() {
    const { name, mobile, email, query } = this.elements.mandatoryInputs;
    const [namePh, mobilePh, emailPh, queryPh] = await Promise.all([
      name.getAttribute('placeholder'),
      mobile.getAttribute('placeholder'),
      email.getAttribute('placeholder'),
      query.getAttribute('placeholder')
    ]);
    return { name: namePh, mobile: mobilePh, email: emailPh, query: queryPh };
  }

  /**
   * Waits for all mandatory field validation errors to become visible and returns their texts.
   * @returns {Promise<{ name: string, mobile: string, email: string, query: string }>}
   */
  async getAllMandatoryErrors() {
    const fields = Object.keys(this.elements.mandatoryErrors);
    const entries = await Promise.all(fields.map(async (field) => [field, await this.getFieldError(field)]));
    return Object.fromEntries(entries);
  }
}

module.exports = MandatoryValidationsPageActions;
