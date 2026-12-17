const { test, expect } = require('@playwright/test');
const ContactUsAccessPageActions = require('../PageAction/ContactUs/ContactUsAccessPageActions');
const ContactUsFormPageActions = require('../PageAction/ContactUs/ContactUsFormPageActions');
const { getTestDataById, getJsonValue } = require('../../utils/ContactUsDataReader');

const JSON_DATA_PATH = 'tests/TestData/contactData.json';
const EXCEL_DATA_PATH = 'tests/TestData/contactTestData.xlsx';

test.describe('TS_18: Contact Us Form Fields', () => {
  test('TC_171,177: Verify Contact Us form fields and submit button are visible', async ({ page }) => {
    const accessPage = new ContactUsAccessPageActions(page);
    const formPage = new ContactUsFormPageActions(page);
    const homeUrl = getJsonValue(JSON_DATA_PATH, 'urls.homeUrl');

    await accessPage.openHomePage(homeUrl);
    await accessPage.goToContactUs();

    expect(await formPage.isFormDisplayed()).toBe(true);
    const buttonState = await formPage.getSubmitButtonState();
    expect(buttonState.visible).toBe(true);
    expect(buttonState.enabled).toBe(true);
  });

  test('TC_172-176: Submit Contact Us enquiry using Excel test data', async ({ page }) => {
    const formPage = new ContactUsFormPageActions(page);
    const contactUsUrl = getJsonValue(JSON_DATA_PATH, 'urls.contactUsUrl');
    const row = getTestDataById(EXCEL_DATA_PATH, 'ValidEnquiry', 'TS18_Valid');
    const expectedSuccessText = getJsonValue(JSON_DATA_PATH, 'expectedMessages.successText');

    await formPage.open(contactUsUrl);
    await formPage.fillForm(row);
    await formPage.submitForm();
    await formPage.waitForErrorsToDisappear();
    expect(await formPage.hasAnyValidationError()).toBe(false);

    const outcome = await formPage.getSubmissionOutcome();
    if (outcome.status === 'submitted') {
      expect(outcome.message).toContain(expectedSuccessText);
    } else {
      expect(outcome.message).toMatch(/too many attempts|invalid/i);
    }
  });

  test('TC_172-174,176: Submit Contact Us enquiry using JSON test data', async ({ page }) => {
    const formPage = new ContactUsFormPageActions(page);
    const contactUsUrl = getJsonValue(JSON_DATA_PATH, 'urls.contactUsUrl');
    const enquiryData = getJsonValue(JSON_DATA_PATH, 'validEnquiry');
    const expectedSuccessText = getJsonValue(JSON_DATA_PATH, 'expectedMessages.successText');

    await formPage.open(contactUsUrl);
    await formPage.fillForm(enquiryData);
    await formPage.submitForm();

    const outcome = await formPage.getSubmissionOutcome();
    if (outcome.status === 'submitted') {
      expect(outcome.message).toContain(expectedSuccessText);
    } else {
      expect(outcome.message).toMatch(/too many attempts|invalid/i);
    }
  });

  for (const testCaseId of ['TC_179', 'TC_180_len', 'TC_180_alp']) {
    test(`TC_179-180: Verify error message for invalid ${testCaseId} input from Excel`, async ({ page }) => {
      const formPage = new ContactUsFormPageActions(page);
      const contactUsUrl = getJsonValue(JSON_DATA_PATH, 'urls.contactUsUrl');
      const row = getTestDataById(EXCEL_DATA_PATH, 'NegativeCases', testCaseId);

      await formPage.open(contactUsUrl);
      await formPage.fillForm(row);
      await formPage.submitForm();

      const actualError = await formPage.getFieldError(row.errorField);
      expect(actualError).toContain(row.expectedError);
      expect(await formPage.isConfirmationVisible()).toBe(false);
    });
  }
});
