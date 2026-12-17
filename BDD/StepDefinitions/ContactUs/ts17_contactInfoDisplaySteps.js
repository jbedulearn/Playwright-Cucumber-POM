const assert = require('assert');
const { Then } = require('@cucumber/cucumber');
const { getTestDataById } = require('../../../utils/ContactUsDataReader');

// --- TS_17: Contact information display ---

Then(
  'contact details should match expected company, address, email, and phone from Excel {string} sheet {string} row {string}',
  async function (excelPath, sheetName, testCaseId) {
    const expected = getTestDataById(excelPath, sheetName, testCaseId);
    const summary = await this.contactInfoPage.getContactInfoSummary();

    assert.strictEqual(summary.companyVisible, true, `Expected company "${expected.companyName}" to be visible.`);
    assert.ok(
      summary.addressText.toLowerCase().includes(expected.officeAddressPart.toLowerCase()) ||
        summary.sectionText.toLowerCase().includes(expected.officeAddressPart.toLowerCase()),
      `Expected office address containing "${expected.officeAddressPart}" to be displayed.`
    );

    const emails = await this.contactInfoPage.getAllDisplayedEmails();
    const phones = await this.contactInfoPage.getAllDisplayedPhones();
    assert.ok(
      emails.some((e) => e.text.toLowerCase().includes(expected.officialEmail.toLowerCase())),
      `Expected official email "${expected.officialEmail}" to be displayed.`
    );
    assert.ok(
      phones.some((p) => p.text.includes(expected.officialPhone)),
      `Expected official phone "${expected.officialPhone}" to be displayed.`
    );
  }
);

Then('contact information text should be clearly readable', async function () {
  const readable = await this.contactInfoPage.isContactInfoReadable();
  assert.strictEqual(readable, true, 'Contact details section should be visible with readable font size.');
});

Then(
  'the Google Maps location link should match Excel {string} sheet {string} row {string}',
  async function (excelPath, sheetName, testCaseId) {
    const expected = getTestDataById(excelPath, sheetName, testCaseId);
    const mapLink = await this.contactInfoPage.getGoogleMapsLinkDetails();
    assert.strictEqual(mapLink.visible, true, 'Google Maps link should be visible.');
    assert.ok(
      mapLink.href.includes(expected.mapUrlPart),
      `Expected Google Maps link to include "${expected.mapUrlPart}", got "${mapLink.href}"`
    );
    assert.strictEqual(mapLink.target, '_blank', 'Google Maps link should open in a new tab.');
  }
);

Then('all displayed contact emails and phone numbers should be populated', async function () {
  this.displayedEmails = await this.contactInfoPage.getAllDisplayedEmails();
  this.displayedPhones = await this.contactInfoPage.getAllDisplayedPhones();
  assert.ok(this.displayedEmails.length > 0, 'Expected at least one displayed email address.');
  assert.ok(this.displayedPhones.length > 0, 'Expected at least one displayed phone number.');
});

Then('no displayed email should have an invalid format', function () {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  for (const item of this.displayedEmails) {
    assert.ok(emailRegex.test(item.text), `Invalid email format displayed: "${item.text}"`);
  }
});

Then('no displayed phone number should have fewer than 10 digits', function () {
  for (const item of this.displayedPhones) {
    const digitsOnly = item.text.replace(/\D/g, '');
    assert.ok(digitsOnly.length >= 10, `Phone number "${item.text}" has fewer than 10 digits.`);
  }
});

Then('no contact link should be empty or broken', function () {
  for (const item of [...this.displayedEmails, ...this.displayedPhones]) {
    assert.ok(item.text.length > 0 && item.href.length > 0, `Broken or empty contact link found: ${JSON.stringify(item)}`);
  }
});
