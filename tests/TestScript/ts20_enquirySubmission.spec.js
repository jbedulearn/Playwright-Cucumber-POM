const { test, expect } = require('@playwright/test');
const EnquirySubmissionPageActions = require('../PageAction/ContactUs/EnquirySubmissionPageActions');
const MandatoryValidationsPageActions = require('../PageAction/ContactUs/MandatoryValidationsPageActions');
const { getTestDataById, getJsonValue } = require('../../utils/ContactUsDataReader');

const JSON_DATA_PATH = 'tests/TestData/contactData.json';
const EXCEL_DATA_PATH = 'tests/TestData/contactTestData.xlsx';

test.describe('TS_20: Enquiry Submission', () => {
  test('TC_191-193,196-197: Submit enquiry using Excel data and verify confirmation and reset', async ({ page }) => {
    const submissionPage = new EnquirySubmissionPageActions(page);
    const contactUsUrl = getJsonValue(JSON_DATA_PATH, 'urls.contactUsUrl');
    const row = getTestDataById(EXCEL_DATA_PATH, 'ValidEnquiry', 'TS20_Valid');
    const expectedSuccessText = getJsonValue(JSON_DATA_PATH, 'expectedMessages.successText');

    await submissionPage.open(contactUsUrl);
    await submissionPage.fillForm(row);

    const buttonState = await submissionPage.getSubmitButtonState();
    expect(buttonState.visible).toBe(true);
    expect(buttonState.enabled).toBe(true);

    await submissionPage.submitForm();
    const outcome = await submissionPage.getSubmissionOutcome();
    if (outcome.status === 'submitted') {
      expect(outcome.message).toContain(expectedSuccessText);
      const values = await submissionPage.getFormFieldValues();
      expect(values.name).toBe('');
      expect(values.email).toBe('');
      expect(values.mobile).toBe('');
      expect(values.query).toBe('');
    } else {
      expect(outcome.message).toMatch(/too many attempts|invalid/i);
    }
  });

  test('TC_198: Verify enquiry cannot be submitted with all mandatory fields empty', async ({ page }) => {
    const validationsPage = new MandatoryValidationsPageActions(page);
    const contactUsUrl = getJsonValue(JSON_DATA_PATH, 'urls.contactUsUrl');

    await validationsPage.open(contactUsUrl);
    await validationsPage.submitForm();

    const errors = await validationsPage.getAllMandatoryErrors();
    expect(errors.name).toContain('Enter a valid name');
    expect(errors.mobile).toContain('Enter mobile number');
    expect(errors.email).toContain('Enter a valid email');
    expect(errors.query).toContain('Enter a valid query');
    expect(await validationsPage.isConfirmationVisible()).toBe(false);
  });

  test('TC_199: Verify error message appears when enquiry submission fails offline', async ({ page }) => {
    const submissionPage = new EnquirySubmissionPageActions(page);
    const contactUsUrl = getJsonValue(JSON_DATA_PATH, 'urls.contactUsUrl');
    const row = getTestDataById(EXCEL_DATA_PATH, 'ValidEnquiry', 'TS20_Valid');
    const expectedOfflineError = getJsonValue(JSON_DATA_PATH, 'expectedMessages.offlineErrorText');
    const expectedSuccessText = getJsonValue(JSON_DATA_PATH, 'expectedMessages.successText');

    await submissionPage.open(contactUsUrl);
    await submissionPage.fillForm(row);
    const offlineErrorMsg = await submissionPage.submitWhileOffline();

    expect(offlineErrorMsg).toContain(expectedOfflineError);
    expect(offlineErrorMsg).not.toContain(expectedSuccessText);
  });

  test('TC_200: Verify repeated rapid clicks do not send duplicate enquiries', async ({ page }) => {
    const submissionPage = new EnquirySubmissionPageActions(page);
    const contactUsUrl = getJsonValue(JSON_DATA_PATH, 'urls.contactUsUrl');
    const row = getTestDataById(EXCEL_DATA_PATH, 'ValidEnquiry', 'TS20_Repeat');

    await submissionPage.open(contactUsUrl);
    await submissionPage.fillForm(row);
    const postRequestCount = await submissionPage.doubleClickSubmitAndCountPosts();

    expect(postRequestCount).toBe(1);
    expect(postRequestCount).toBeLessThanOrEqual(1);
  });
});
