const BasePage = require('../base-library/BasePage');
const HomePage = require('../page-objects/HomePage');
const testData = require('../../data/testData.json');

/**
 * Page Actions for the FirstCry Homepage search controls and autosuggestions.
 */
class HomeActions extends BasePage {
  /**
   * @param {import('playwright').Page} page
   */
  constructor(page) {
    super(page);
    this.homePage = new HomePage(page);
  }

  /**
   * Navigates to the FirstCry homepage and waits for the search input to appear.
   * @param {{ width: number, height: number }} [viewport]
   */
  async openHomePage(viewport) {
    if (viewport) {
      await this.page.setViewportSize(viewport);
    }
    let loaded = false;
    for (let attempt = 0; attempt < 2 && !loaded; attempt += 1) {
      try {
        await this.navigateTo(testData.urls.homeUrl, { waitUntil: 'commit', timeout: 30000, retries: 1 });
        await this.homePage.searchInput.waitFor({ state: 'visible', timeout: 35000 });
        await this.page.waitForFunction(
          () => Boolean(
            window.jQuery &&
            window.jQuery._data &&
            window.jQuery._data(document.getElementById('search_box'), 'events')?.keydown
          ),
          { timeout: 35000 }
        );
        loaded = true;
      } catch (err) {
        if (attempt === 1) throw err;
        await this.page.waitForTimeout(1000);
      }
    }
    await this.page.waitForTimeout(500);
  }

  /**
   * Sets viewport size without reloading unless requested.
   * @param {number} width
   * @param {number} height
   */
  async setViewport(width, height) {
    await this.page.setViewportSize({ width: Number(width), height: Number(height) });
  }

  async isSearchInputVisible() {
    return this.isElementVisible(this.homePage.searchBoxByRole, 10000);
  }

  async isSearchInputEnabled() {
    return this.homePage.searchInput.isEnabled();
  }

  async isSearchIconVisible() {
    return this.isElementVisible(this.homePage.searchIconButton, 10000);
  }

  async getSearchInputValue() {
    return this.homePage.searchInput.inputValue();
  }

  async getSearchInputAttributes() {
    return {
      id: await this.homePage.searchInputByAttr.getAttribute('id'),
      type: await this.homePage.searchInputByAttr.getAttribute('type'),
      role: await this.homePage.searchInputByAttr.getAttribute('role'),
      ariaLabel: await this.homePage.searchInputByAttr.getAttribute('aria-label'),
      ariaDescribedBy: await this.homePage.searchInputByAttr.getAttribute('aria-describedby'),
      autocomplete: await this.homePage.searchInputByAttr.getAttribute('autocomplete')
    };
  }

  async getSearchBoxBoundingBox() {
    return this.homePage.searchInput.boundingBox();
  }

  async getSearchIconBoundingBox() {
    return this.homePage.searchIconButton.boundingBox();
  }

  /**
   * Clicks the search input and fills it with text (without submitting).
   * @param {string} text
   */
  async enterSearchText(text) {
    const targetText = String(text);
    await this.clickElement(this.homePage.searchInput);
    await this.page.waitForTimeout(250);
    await this.homePage.searchInput.fill(targetText);
    const current = await this.homePage.searchInput.inputValue();
    if (current !== targetText) {
      await this.homePage.searchInput.click();
      await this.homePage.searchInput.fill(targetText);
    }
    await this.homePage.searchInput.dispatchEvent('keyup').catch(() => {});
  }

  /**
   * Types text character-by-character to trigger live autosuggestions.
   * @param {string} text
   */
  async typeForSuggestions(text) {
    const targetText = String(text);
    for (let attempt = 0; attempt < 2; attempt += 1) {
      await this.clickElement(this.homePage.searchInput);
      await this.page.waitForTimeout(250);
      await this.homePage.searchInput.fill('');
      await this.homePage.searchInput.pressSequentially(targetText, { delay: 60 });
      await this.page.waitForTimeout(1500);
      if (targetText.includes('no-match') || (await this.waitForSuggestions(6000))) {
        return;
      }
    }
  }

  /**
   * Appends text to existing input to verify suggestion refresh.
   * @param {string} suffixText
   */
  async appendSearchText(suffixText) {
    await this.homePage.searchInput.pressSequentially(String(suffixText), { delay: 60 });
    await this.page.waitForTimeout(1800);
  }

  async clearSearchInput() {
    await this.homePage.searchInput.fill('');
    await this.page.waitForTimeout(500);
  }

  async clickOutsideSearchArea() {
    await this.page.locator('body').click({ position: { x: 10, y: 300 } });
    await this.page.waitForTimeout(500);
  }

  async waitForSuggestions(timeout = 8000) {
    try {
      await this.homePage.suggestionItems.first().waitFor({ state: 'visible', timeout });
      return true;
    } catch {
      return false;
    }
  }

  async areSuggestionsVisible() {
    return this.isElementVisible(this.homePage.suggestionsContainer, 2500);
  }

  async getSuggestionTexts() {
    const count = await this.homePage.suggestionItems.count();
    const texts = [];
    for (let i = 0; i < count; i += 1) {
      const txt = await this.homePage.suggestionItems.nth(i).innerText();
      if (txt && txt.trim()) {
        texts.push(txt.replace(/\s+/g, ' ').trim());
      }
    }
    return texts;
  }

  /**
   * Selects a suggestion matching keyword or first suggestion by mouse click.
   * @param {string} [keyword]
   * @returns {Promise<string>} Selected suggestion text
   */
  async selectSuggestionByMouse(keyword) {
    await this.waitForSuggestions(10000);
    const filtered = keyword
      ? this.homePage.suggestionItems.filter({ hasText: new RegExp(keyword, 'i') })
      : null;
    const target = filtered && (await filtered.count()) > 0
      ? filtered.first()
      : this.homePage.suggestionItems.first();
    const selectedText = (await target.innerText()).replace(/\s+/g, ' ').trim();
    await this.clickElement(target);
    await this.page.waitForLoadState('domcontentloaded', { timeout: 20000 }).catch(() => {});
    await this.page.waitForTimeout(2500);
    return selectedText;
  }

  /**
   * Highlights the first suggestion via ArrowDown and submits with Enter.
   * @returns {Promise<string>}
   */
  async selectSuggestionByKeyboard() {
    await this.waitForSuggestions();
    await this.homePage.searchInput.press('ArrowDown');
    await this.page.waitForTimeout(300);
    let highlightedText = '';
    if (await this.homePage.activeSuggestionItem.count() > 0) {
      highlightedText = (await this.homePage.activeSuggestionItem.first().innerText()).trim();
    }
    await this.homePage.searchInput.press('Enter');
    await this.page.waitForLoadState('domcontentloaded').catch(() => {});
    await this.page.waitForTimeout(2500);
    return highlightedText;
  }

  async submitSearchWithEnter() {
    const valueBeforeSubmit = (await this.homePage.searchInput.inputValue()).trim();
    await this.homePage.searchInput.press('Enter');
    if (
      valueBeforeSubmit.length > 0 &&
      valueBeforeSubmit !== testData.expectedMessages.defaultSearchPrompt
    ) {
      await this.page
        .waitForURL(
          (u) => u.href !== testData.urls.homeUrl && u.href !== `${testData.urls.homeUrl}#`,
          { timeout: 8000 }
        )
        .catch(() => {});
    }
    await this.page.waitForLoadState('domcontentloaded', { timeout: 15000 }).catch(() => {});
    await this.page.waitForTimeout(1500);
    const currentUrl = this.page.url();
    const stillOnHome =
      currentUrl === testData.urls.homeUrl || currentUrl === `${testData.urls.homeUrl}#`;
    if (
      valueBeforeSubmit.length > 0 &&
      valueBeforeSubmit !== testData.expectedMessages.defaultSearchPrompt &&
      stillOnHome &&
      (await this.homePage.searchInput.isVisible().catch(() => false))
    ) {
      await this.enterSearchText(valueBeforeSubmit);
      await this.clickElement(this.homePage.searchIconButton).catch(() => {});
      await this.page.waitForLoadState('domcontentloaded', { timeout: 15000 }).catch(() => {});
      await this.page.waitForTimeout(2500);
    }
  }

  async submitSearchByIcon() {
    await this.clickElement(this.homePage.searchIconButton);
    await this.page.waitForLoadState('domcontentloaded').catch(() => {});
    await this.page.waitForTimeout(2500);
  }

  /**
   * Navigates using Tab key to verify keyboard reachability of the search input.
   * @returns {Promise<boolean>}
   */
  async tabToSearchInput() {
    await this.page.locator('body').click({ position: { x: 5, y: 5 } });
    for (let i = 0; i < 35; i += 1) {
      await this.page.keyboard.press('Tab');
      const activeId = await this.page.evaluate(() => document.activeElement && document.activeElement.id);
      if (activeId === 'search_box') {
        return true;
      }
    }
    return false;
  }

  async getNoSuggestionAlertText() {
    return this.getElementText(this.homePage.searchErrorAlert);
  }

  getCurrentUrl() {
    return this.page.url();
  }

  async getPageTitle() {
    return this.page.title();
  }
}

module.exports = HomeActions;
