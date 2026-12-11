const assert = require('assert');
const path = require('path');
const { Given, When, Then } = require('@cucumber/cucumber');
const contactData = require('../../../data/contactData.json');
const { getTestDataById } = require('../../../utils/excelHelper');

const EXCEL_DATA_PATH = path.join(__dirname, '..', '..', '..', 'data', 'contactTestData.xlsx');

// --- TS_16: Contact Us option visibility & access ---

Given('user opens the Edureka homepage', async function () {
  await this.homePage.open(contactData.urls.homeUrl);
});

Then('the Contact Us link should be visible and clickable', async function () {
  const { visible, enabled } = await this.homePage.getContactUsLinkState();
  assert.strictEqual(visible, true, 'Contact Us link should be visible on the homepage.');
  assert.strictEqual(enabled, true, 'Contact Us link should be clickable on the homepage.');
});

When('user clicks Contact Us from the footer', async function () {
  await this.homePage.openContactUsFromFooter();
});

Then('Contact Us page should load with expected heading and title from Excel {string}', async function (testCaseId) {
  const expected = getTestDataById(EXCEL_DATA_PATH, 'ContactInfo', testCaseId);
  const overview = await this.contactUsPage.getPageOverview();

  assert.ok(
    overview.url.toLowerCase().includes(expected.expectedUrlPart.toLowerCase()),
    `Expected URL to include "${expected.expectedUrlPart}", got "${overview.url}"`
  );
  assert.ok(
    overview.title.includes(expected.expectedTitle),
    `Expected page title to include "${expected.expectedTitle}", got "${overview.title}"`
  );
  assert.ok(
    overview.heading.includes(expected.expectedHeading),
    `Expected heading to include "${expected.expectedHeading}", got "${overview.heading}"`
  );
});

Then('Contact Us page sections should be aligned cleanly', async function () {
  const aligned = await this.contactUsPage.isLayoutAligned();
  assert.strictEqual(aligned, true, 'Contact Us page sections should be visible and properly aligned.');
});

Then('Contact Us page content should be visible', async function () {
  const overview = await this.contactUsPage.getPageOverview();
  this.pageOverview = overview;
  assert.ok(overview.bodyLength > 100, 'Contact Us page should display meaningful content.');
});

Then('it should not redirect to a 404 page or display a blank screen', async function () {
  const overview = this.pageOverview || (await this.contactUsPage.getPageOverview());
  assert.ok(/contact-us/i.test(overview.url), `Unexpected redirect URL: "${overview.url}"`);
  assert.ok(!/404|page not found/i.test(overview.title), `Page title indicates an error page: "${overview.title}"`);
  assert.ok(overview.bodyLength > 100, 'Contact Us page should not render a blank screen.');
});

When('user tries to open the Contact Us page while offline', async function () {
  this.offlineNavResult = await this.contactUsPage.openWhileOffline(contactData.urls.contactUsUrl);
});

Then('a network failure should be reported', function () {
  assert.strictEqual(this.offlineNavResult?.failed, true, 'Expected navigation to fail while network is offline.');
});

Then('the Contact Us enquiry form should not be displayed', async function () {
  const formVisible = await this.contactUsPage.isElementVisible(this.contactUsPage.elements.firstNameInput);
  assert.strictEqual(formVisible, false, 'Enquiry form should not be displayed when offline navigation fails.');
});

// --- TS_17: Contact information display ---

Then(
  'contact details should match expected company, address, email, and phone from Excel {string}',
  async function (testCaseId) {
    const expected = getTestDataById(EXCEL_DATA_PATH, 'ContactInfo', testCaseId);
    const summary = await this.contactUsPage.getContactInfoSummary();

    assert.strictEqual(summary.companyVisible, true, `Expected company "${expected.companyName}" to be visible.`);
    assert.ok(
      summary.addressText.toLowerCase().includes(expected.officeAddressPart.toLowerCase()) ||
        summary.sectionText.toLowerCase().includes(expected.officeAddressPart.toLowerCase()),
      `Expected office address containing "${expected.officeAddressPart}" to be displayed.`
    );

    const emails = await this.contactUsPage.getAllDisplayedEmails();
    const phones = await this.contactUsPage.getAllDisplayedPhones();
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
  const readable = await this.contactUsPage.isContactInfoReadable();
  assert.strictEqual(readable, true, 'Contact details section should be visible with readable font size.');
});

Then(
  'the Google Maps location link should point to the expected map URL from Excel {string}',
  async function (testCaseId) {
    const expected = getTestDataById(EXCEL_DATA_PATH, 'ContactInfo', testCaseId);
    const mapLink = await this.contactUsPage.getGoogleMapsLinkDetails();
    assert.strictEqual(mapLink.visible, true, 'Google Maps link should be visible.');
    assert.ok(
      mapLink.href.includes(expected.mapUrlPart),
      `Expected Google Maps link to include "${expected.mapUrlPart}", got "${mapLink.href}"`
    );
    assert.strictEqual(mapLink.target, '_blank', 'Google Maps link should open in a new tab.');
  }
);

Then('all displayed contact emails and phone numbers should be populated', async function () {
  this.displayedEmails = await this.contactUsPage.getAllDisplayedEmails();
  this.displayedPhones = await this.contactUsPage.getAllDisplayedPhones();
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

// --- TS_20: Enquiry submission ---

When('user fills the Contact Us form using Excel data for {string}', async function (testCaseId) {
  const row = getTestDataById(EXCEL_DATA_PATH, 'ValidEnquiry', testCaseId);
  await this.contactUsPage.fillForm(row);
});

When('user clicks the Send Message button', async function () {
  await this.contactUsPage.submitForm();
});

Then('form fields should be cleared if submission succeeded', async function () {
  // Check outcome only resets fields when the form itself was submitted (not rate-limited)
  if (await this.contactUsPage.isConfirmationVisible()) {
    const values = await this.contactUsPage.getFormFieldValues();
    assert.strictEqual(values.name, '', 'Name field should be cleared after submission.');
    assert.strictEqual(values.email, '', 'Email field should be cleared after submission.');
    assert.strictEqual(values.mobile, '', 'Mobile field should be cleared after submission.');
    assert.strictEqual(values.query, '', 'Message field should be cleared after submission.');
  }
});

When('user submits the enquiry while offline', async function () {
  this.offlineErrorMsg = await this.contactUsPage.submitWhileOffline();
});

Then('offline submission error message should be shown', function () {
  assert.ok(
    this.offlineErrorMsg.includes(contactData.expectedMessages.offlineErrorText),
    `Expected offline error "${contactData.expectedMessages.offlineErrorText}", got "${this.offlineErrorMsg}"`
  );
});

Then('the enquiry success confirmation should not be displayed', function () {
  assert.ok(
    !this.offlineErrorMsg.includes(contactData.expectedMessages.successText),
    'Success confirmation message should not appear when offline submission fails.'
  );
});

When('user double clicks the Send Message button rapidly', async function () {
  this.postRequestCount = await this.contactUsPage.doubleClickSubmitAndCountPosts();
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
