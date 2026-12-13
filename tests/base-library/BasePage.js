/**
 * BasePage provides shared Playwright wrapper helpers reused by all Page Action classes.
 */
class BasePage {
  /**
   * @param {import('playwright').Page} page
   */
  constructor(page) {
    this.page = page;
  }

  /**
   * Navigates to the given URL waiting for DOM content to be ready (with 1 retry on transient network/connection errors).
   * @param {string} url
   */
  async navigateTo(url) {
    try {
      await this.page.goto(url, { waitUntil: 'domcontentloaded', timeout: 45000 });
    } catch (err) {
      if (/Timeout|not bound in the connection/i.test(err.message)) {
        await this.page.waitForTimeout(300);
        await this.page.goto(url, { waitUntil: 'domcontentloaded', timeout: 45000 });
      } else {
        throw err;
      }
    }
  }

  /**
   * Waits for an element to become visible and clicks it.
   * @param {import('playwright').Locator} locator
   */
  async clickElement(locator) {
    await locator.scrollIntoViewIfNeeded();
    await locator.waitFor({ state: 'visible' });
    await locator.click();
  }

  /**
   * Waits for an input element to become visible and fills it.
   * @param {import('playwright').Locator} locator
   * @param {string} value
   */
  async fillInput(locator, value) {
    await locator.waitFor({ state: 'visible' });
    await locator.fill(value);
  }

  /**
   * Checks whether a locator is currently visible.
   * @param {import('playwright').Locator} locator
   * @returns {Promise<boolean>}
   */
  async isElementVisible(locator) {
    return locator.isVisible();
  }

  /**
   * Returns trimmed text content of a locator, or empty string if null.
   * @param {import('playwright').Locator} locator
   * @returns {Promise<string>}
   */
  async getElementText(locator) {
    const text = await locator.textContent();
    return (text || '').trim();
  }
}

module.exports = BasePage;
