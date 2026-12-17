const assert = require('assert');
const { When, Then } = require('@cucumber/cucumber');

// --- TS_19: Mandatory field placeholders & empty-submit validations ---

Then('all mandatory fields should show proper placeholder text', async function () {
  const placeholders = await this.mandatoryValidationsPage.getFieldPlaceholders();
  assert.strictEqual(placeholders.name, 'First Name');
  assert.strictEqual(placeholders.mobile, 'Mobile Number');
  assert.strictEqual(placeholders.email, 'Email');
  assert.strictEqual(placeholders.query, 'Your Query');
});

When('user clicks Send Message without entering any details', async function () {
  await this.mandatoryValidationsPage.submitForm();
});

Then('mandatory validation messages should appear for all required fields', async function () {
  const errors = await this.mandatoryValidationsPage.getAllMandatoryErrors();
  assert.ok(errors.name.includes('Enter a valid name'), `Expected name error, got "${errors.name}"`);
  assert.ok(errors.mobile.includes('Enter mobile number'), `Expected mobile error, got "${errors.mobile}"`);
  assert.ok(errors.email.includes('Enter a valid email'), `Expected email error, got "${errors.email}"`);
  assert.ok(errors.query.includes('Enter a valid query'), `Expected query error, got "${errors.query}"`);
});

Then('the enquiry form should not be submitted', async function () {
  const isConfirmationVisible = await this.mandatoryValidationsPage.isConfirmationVisible();
  assert.strictEqual(isConfirmationVisible, false, 'Enquiry form should not be submitted when validation fails.');
});
