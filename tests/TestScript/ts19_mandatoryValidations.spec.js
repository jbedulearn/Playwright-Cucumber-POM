const { test, expect } = require('@playwright/test');
const MandatoryValidationsPageActions = require('../PageAction/ContactUs/MandatoryValidationsPageActions');
const { getTestDataById, getJsonValue } = require('../../utils/ContactUsDataReader');

const JSON_DATA_PATH = 'tests/TestData/contactData.json';
const EXCEL_DATA_PATH = 'tests/TestData/contactTestData.xlsx';

test.describe('TS_19: Contact Us Mandatory Field Validations', () => {
  test('TC_181: Verify placeholders and mandatory validation on empty form submit', async ({ page }) => {
    const validationsPage = new MandatoryValidationsPageActions(page);
    const contactUsUrl = getJsonValue(JSON_DATA_PATH, 'urls.contactUsUrl');

    await validationsPage.open(contactUsUrl);
    const placeholders = await validationsPage.getFieldPlaceholders();
    expect(placeholders.name).toBe('First Name');
    expect(placeholders.mobile).toBe('Mobile Number');
    expect(placeholders.email).toBe('Email');
    expect(placeholders.query).toBe('Your Query');

    await validationsPage.submitForm();
    const errors = await validationsPage.getAllMandatoryErrors();
    expect(errors.name).toContain('Enter a valid name');
    expect(errors.mobile).toContain('Enter mobile number');
    expect(errors.email).toContain('Enter a valid email');
    expect(errors.query).toContain('Enter a valid query');
    expect(await validationsPage.isConfirmationVisible()).toBe(false);
  });

  test('TC_182-187: Verify validation errors disappear after entering valid Excel data', async ({ page }) => {
    const validationsPage = new MandatoryValidationsPageActions(page);
    const contactUsUrl = getJsonValue(JSON_DATA_PATH, 'urls.contactUsUrl');
    const row = getTestDataById(EXCEL_DATA_PATH, 'ValidEnquiry', 'TS19_Valid');
    const expectedSuccessText = getJsonValue(JSON_DATA_PATH, 'expectedMessages.successText');

    await validationsPage.open(contactUsUrl);
    await validationsPage.submitForm();
    const errors = await validationsPage.getAllMandatoryErrors();
    expect(errors.name).toContain('Enter a valid name');

    await validationsPage.fillForm(row);
    await validationsPage.submitForm();
    await validationsPage.waitForErrorsToDisappear();
    expect(await validationsPage.hasAnyValidationError()).toBe(false);

    const outcome = await validationsPage.getSubmissionOutcome();
    if (outcome.status === 'submitted') {
      expect(outcome.message).toContain(expectedSuccessText);
    } else {
      expect(outcome.message).toMatch(/too many attempts|invalid/i);
    }
  });

  for (const testCaseId of ['TC_188_Name', 'TC_189_Email', 'TC_184_Mobile', 'TC_190_Query']) {
    test(`TC_188-190: Verify validation error when ${testCaseId} is left empty using Excel data`, async ({ page }) => {
      const validationsPage = new MandatoryValidationsPageActions(page);
      const contactUsUrl = getJsonValue(JSON_DATA_PATH, 'urls.contactUsUrl');
      const row = getTestDataById(EXCEL_DATA_PATH, 'NegativeCases', testCaseId);

      await validationsPage.open(contactUsUrl);
      await validationsPage.fillForm(row);
      await validationsPage.submitForm();

      const actualError = await validationsPage.getFieldError(row.errorField);
      expect(actualError).toContain(row.expectedError);
      expect(await validationsPage.isConfirmationVisible()).toBe(false);
    });
  }
});
