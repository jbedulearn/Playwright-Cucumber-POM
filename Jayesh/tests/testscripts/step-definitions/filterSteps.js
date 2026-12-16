const assert = require('assert');
const { When, Then } = require('@cucumber/cucumber');
const { getTestDataById } = require('../../../utils/excelHelper');
const testData = require('../../../data/testData.json');

When('the user searches {string} and selects the {string} brand filter', async function (keyword, brand) {
  await this.homeActions.enterSearchText(keyword);
  await this.homeActions.submitSearchWithEnter();
  await this.searchResultsActions.waitForResultsReady();
  await this.searchResultsActions.applyBrandFilter(brand);
});

Then('the displayed products should include the selected brand {string}', async function (brand) {
  const titles = await this.searchResultsActions.getProductTitles(5);
  assert.ok(titles.length > 0, 'Expected product cards after applying brand filter');
  assert.strictEqual(
    titles.some((t) => t.toLowerCase().includes(brand.toLowerCase())),
    true,
    `Expected displayed products to include brand "${brand}"`
  );
});

When('the user applies the category filter defined in JSON filter data', async function () {
  const { keyword, category } = testData.filterData.categorySearch;
  await this.homeActions.enterSearchText(keyword);
  await this.homeActions.submitSearchWithEnter();
  await this.searchResultsActions.waitForResultsReady();
  this.categoryFilterMeta = await this.searchResultsActions.applyCategoryFilter(category);
});

When('the user searches and applies brand filter for Excel test case {string}', async function (testCaseId) {
  const data = getTestDataById(testCaseId, 'ValidData', this.excelFilePath);
  await this.homeActions.enterSearchText(data.searchQuery);
  await this.homeActions.submitSearchWithEnter();
  await this.searchResultsActions.waitForResultsReady();
  await this.searchResultsActions.applyBrandFilter(data.brandFilter);
});

Then('the displayed products should reflect the applied brand filter for {string}', async function (testCaseId) {
  const data = getTestDataById(testCaseId, 'ValidData', this.excelFilePath);
  const titles = await this.searchResultsActions.getProductTitles(5);
  assert.ok(titles.length > 0, 'Expected product cards after applying brand filter');
  const brandMatch = titles.some((t) => t.toLowerCase().includes(data.brandFilter.toLowerCase()));
  assert.strictEqual(brandMatch, true, `Expected displayed products to include brand "${data.brandFilter}"`);
});

When('the user searches and applies price filter for Excel test case {string}', async function (testCaseId) {
  const data = getTestDataById(testCaseId, 'ValidData', this.excelFilePath);
  await this.homeActions.enterSearchText(data.searchQuery);
  await this.homeActions.submitSearchWithEnter();
  await this.searchResultsActions.waitForResultsReady();
  await this.searchResultsActions.applyPriceFilter(data.priceFilter);
});

Then('the displayed products should reflect the applied price filter for {string}', async function (testCaseId) {
  const data = getTestDataById(testCaseId, 'ValidData', this.excelFilePath);
  const prices = await this.searchResultsActions.getProductPrices(5);
  const selectedCount = await this.searchResultsActions.getSelectedFilterCount();
  assert.ok(prices.length > 0, 'Expected product prices after applying price filter');
  assert.ok(selectedCount > 0, 'Expected price filter checkbox to appear selected');

  const [minStr, maxStr] = data.priceFilter.split(/\s+to\s+/i);
  const min = Number(minStr);
  const max = Number(maxStr);
  const withinRange = prices.some((p) => p >= min && p <= max);
  assert.strictEqual(withinRange, true, `Expected displayed prices (${prices.join(', ')}) within ${min}-${max}`);
});

When('the user searches and applies category filter for Excel test case {string}', async function (testCaseId) {
  const data = getTestDataById(testCaseId, 'ValidData', this.excelFilePath);
  await this.homeActions.enterSearchText(data.searchQuery);
  await this.homeActions.submitSearchWithEnter();
  await this.searchResultsActions.waitForResultsReady();
  this.categoryFilterMeta = await this.searchResultsActions.applyCategoryFilter(data.categoryFilter);
});

Then('the results should be narrowed by the selected category filter', async function () {
  const cardCount = await this.searchResultsActions.getProductCardCount();
  const selectedCount = await this.searchResultsActions.getSelectedFilterCount();
  assert.ok(cardCount > 0, 'Expected products after applying category filter');
  assert.ok(selectedCount > 0, 'Expected category filter to be marked selected');
});

When('the user searches and applies both brand and price filters for {string}', async function (testCaseId) {
  const data = getTestDataById(testCaseId, 'ValidData', this.excelFilePath);
  await this.homeActions.enterSearchText(data.searchQuery);
  await this.homeActions.submitSearchWithEnter();
  await this.searchResultsActions.waitForResultsReady();
  await this.searchResultsActions.applyBrandFilter(data.brandFilter);
  await this.searchResultsActions.applyPriceFilter(data.priceFilter);
});

Then('the displayed results should satisfy both filters for {string}', async function (testCaseId) {
  const data = getTestDataById(testCaseId, 'ValidData', this.excelFilePath);
  const titles = await this.searchResultsActions.getProductTitles(5);
  const prices = await this.searchResultsActions.getProductPrices(5);
  const selectedCount = await this.searchResultsActions.getSelectedFilterCount();

  assert.ok(titles.length > 0 && prices.length > 0, 'Expected products matching combined filters');
  assert.ok(selectedCount >= 2, `Expected at least 2 selected filters, found ${selectedCount}`);
  assert.strictEqual(
    titles.some((t) => t.toLowerCase().includes(data.brandFilter.toLowerCase())),
    true,
    `Expected brand "${data.brandFilter}" in titles`
  );
});

When('the user applies brand and price filters for {string} and removes the brand filter', async function (testCaseId) {
  const data = getTestDataById(testCaseId, 'ValidData', this.excelFilePath);
  await this.homeActions.enterSearchText(data.searchQuery);
  await this.homeActions.submitSearchWithEnter();
  await this.searchResultsActions.waitForResultsReady();
  await this.searchResultsActions.applyBrandFilter(data.brandFilter);
  await this.searchResultsActions.applyPriceFilter(data.priceFilter);
  await this.searchResultsActions.removeBrandFilter();
});

Then('the brand filter should be cleared while the price filter remains active', async function () {
  const brandSelectedCount = await this.searchResultsActions.getSelectedBrandFilterCount();
  const priceSelectedCount = await this.searchResultsActions.getSelectedPriceFilterCount();
  const cardCount = await this.searchResultsActions.getProductCardCount();
  assert.strictEqual(brandSelectedCount, 0, 'Expected brand filter to be cleared');
  assert.strictEqual(priceSelectedCount, 1, 'Expected price filter to remain active');
  assert.ok(cardCount > 0, 'Expected products to remain displayed');
});

When('the user applies brand and price filters for {string} and clears all filters', async function (testCaseId) {
  const data = getTestDataById(testCaseId, 'ValidData', this.excelFilePath);
  await this.homeActions.enterSearchText(data.searchQuery);
  await this.homeActions.submitSearchWithEnter();
  await this.searchResultsActions.waitForResultsReady();
  await this.searchResultsActions.applyBrandFilter(data.brandFilter);
  await this.searchResultsActions.applyPriceFilter(data.priceFilter);
  await this.searchResultsActions.clearAllFilters();
});

Then('all active filters should be removed from the search results', async function () {
  const selectedCount = await this.searchResultsActions.getSelectedFilterCount();
  const cardCount = await this.searchResultsActions.getProductCardCount();
  assert.strictEqual(selectedCount, 0, 'Expected zero active filters after Clear All');
  assert.ok(cardCount > 0, 'Expected unfiltered products to be displayed');
});

When('the user searches in the brand filter for Excel negative case {string}', async function (testCaseId) {
  const data = getTestDataById(testCaseId, 'NegativeData', this.excelFilePath);
  await this.homeActions.enterSearchText(data.searchQuery);
  await this.homeActions.submitSearchWithEnter();
  await this.searchResultsActions.waitForResultsReady();
  await this.searchResultsActions.searchInBrandFilter('unavailablebrandxyz');
});

Then('the brand filter no-match message from Excel UI spec {string} should appear', async function (testCaseId) {
  const uiSpec = getTestDataById(testCaseId, 'ExpectedUIData', this.excelFilePath);
  const errorText = await this.searchResultsActions.getBrandSearchErrorText();
  assert.strictEqual(
    errorText,
    uiSpec.expectedMessage,
    `Expected brand filter error "${uiSpec.expectedMessage}", got "${errorText}"`
  );
});

Then('the unavailable brand filter cannot be applied', async function () {
  const brandSelectedCount = await this.searchResultsActions.getSelectedBrandFilterCount();
  assert.strictEqual(brandSelectedCount, 0, 'Expected no brand filter to be selected for unavailable brand');
});

When('the user refreshes the search results page', async function () {
  await this.searchResultsActions.refreshResultsPage();
});

Then('the search results page should remain consistent with products displayed', async function () {
  const cardCount = await this.searchResultsActions.getProductCardCount();
  const responsive = await this.searchResultsActions.isPageResponsive();
  assert.strictEqual(responsive, true);
  assert.ok(cardCount > 0, 'Expected products to be displayed cleanly after page refresh');
});

Then('the displayed product count should be consistent with the category filter count', async function () {
  const cardCount = await this.searchResultsActions.getProductCardCount();
  const expectedCount = this.categoryFilterMeta?.expectedCount;
  assert.ok(cardCount > 0, 'Expected displayed product cards');
  if (expectedCount !== null && expectedCount !== undefined) {
    assert.ok(expectedCount >= cardCount, `Expected category count (${expectedCount}) >= page card count (${cardCount})`);
  }
});
