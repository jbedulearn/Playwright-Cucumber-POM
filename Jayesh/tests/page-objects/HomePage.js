/**
 * Page Object for the FirstCry Homepage search bar and autosuggestions.
 * Contains locators ONLY.
 */
class HomePage {
  /**
   * @param {import('playwright').Page} page
   */
  constructor(page) {
    this.page = page;

    // getByRole locator
    this.searchBoxByRole = page.getByRole('search', { name: 'Search' });

    // CSS ID locators
    this.searchInput = page.locator('#search_box');
    this.suggestionsContainer = page.locator('#searchlist');
    this.noSuggestionsContainer = page.locator('#searchnoresult');
    this.searchErrorAlert = page.locator('#search-error');

    // CSS class locator
    this.searchIconButton = page.locator('.search-button');
    this.activeSuggestionItem = page.locator('#searchlist li.act');

    // CSS attribute locator
    this.searchInputByAttr = page.locator('input[type="search"][aria-label="Search"]');

    // XPath locator
    this.suggestionItems = page.locator('xpath=//div[@id="searchlist"]//li[contains(@class,"autoseg")]');
    this.pageHeading = page.locator('h1');
  }
}

module.exports = HomePage;
