const assert = require('assert');
const { When, Then } = require('@cucumber/cucumber');
const { getTestDataById } = require('../../../utils/excelHelper');
const testData = require('../../../data/testData.json');

/**
 * Verifies assertions tailored to each negative/boundary Excel test case.
 * @param {object} context
 * @param {Record<string, string>} data
 */
async function assertSafeNegativeOutcome(context, data) {
  const url = context.searchResultsActions.getCurrentUrl();
  const title = await context.searchResultsActions.getPageTitle();
  const responsive = await context.searchResultsActions.isPageResponsive();

  assert.strictEqual(responsive, true, `Expected page to stay responsive for ${data.testCaseId}`);
  assert.strictEqual(context.dialogTriggered, false, `Expected no JS alert dialog for ${data.testCaseId}`);

  if (data.dataId === 'EMPTY_01') {
    assert.ok(
      url === testData.urls.homeUrl || url === `${testData.urls.homeUrl}#`,
      'Expected empty search to remain on homepage'
    );
  } else if (data.dataId === 'TRIM_01') {
    const heading = (await context.searchResultsActions.getResultsHeadingText()).toLowerCase();
    assert.ok(
      heading.includes('diaper') || url.toLowerCase().includes('diaper'),
      `Expected trimmed query to resolve to diapers, got url="${url}" heading="${heading}"`
    );
  } else if (data.dataId === 'SECURITY_01') {
    const bodyText = await context.searchResultsActions.getResultsHeadingText();
    assert.ok(
      title.includes(testData.expectedMessages.accessDeniedText) ||
      bodyText.includes(testData.expectedMessages.accessDeniedText) ||
      !url.includes('<script>'),
      'Expected script-like input to be blocked or safely escaped'
    );
  } else if (data.dataId === 'NORESULT_01') {
    const heading = (await context.searchResultsActions.getResultsHeadingText()).toLowerCase();
    assert.ok(heading.includes('nonexistent') || url.includes('nonexistent-product-xyz-987'));
  } else {
    assert.ok(
      (await context.searchResultsActions.getBodyTextLength()) > 0,
      `Expected rendered page content for ${data.testCaseId}`
    );
  }
}

When('the user submits an empty search query', async function () {
  await this.homeActions.enterSearchText('');
  await this.homeActions.submitSearchByIcon();
});

Then('the user should remain on the FirstCry homepage', async function () {
  const url = this.homeActions.getCurrentUrl();
  assert.ok(
    url === testData.urls.homeUrl || url === `${testData.urls.homeUrl}#`,
    'Expected empty search to keep user on homepage'
  );
});

Then('the browser should not navigate to malformed search results', async function () {
  const url = this.homeActions.getCurrentUrl();
  assert.strictEqual(url.includes('/search'), false, 'Expected no navigation to search results on empty query');
  assert.strictEqual(this.dialogTriggered, false);
});

Then('the trimmed query should return valid diaper search results', async function () {
  const url = this.searchResultsActions.getCurrentUrl().toLowerCase();
  const heading = (await this.searchResultsActions.getResultsHeadingText()).toLowerCase();
  const cardCount = await this.searchResultsActions.getProductCardCount();
  assert.ok(url.includes('diaper') || heading.includes('diaper'), `Expected diaper results, got url="${url}" heading="${heading}"`);
  assert.ok(cardCount > 0, 'Expected valid diaper product cards after trimming spaces');
});

When('the user submits negative search input from Excel test case {string}', async function (testCaseId) {
  const data = getTestDataById(testCaseId, 'NegativeData', this.excelFilePath);
  this.currentNegativeData = data;
  await this.homeActions.enterSearchText(data.searchQuery);
  await this.homeActions.submitSearchWithEnter();
  await this.searchResultsActions.waitForResultsReady();
});

Then('the application should handle {string} safely and remain responsive', async function (testCaseId) {
  const data = getTestDataById(testCaseId, 'NegativeData', this.excelFilePath);
  await assertSafeNegativeOutcome(this, data);
});

Then('no unsafe script execution or unhandled application failure should occur for {string}', async function (testCaseId) {
  const data = getTestDataById(testCaseId, 'NegativeData', this.excelFilePath);
  assert.strictEqual(this.dialogTriggered, false, `Expected zero alert execution for ${data.testCaseId}`);
  const responsive = await this.searchResultsActions.isPageResponsive();
  assert.strictEqual(responsive, true, `Expected page to remain stable for ${data.testCaseId}`);
});

When('the user submits data-driven negative queries from JSON test data', async function () {
  this.jsonNegativeResults = [];
  const sampleNegatives = testData.negativeQueries.filter((q) =>
    ['EMPTY_01', 'SECURITY_01'].includes(q.dataId)
  );
  for (const entry of sampleNegatives) {
    // eslint-disable-next-line no-await-in-loop
    await this.homeActions.openHomePage();
    // eslint-disable-next-line no-await-in-loop
    await this.homeActions.enterSearchText(entry.searchQuery);
    // eslint-disable-next-line no-await-in-loop
    await this.homeActions.submitSearchWithEnter();
    // eslint-disable-next-line no-await-in-loop
    await this.searchResultsActions.waitForResultsReady();
    this.jsonNegativeResults.push({
      dataId: entry.dataId,
      url: this.searchResultsActions.getCurrentUrl(),
      responsive: await this.searchResultsActions.isPageResponsive(),
      dialogTriggered: this.dialogTriggered
    });
  }
});

Then('every JSON negative query should be handled without application crash', async function () {
  assert.ok(this.jsonNegativeResults.length > 0);
  for (const res of this.jsonNegativeResults) {
    assert.strictEqual(res.responsive, true, `Expected responsive state for ${res.dataId}`);
    if (res.dataId === 'EMPTY_01') {
      assert.ok(
        res.url === testData.urls.homeUrl || res.url === `${testData.urls.homeUrl}#`,
        'Expected empty JSON query to stay on homepage'
      );
    }
  }
});

Then('no script dialog or invalid search submission failure should occur', async function () {
  for (const res of this.jsonNegativeResults) {
    assert.strictEqual(res.dialogTriggered, false, `Expected no script dialog for ${res.dataId}`);
  }
});
