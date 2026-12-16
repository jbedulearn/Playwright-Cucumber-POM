const assert = require('assert');
const { When, Then } = require('@cucumber/cucumber');
const { getTestDataById } = require('../../../utils/excelHelper');
const testData = require('../../../data/testData.json');

When('the user types the partial keyword from JSON suggestion data', async function () {
  await this.homeActions.typeForSuggestions(testData.suggestionData.partialKeyword);
});

Then('autosuggestions should be displayed in the dropdown', async function () {
  const hasSuggestions = await this.homeActions.waitForSuggestions();
  const suggestions = await this.homeActions.getSuggestionTexts();
  assert.strictEqual(hasSuggestions, true, 'Expected autosuggestions dropdown to be visible');
  assert.ok(suggestions.length > 0, 'Expected at least one autosuggestion item');
});

When('the user types the relevant keyword from JSON suggestion data', async function () {
  await this.homeActions.typeForSuggestions(testData.suggestionData.relevantKeyword);
});

Then('the displayed suggestions should relate to that keyword', async function () {
  const suggestions = await this.homeActions.getSuggestionTexts();
  assert.ok(suggestions.length > 0, 'Expected autosuggestions for relevant keyword');
  const keywordLower = testData.suggestionData.relevantKeyword.toLowerCase();
  const anyRelevant = suggestions.some((s) => s.toLowerCase().includes(keywordLower));
  assert.strictEqual(anyRelevant, true, `Expected suggestions to relate to "${testData.suggestionData.relevantKeyword}"`);
});

When('the user types the base keyword and clicks a matching suggestion', async function () {
  await this.homeActions.typeForSuggestions(testData.suggestionData.baseKeyword);
  this.selectedSuggestion = await this.homeActions.selectSuggestionByMouse(testData.suggestionData.baseKeyword);
});

When('the user types the base keyword and selects a suggestion using keyboard navigation', async function () {
  await this.homeActions.typeForSuggestions(testData.suggestionData.baseKeyword);
  this.selectedSuggestion = await this.homeActions.selectSuggestionByKeyboard();
});

Then('the browser should navigate to the corresponding results page', async function () {
  await this.searchResultsActions.waitForResultsReady();
  const url = this.searchResultsActions.getCurrentUrl();
  assert.notStrictEqual(url, testData.urls.homeUrl, 'Expected navigation away from homepage after selecting suggestion');
});

When('the user enters the Enter keyword from JSON and presses Enter', async function () {
  await this.homeActions.enterSearchText(testData.suggestionData.enterKeyword);
  await this.homeActions.submitSearchWithEnter();
  await this.searchResultsActions.waitForResultsReady();
});

Then('the results page should load for the submitted Enter keyword', async function () {
  const url = this.searchResultsActions.getCurrentUrl();
  const heading = await this.searchResultsActions.getResultsHeadingText();
  assert.notStrictEqual(url, testData.urls.homeUrl);
  assert.ok(
    heading.toLowerCase().includes(testData.suggestionData.enterKeyword) ||
    url.toLowerCase().includes(testData.suggestionData.enterKeyword),
    `Expected results for "${testData.suggestionData.enterKeyword}", got url="${url}" heading="${heading}"`
  );
});

When('the user enters the icon keyword from JSON and clicks the search icon', async function () {
  await this.homeActions.enterSearchText(testData.suggestionData.iconKeyword);
  await this.homeActions.submitSearchByIcon();
  await this.searchResultsActions.waitForResultsReady();
});

Then('the results page should load for the submitted icon keyword', async function () {
  const url = this.searchResultsActions.getCurrentUrl();
  const heading = await this.searchResultsActions.getResultsHeadingText();
  assert.notStrictEqual(url, testData.urls.homeUrl);
  assert.ok(heading.length > 0 || (await this.searchResultsActions.getProductCardCount()) > 0);
});

When('the user types the base keyword and appends additional text from JSON', async function () {
  await this.homeActions.typeForSuggestions(testData.suggestionData.baseKeyword);
  this.initialSuggestions = await this.homeActions.getSuggestionTexts();
  await this.homeActions.appendSearchText(' clothes');
  this.updatedSuggestions = await this.homeActions.getSuggestionTexts();
});

Then('the autosuggestions should refresh to reflect the updated query', async function () {
  assert.ok(this.initialSuggestions.length > 0, 'Expected initial suggestions before appending');
  assert.ok(this.updatedSuggestions.length > 0, 'Expected updated suggestions after appending');
  assert.notDeepStrictEqual(this.updatedSuggestions, this.initialSuggestions, 'Expected suggestions list to refresh');
});

When('the user types the base keyword and clicks outside the search area', async function () {
  await this.homeActions.typeForSuggestions(testData.suggestionData.baseKeyword);
  await this.homeActions.waitForSuggestions();
  await this.homeActions.clickOutsideSearchArea();
});

Then('the autosuggestion dropdown should close', async function () {
  const visible = await this.homeActions.areSuggestionsVisible();
  assert.strictEqual(visible, false, 'Expected autosuggestion dropdown to close after clicking outside');
});

When('the user selects an autosuggestion for Excel test case {string}', async function (testCaseId) {
  const data = getTestDataById(testCaseId, 'ValidData', this.excelFilePath);
  await this.homeActions.typeForSuggestions(data.searchQuery);
  if (data.expectedOutcome.toLowerCase() === 'keyboard') {
    this.selectedSuggestion = await this.homeActions.selectSuggestionByKeyboard();
  } else {
    this.selectedSuggestion = await this.homeActions.selectSuggestionByMouse(data.searchQuery);
  }
});

When('the user types the no-match keyword from Excel negative case {string}', async function (testCaseId) {
  const data = getTestDataById(testCaseId, 'NegativeData', this.excelFilePath);
  this.currentSuggestionNoMatchQuery = data.searchQuery;
  await this.homeActions.typeForSuggestions(data.searchQuery);
});

When('the user types the no-match keyword from JSON suggestion data', async function () {
  await this.homeActions.typeForSuggestions(testData.suggestionData.noMatchKeyword);
});

Then('the interface should remain responsive and stable', async function () {
  assert.strictEqual(await this.homeActions.isSearchInputVisible(), true);
  assert.strictEqual(this.dialogTriggered, false);
});

Then('no matching autosuggestion items should be displayed', async function () {
  const suggestions = await this.homeActions.getSuggestionTexts();
  const queryLower = (this.currentSuggestionNoMatchQuery || testData.suggestionData.noMatchKeyword).toLowerCase();
  const hasMatch = suggestions.some((s) => s.toLowerCase().includes(queryLower));
  assert.strictEqual(hasMatch, false, 'Expected no matching autosuggestions for unlikely query');
});

When('the user types the relevant keyword and selects a matching suggestion', async function () {
  await this.homeActions.typeForSuggestions(testData.suggestionData.relevantKeyword);
  this.selectedSuggestion = await this.homeActions.selectSuggestionByMouse(testData.suggestionData.relevantKeyword);
  await this.searchResultsActions.waitForResultsReady();
});

Then('the resulting page heading or URL should match the selected suggestion', async function () {
  const url = this.searchResultsActions.getCurrentUrl().toLowerCase();
  const heading = (await this.searchResultsActions.getResultsHeadingText()).toLowerCase();
  const kw = testData.suggestionData.relevantKeyword.toLowerCase();
  assert.ok(url.includes(kw) || heading.includes(kw), `Expected URL "${url}" or heading "${heading}" to contain "${kw}"`);
});
