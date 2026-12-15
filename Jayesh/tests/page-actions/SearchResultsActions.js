const BasePage = require('../base-library/BasePage');
const SearchResultsPage = require('../page-objects/SearchResultsPage');

/**
 * Page Actions for FirstCry Search Results and Filter operations.
 */
class SearchResultsActions extends BasePage {
  /**
   * @param {import('playwright').Page} page
   */
  constructor(page) {
    super(page);
    this.resultsPage = new SearchResultsPage(page);
  }

  async waitForResultsReady(timeout = 25000) {
    try {
      await this.resultsPage.resultsHeading.first().waitFor({ state: 'visible', timeout });
    } catch {
      await this.page.waitForLoadState('domcontentloaded', { timeout: 10000 }).catch(() => {});
    }
    await this.page.waitForTimeout(1000);
  }

  async getResultsHeadingText() {
    if ((await this.resultsPage.resultsHeading.count()) === 0) {
      return '';
    }
    return this.getElementText(this.resultsPage.resultsHeading.first());
  }

  async getProductCardCount() {
    return this.resultsPage.productCards.count();
  }

  async getProductTitles(limit = 10) {
    const count = Math.min(await this.resultsPage.productCardTitles.count(), limit);
    const titles = [];
    for (let i = 0; i < count; i += 1) {
      const txt = await this.resultsPage.productCardTitles.nth(i).innerText();
      if (txt) titles.push(txt.trim());
    }
    return titles;
  }

  async getProductPrices(limit = 10) {
    const count = Math.min(await this.resultsPage.productCardPrices.count(), limit);
    const prices = [];
    for (let i = 0; i < count; i += 1) {
      const raw = await this.resultsPage.productCardPrices.nth(i).innerText();
      const num = parseFloat(String(raw).replace(/[^0-9.]/g, ''));
      if (!Number.isNaN(num)) {
        prices.push(num);
      }
    }
    return prices;
  }

  async getPageTitle() {
    return this.page.title();
  }

  getCurrentUrl() {
    return this.page.url();
  }

  async getBodyTextLength() {
    return this.page.evaluate(() => (document.body ? document.body.innerText.trim().length : 0));
  }

  async isPageResponsive() {
    return this.page.evaluate(() => document.readyState === 'interactive' || document.readyState === 'complete');
  }

  /**
   * Applies a brand filter by exact/partial brand name.
   * @param {string} brandName
   */
  async applyBrandFilter(brandName) {
    await this.resultsPage.brandFilterSection.waitFor({ state: 'visible', timeout: 35000 });
    const brandLink = this.resultsPage.brandFilterLinks
      .filter({ hasText: new RegExp(`^\\s*${brandName}\\b`, 'i') })
      .first();
    await brandLink.scrollIntoViewIfNeeded().catch(() => {});
    await this.clickElement(brandLink, { timeout: 25000 });
    await this.page.waitForTimeout(3000);
  }

  /**
   * Applies a price range filter (e.g. '2000 to 3000' or '500 to 1000').
   * @param {string} priceRangeText
   */
  async applyPriceFilter(priceRangeText) {
    await this.resultsPage.priceFilterLinks.first().waitFor({ state: 'visible', timeout: 35000 });
    const priceLink = this.resultsPage.priceFilterLinks
      .filter({ hasText: new RegExp(priceRangeText, 'i') })
      .first();
    await priceLink.scrollIntoViewIfNeeded().catch(() => {});
    await this.clickElement(priceLink, { timeout: 25000, force: true });
    await this.page.waitForTimeout(3000);
  }

  /**
   * Applies a category/subcategory filter and returns its displayed label + count.
   * @param {string} categoryName
   * @returns {Promise<{ label: string, expectedCount: number | null }>}
   */
  async applyCategoryFilter(categoryName) {
    await this.resultsPage.categoryFilterLinks.first().waitFor({ state: 'visible', timeout: 35000 });
    const categoryLink = this.resultsPage.categoryFilterLinks
      .filter({ hasText: new RegExp(categoryName, 'i') })
      .first();
    const rawLabel = (await categoryLink.innerText()).replace(/\s+/g, ' ').trim();
    const countMatch = rawLabel.match(/\((\d+)\)/);
    const expectedCount = countMatch ? Number(countMatch[1]) : null;
    await this.clickElement(categoryLink, { timeout: 25000 });
    await this.page.waitForTimeout(3000);
    return { label: rawLabel, expectedCount };
  }

  /**
   * Types a brand query into the brand filter search box.
   * @param {string} brandQuery
   */
  async searchInBrandFilter(brandQuery) {
    await this.fillInput(this.resultsPage.brandFilterSearchInput, brandQuery);
    await this.page.waitForTimeout(800);
  }

  async getBrandSearchErrorText() {
    const visible = await this.isElementVisible(this.resultsPage.brandSearchErrorMessage, 5000);
    if (!visible) return '';
    return this.getElementText(this.resultsPage.brandSearchErrorMessage);
  }

  async isBrandClearVisible() {
    return this.isElementVisible(this.resultsPage.clearBrandFilterLink.first(), 5000);
  }

  async removeBrandFilter() {
    await this.clickElement(this.resultsPage.clearBrandFilterLink.first());
    await this.page.waitForTimeout(3000);
  }

  async clearAllFilters() {
    if (await this.isElementVisible(this.resultsPage.clearAllFiltersLink.first(), 5000)) {
      await this.clickElement(this.resultsPage.clearAllFiltersLink.first());
    } else {
      await this.clickElement(this.resultsPage.clearAllByAttr.first());
    }
    await this.page.waitForTimeout(3000);
  }

  async getSelectedFilterCount() {
    return this.resultsPage.selectedFilterIcons.count();
  }

  async getSelectedBrandFilterCount() {
    return this.resultsPage.selectedBrandFilterIcons.count();
  }

  async getSelectedPriceFilterCount() {
    return this.resultsPage.selectedPriceFilterIcons.count();
  }

  async getTotalCountValue() {
    if ((await this.resultsPage.totalCountInput.count()) === 0) return null;
    const raw = await this.resultsPage.totalCountInput.inputValue();
    const num = Number(raw);
    return Number.isNaN(num) ? null : num;
  }

  async refreshResultsPage() {
    await this.page.reload({ waitUntil: 'domcontentloaded', timeout: 55000 });
    await this.waitForResultsReady(20000);
    await this.page.waitForTimeout(1500);
  }
}

module.exports = SearchResultsActions;
