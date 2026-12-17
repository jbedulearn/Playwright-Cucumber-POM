const assert = require('assert');
const { Given, When, Then } = require('@cucumber/cucumber');
const { getTestDataById, getJsonValue } = require('../../../utils/ContactUsDataReader');

// --- TS_16: Contact Us option visibility, navigation & page access ---

Given('user opens the homepage from JSON {string} key {string}', async function (jsonPath, keyPath) {
  const homeUrl = getJsonValue(jsonPath, keyPath);
  await this.contactUsAccessPage.openHomePage(homeUrl);
});

Given('user navigates from homepage in JSON {string} key {string} to the Contact Us page', async function (jsonPath, keyPath) {
  const homeUrl = getJsonValue(jsonPath, keyPath);
  await this.contactUsAccessPage.openHomePage(homeUrl);
  await this.contactUsAccessPage.goToContactUs();
});

Given('user opens the Contact Us page from JSON {string} key {string}', async function (jsonPath, keyPath) {
  const contactUsUrl = getJsonValue(jsonPath, keyPath);
  await this.contactUsFormPage.open(contactUsUrl);
});

Then('the Contact Us link should be visible and clickable', async function () {
  const { visible, enabled } = await this.contactUsAccessPage.getContactUsLinkState();
  assert.strictEqual(visible, true, 'Contact Us link should be visible on the homepage.');
  assert.strictEqual(enabled, true, 'Contact Us link should be clickable on the homepage.');
});

When('user clicks Contact Us from the footer', async function () {
  await this.contactUsAccessPage.openContactUsFromFooter();
});

Then(
  'Contact Us page should load with expected heading and title from Excel {string} sheet {string} row {string}',
  async function (excelPath, sheetName, testCaseId) {
    const expected = getTestDataById(excelPath, sheetName, testCaseId);
    const overview = await this.contactUsAccessPage.getPageOverview();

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
  }
);

Then('Contact Us page sections should be aligned cleanly', async function () {
  const aligned = await this.contactUsAccessPage.isLayoutAligned();
  assert.strictEqual(aligned, true, 'Contact Us page sections should be visible and properly aligned.');
});

Then('Contact Us page content should be visible', async function () {
  const overview = await this.contactUsAccessPage.getPageOverview();
  this.pageOverview = overview;
  assert.ok(overview.bodyLength > 100, 'Contact Us page should display meaningful content.');
});

Then('it should not redirect to a 404 page or display a blank screen', async function () {
  const overview = this.pageOverview || (await this.contactUsAccessPage.getPageOverview());
  assert.ok(/contact-us/i.test(overview.url), `Unexpected redirect URL: "${overview.url}"`);
  assert.ok(!/404|page not found/i.test(overview.title), `Page title indicates an error page: "${overview.title}"`);
  assert.ok(overview.bodyLength > 100, 'Contact Us page should not render a blank screen.');
});

When('user tries to open Contact Us offline from JSON {string} key {string}', async function (jsonPath, keyPath) {
  const contactUsUrl = getJsonValue(jsonPath, keyPath);
  this.offlineNavResult = await this.contactUsAccessPage.openWhileOffline(contactUsUrl);
});

Then('a network failure should be reported', function () {
  assert.strictEqual(this.offlineNavResult?.failed, true, 'Expected navigation to fail while network is offline.');
});

Then('the Contact Us enquiry form should not be displayed', async function () {
  const formVisible = await this.contactUsAccessPage.isEnquiryFormVisible();
  assert.strictEqual(formVisible, false, 'Enquiry form should not be displayed when offline navigation fails.');
});
