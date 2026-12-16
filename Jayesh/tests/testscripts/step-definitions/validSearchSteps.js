const assert = require('assert');
const { When, Then } = require('@cucumber/cucumber');
const { getTestDataById } = require('../../../utils/excelHelper');
const testData = require('../../../data/testData.json');

When('the user searches for a valid product keyword {string}', async function (keyword) {
  await this.homeActions.enterSearchText(keyword);
  await this.homeActions.submitSearchWithEnter();
  await this.searchResultsActions.waitForResultsReady();
});

Then('valid product search results should be displayed for {string}', async function (keyword) {
  const currentUrl = this.searchResultsActions.getCurrentUrl();
  const title = await this.searchResultsActions.getPageTitle();
  const heading = await this.searchResultsActions.getResultsHeadingText();
  const cardCount = await this.searchResultsActions.getProductCardCount();

  assert.notStrictEqual(currentUrl, testData.urls.homeUrl, `Expected navigation for "${keyword}"`);
  assert.ok(!title.includes(testData.expectedMessages.accessDeniedText));
  assert.ok(heading.length > 0 || cardCount > 0, `Expected results heading or cards for "${keyword}"`);
});

When('the user searches using Excel negative test case {string}', async function (testCaseId) {
  const data = getTestDataById(testCaseId, 'NegativeData', this.excelFilePath);
  this.currentNegativeSearchData = data;
  await this.homeActions.enterSearchText(data.searchQuery);
  await this.homeActions.submitSearchWithEnter();
  await this.searchResultsActions.waitForResultsReady();
});

Then('the application should display the unmatched query heading safely for {string}', async function (testCaseId) {
  const data = getTestDataById(testCaseId, 'NegativeData', this.excelFilePath);
  const url = this.searchResultsActions.getCurrentUrl();
  const heading = (await this.searchResultsActions.getResultsHeadingText()).toLowerCase();
  assert.ok(
    heading.includes(data.searchQuery.toLowerCase()) || url.includes(encodeURIComponent(data.searchQuery)) || url.includes(data.searchQuery),
    `Expected query context for "${data.searchQuery}", got url="${url}" heading="${heading}"`
  );
});

Then('no matching products for the invalid keyword should break the page', async function () {
  const titles = await this.searchResultsActions.getProductTitles(5);
  const queryLower = this.currentNegativeSearchData.searchQuery.toLowerCase();
  assert.strictEqual(
    titles.some((t) => t.toLowerCase().includes(queryLower)),
    false,
    'Expected no real product title to match invalid keyword'
  );
  assert.strictEqual(this.dialogTriggered, false);
  assert.strictEqual(await this.searchResultsActions.isPageResponsive(), true);
});

When('the user searches using Excel valid test case {string}', async function (testCaseId) {
  const data = getTestDataById(testCaseId, 'ValidData', this.excelFilePath);
  await this.homeActions.enterSearchText(data.searchQuery);
  await this.homeActions.submitSearchWithEnter();
  await this.searchResultsActions.waitForResultsReady();
});

Then('relevant search results should be displayed for {string}', async function (testCaseId) {
  const data = getTestDataById(testCaseId, 'ValidData', this.excelFilePath);
  const currentUrl = this.searchResultsActions.getCurrentUrl();
  const title = await this.searchResultsActions.getPageTitle();
  const heading = await this.searchResultsActions.getResultsHeadingText();
  const cardCount = await this.searchResultsActions.getProductCardCount();
  const bodyLength = await this.searchResultsActions.getBodyTextLength();

  assert.notStrictEqual(currentUrl, testData.urls.homeUrl, `Expected navigation away from homepage for "${data.searchQuery}"`);
  assert.ok(!title.includes(testData.expectedMessages.accessDeniedText), `Unexpected Access Denied for "${data.searchQuery}"`);
  assert.ok(
    heading.length > 0 || cardCount > 0 || bodyLength > 500,
    `Expected results heading or product content for "${data.searchQuery}" (url: ${currentUrl})`
  );
});

When('the user searches valid product queries from JSON test data', async function () {
  this.jsonValidResults = [];
  const sampleQueries = testData.validQueries.slice(0, 3);
  for (const entry of sampleQueries) {
    // eslint-disable-next-line no-await-in-loop
    await this.homeActions.openHomePage();
    // eslint-disable-next-line no-await-in-loop
    await this.homeActions.enterSearchText(entry.searchQuery);
    // eslint-disable-next-line no-await-in-loop
    await this.homeActions.submitSearchWithEnter();
    // eslint-disable-next-line no-await-in-loop
    await this.searchResultsActions.waitForResultsReady();
    this.jsonValidResults.push({
      query: entry.searchQuery,
      url: this.searchResultsActions.getCurrentUrl(),
      title: await this.searchResultsActions.getPageTitle(),
      heading: await this.searchResultsActions.getResultsHeadingText(),
      bodyLength: await this.searchResultsActions.getBodyTextLength()
    });
  }
});

Then('every JSON valid search query should navigate to a valid results page', async function () {
  assert.ok(this.jsonValidResults.length > 0, 'Expected JSON valid search results to be recorded');
  for (const res of this.jsonValidResults) {
    assert.notStrictEqual(res.url, testData.urls.homeUrl, `Expected navigation for "${res.query}"`);
    assert.ok(!res.title.includes(testData.expectedMessages.accessDeniedText), `Unexpected block for "${res.query}"`);
    assert.ok(res.heading.length > 0 || res.bodyLength > 500, `Expected content for "${res.query}"`);
  }
});
