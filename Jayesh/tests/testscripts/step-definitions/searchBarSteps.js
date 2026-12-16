const assert = require('assert');
const { When, Then } = require('@cucumber/cucumber');
const { getTestDataById } = require('../../../utils/excelHelper');
const testData = require('../../../data/testData.json');

Then('the search input should be visible and enabled', async function () {
  const visible = await this.homeActions.isSearchInputVisible();
  const enabled = await this.homeActions.isSearchInputEnabled();
  assert.strictEqual(visible, true, 'Expected search input to be visible');
  assert.strictEqual(enabled, true, 'Expected search input to be enabled');
});

Then('the search input default prompt should match the JSON specification', async function () {
  const actualPrompt = await this.homeActions.getSearchInputValue();
  assert.strictEqual(
    actualPrompt,
    testData.expectedMessages.defaultSearchPrompt,
    'Search input default prompt did not match JSON specification'
  );
});

Then('the search icon should be visible and aligned beside the search input', async function () {
  const iconVisible = await this.homeActions.isSearchIconVisible();
  assert.strictEqual(iconVisible, true, 'Expected search icon button to be visible');

  const inputBox = await this.homeActions.getSearchBoxBoundingBox();
  const iconBox = await this.homeActions.getSearchIconBoundingBox();
  assert.ok(inputBox && iconBox, 'Expected bounding boxes for search input and icon');
  assert.ok(iconBox.x >= inputBox.x, 'Expected search icon to be aligned beside/to the right of search input');
});

When('the user enters search input for Excel test case {string}', async function (testCaseId) {
  const data = getTestDataById(testCaseId, 'ValidData', this.excelFilePath);
  await this.homeActions.enterSearchText(data.searchQuery);
});

Then('the search input should display the entered value for {string}', async function (testCaseId) {
  const data = getTestDataById(testCaseId, 'ValidData', this.excelFilePath);
  const actualValue = await this.homeActions.getSearchInputValue();
  assert.strictEqual(actualValue, data.searchQuery, `Expected search input value "${data.searchQuery}"`);
});

Then('the search control should remain visible and usable', async function () {
  assert.strictEqual(await this.homeActions.isSearchInputVisible(), true);
  assert.strictEqual(await this.homeActions.isSearchInputEnabled(), true);
});

When('the user enters negative input for Excel test case {string}', async function (testCaseId) {
  const data = getTestDataById(testCaseId, 'NegativeData', this.excelFilePath);
  await this.homeActions.enterSearchText(data.searchQuery);
});

Then('the search input should accept the characters for {string}', async function (testCaseId) {
  const data = getTestDataById(testCaseId, 'NegativeData', this.excelFilePath);
  const actualValue = await this.homeActions.getSearchInputValue();
  assert.strictEqual(actualValue, data.searchQuery);
});

Then('no script dialog should execute and the search control should remain intact', async function () {
  assert.strictEqual(this.dialogTriggered, false, 'Expected no JavaScript alert/dialog to execute');
  assert.strictEqual(await this.homeActions.isSearchInputVisible(), true, 'Expected search input to remain intact');
});

When('the user navigates to the search input using the Tab key', async function () {
  this.tabbedToSearch = await this.homeActions.tabToSearchInput();
});

Then('the search input should receive keyboard focus', async function () {
  assert.strictEqual(this.tabbedToSearch, true, 'Expected search input to receive focus via Tab');
});

When('the user sets viewport from Excel test case {string}', async function (testCaseId) {
  const data = getTestDataById(testCaseId, 'ExpectedUIData', this.excelFilePath);
  await this.homeActions.setViewport(Number(data.viewportWidth), Number(data.viewportHeight));
  await this.homeActions.openHomePage({
    width: Number(data.viewportWidth),
    height: Number(data.viewportHeight)
  });
});

Then('the search input should be visible and within the desktop viewport', async function () {
  const visible = await this.homeActions.isSearchInputVisible();
  const box = await this.homeActions.getSearchBoxBoundingBox();
  assert.strictEqual(visible, true, 'Expected search input visible on desktop viewport');
  assert.ok(box && box.width > 100 && box.x + box.width <= 1366, 'Expected search box within 1366px desktop viewport');
});

Then('the search input should remain visible and interactive at mobile viewport', async function () {
  const visible = await this.homeActions.isSearchInputVisible();
  const enabled = await this.homeActions.isSearchInputEnabled();
  const box = await this.homeActions.getSearchBoxBoundingBox();
  assert.strictEqual(visible, true, 'Expected search input visible at mobile viewport');
  assert.strictEqual(enabled, true, 'Expected search input enabled at mobile viewport');
  assert.ok(box && box.width > 100 && box.height > 15, 'Expected usable search input dimensions on mobile');
});

Then('the search input attributes should match the specification for {string}', async function (testCaseId) {
  const uiSpec = getTestDataById(testCaseId, 'ExpectedUIData', this.excelFilePath);
  const attrs = await this.homeActions.getSearchInputAttributes();
  assert.strictEqual(attrs.id, testData.uiSpec.searchInputId);
  assert.strictEqual(attrs.type, testData.uiSpec.searchInputType);
  assert.strictEqual(attrs.role, uiSpec.expectedRole);
  assert.strictEqual(attrs.ariaLabel, uiSpec.expectedAriaLabel);
  assert.strictEqual(attrs.ariaDescribedBy, uiSpec.expectedMessage);
  assert.strictEqual(attrs.autocomplete, testData.uiSpec.searchInputAutocomplete);
});
