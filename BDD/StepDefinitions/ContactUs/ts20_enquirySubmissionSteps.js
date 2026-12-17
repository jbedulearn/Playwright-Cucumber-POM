const assert = require('assert');
const { When, Then } = require('@cucumber/cucumber');
const { getTestDataById, getJsonValue } = require('../../../utils/ContactUsDataReader');

// --- TS_20: Enquiry submission, reset, offline failure & rapid double-click ---

When(
  'user fills the Contact Us form from Excel {string} sheet {string} row {string}',
  async function (excelPath, sheetName, testCaseId) {
    const row = getTestDataById(excelPath, sheetName, testCaseId);
    await this.enquirySubmissionPage.fillForm(row);
  }
);

When('user clicks the Send Message button', async function () {
  await this.enquirySubmissionPage.submitForm();
});

Then('form fields should be cleared if submission succeeded', async function () {
  if (await this.enquirySubmissionPage.isConfirmationVisible()) {
    const values = await this.enquirySubmissionPage.getFormFieldValues();
    assert.strictEqual(values.name, '', 'Name field should be cleared after submission.');
    assert.strictEqual(values.email, '', 'Email field should be cleared after submission.');
    assert.strictEqual(values.mobile, '', 'Mobile field should be cleared after submission.');
    assert.strictEqual(values.query, '', 'Message field should be cleared after submission.');
  }
});

When('user submits the enquiry while offline', async function () {
  this.offlineErrorMsg = await this.enquirySubmissionPage.submitWhileOffline();
});

Then('offline submission error from JSON {string} key {string} should appear', function (jsonPath, keyPath) {
  const expectedOfflineError = getJsonValue(jsonPath, keyPath);
  assert.ok(
    this.offlineErrorMsg.includes(expectedOfflineError),
    `Expected offline error "${expectedOfflineError}", got "${this.offlineErrorMsg}"`
  );
});

Then(
  'the enquiry success confirmation from JSON {string} key {string} should not be displayed',
  function (jsonPath, keyPath) {
    const expectedSuccessText = getJsonValue(jsonPath, keyPath);
    assert.ok(
      !this.offlineErrorMsg.includes(expectedSuccessText),
      'Success confirmation message should not appear when offline submission fails.'
    );
  }
);

When('user double clicks the Send Message button rapidly', async function () {
  this.postRequestCount = await this.enquirySubmissionPage.doubleClickSubmitAndCountPosts();
});

Then('only one enquiry submission request should be sent', function () {
  assert.strictEqual(
    this.postRequestCount,
    1,
    `Expected exactly 1 feedback submission request on rapid double-click, but got ${this.postRequestCount}`
  );
});

Then('duplicate enquiry requests should not be triggered', function () {
  assert.ok(this.postRequestCount <= 1, 'Repeated clicks must not trigger duplicate enquiry requests.');
});
