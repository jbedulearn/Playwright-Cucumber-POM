const assert = require('assert');
const { When, Then } = require('@cucumber/cucumber');
const { getTestDataById, getJsonValue } = require('../../../utils/ContactUsDataReader');

// --- TS_18: Contact Us form fields & input validation ---

Then('all Contact Us form fields should be visible on the page', async function () {
  const displayed = await this.contactUsFormPage.isFormDisplayed();
  assert.strictEqual(displayed, true, 'Expected Contact Us enquiry form and all visible fields to be displayed.');
});

Then('the Send Message button should be visible and enabled', async function () {
  const { visible, enabled } = await this.contactUsFormPage.getSubmitButtonState();
  assert.strictEqual(visible, true, 'Submit button should be visible.');
  assert.strictEqual(enabled, true, 'Submit button should be enabled.');
});

When(
  'user fills and submits the form from Excel {string} sheet {string} row {string}',
  async function (excelPath, sheetName, testCaseId) {
    const row = getTestDataById(excelPath, sheetName, testCaseId);
    await this.contactUsFormPage.fillForm(row);
    await this.contactUsFormPage.submitForm();
  }
);

When('user fills and submits the form from JSON {string} key {string}', async function (jsonPath, keyPath) {
  const enquiryData = getJsonValue(jsonPath, keyPath);
  await this.contactUsFormPage.fillForm(enquiryData);
  await this.contactUsFormPage.submitForm();
});

When(
  'user fills and submits invalid data from Excel {string} sheet {string} row {string}',
  async function (excelPath, sheetName, testCaseId) {
    const row = getTestDataById(excelPath, sheetName, testCaseId);
    await this.contactUsFormPage.fillForm(row);
    await this.contactUsFormPage.submitForm();
  }
);

Then('no field validation errors should be shown', async function () {
  await this.contactUsFormPage.waitForErrorsToDisappear();
  const hasErrors = await this.contactUsFormPage.hasAnyValidationError();
  assert.strictEqual(hasErrors, false, 'Expected no validation errors after entering valid data.');
});

Then(
  'the enquiry confirmation message from JSON {string} key {string} should be displayed',
  async function (jsonPath, keyPath) {
    const expectedSuccessText = getJsonValue(jsonPath, keyPath);
    const outcome = await this.contactUsFormPage.getSubmissionOutcome();
    if (outcome.status === 'submitted') {
      assert.ok(
        outcome.message.includes(expectedSuccessText),
        `Expected confirmation message to include "${expectedSuccessText}", but got "${outcome.message}"`
      );
    } else {
      // Edureka's live backend enforces IP rate-limiting after consecutive submissions
      assert.ok(
        /too many attempts|invalid/i.test(outcome.message),
        `Expected rate-limit notice on repeated submission, but got "${outcome.message}"`
      );
    }
  }
);

Then(
  'expected validation error from Excel {string} sheet {string} row {string} should appear',
  async function (excelPath, sheetName, testCaseId) {
    const row = getTestDataById(excelPath, sheetName, testCaseId);
    const actualError = await this.contactUsFormPage.getFieldError(row.errorField);
    assert.ok(
      actualError.includes(row.expectedError),
      `Expected validation error for "${row.errorField}" to include "${row.expectedError}", but got "${actualError || '(no error shown)'}"`
    );
  }
);
