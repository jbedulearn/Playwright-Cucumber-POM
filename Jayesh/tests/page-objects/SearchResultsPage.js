/**
 * Page Object for FirstCry Search Results and Filter sidebar.
 * Contains locators ONLY.
 */
class SearchResultsPage {
  /**
   * @param {import('playwright').Page} page
   */
  constructor(page) {
    this.page = page;

    // getByPlaceholder locator
    this.brandFilterSearchInput = page.locator('#fltbrnd').getByPlaceholder('Search By Brand');

    // getByText locator
    this.clearAllFiltersLink = page.getByText('Clear All', { exact: true });

    // CSS ID locators
    this.brandFilterSection = page.locator('#fltbrnd');
    this.priceFilterSection = page.locator('#fltmrp');
    this.totalCountInput = page.locator('#TotalCount');

    // CSS class locators
    this.resultsHeading = page.locator('h1.topl, h1');
    this.productCards = page.locator('.list_block');
    this.productCardTitles = page.locator('.list_block .li_txt1 a');
    this.productCardPrices = page.locator('.list_block .r1');
    this.categoryFilterLinks = page.locator('.scatflt li a');
    this.brandFilterLinks = page.locator('.brandflt li a');
    this.priceFilterLinks = page.locator('.mprflt li a');
    this.selectedFilterIcons = page.locator('.sprt_sel');
    this.selectedBrandFilterIcons = page.locator('#fltbrnd .sprt_sel');
    this.selectedPriceFilterIcons = page.locator('#fltmrp .sprt_sel');

    // CSS attribute locators
    this.clearBrandFilterLink = page.locator('a[onclick*="brandflt"]');
    this.clearAllByAttr = page.locator('a[onclick*="clearall"]');

    // XPath locator
    this.brandSearchErrorMessage = page.locator('xpath=//div[@id="fltbrnd"]//span[contains(@class,"srch-error")]');
  }
}

module.exports = SearchResultsPage;
