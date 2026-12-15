/**
 * Shared Playwright page interaction wrappers with transient retry support.
 */
class BasePage {
  /**
   * @param {import('playwright').Page} page
   */
  constructor(page) {
    this.page = page;
  }

  /**
   * Navigates to a URL with transient retry on temporary network/navigation failures.
   * @param {string} url
   * @param {{ waitUntil?: 'load'|'domcontentloaded'|'networkidle'|'commit', timeout?: number, retries?: number }} [options]
   */
  async navigateTo(url, options = {}) {
    const {
      waitUntil = 'domcontentloaded',
      timeout = 35000,
      retries = 2
    } = options;

    let lastError;
    for (let attempt = 0; attempt <= retries; attempt += 1) {
      try {
        await this.page.goto(url, { waitUntil, timeout });
        return;
      } catch (err) {
        lastError = err;
        if (attempt < retries) {
          await this.page.waitForTimeout(1000);
        }
      }
    }
    throw lastError;
  }

  /**
   * Waits for an element to be visible and clicks it.
   * @param {import('playwright').Locator} locator
   * @param {{ timeout?: number, force?: boolean }} [options]
   */
  async clickElement(locator, options = {}) {
    const { timeout = 15000, force = false } = options;
    await locator.waitFor({ state: 'visible', timeout });
    await locator.click({ timeout, force });
  }

  /**
   * Waits for an input element, optionally clicks/clears it, and fills the given value.
   * @param {import('playwright').Locator} locator
   * @param {string} value
   * @param {{ timeout?: number, clear?: boolean }} [options]
   */
  async fillInput(locator, value, options = {}) {
    const { timeout = 15000, clear = true } = options;
    await locator.waitFor({ state: 'visible', timeout });
    await locator.click({ timeout });
    if (clear) {
      await locator.fill('', { timeout });
    }
    await locator.fill(String(value), { timeout });
  }

  /**
   * Checks whether a locator is visible within the specified timeout.
   * @param {import('playwright').Locator} locator
   * @param {number} [timeout]
   * @returns {Promise<boolean>}
   */
  async isElementVisible(locator, timeout = 8000) {
    try {
      await locator.waitFor({ state: 'visible', timeout });
      return await locator.isVisible();
    } catch {
      return false;
    }
  }

  /**
   * Returns trimmed text content of an element.
   * @param {import('playwright').Locator} locator
   * @param {{ timeout?: number }} [options]
   * @returns {Promise<string>}
   */
  async getElementText(locator, options = {}) {
    const { timeout = 15000 } = options;
    await locator.waitFor({ state: 'attached', timeout });
    const text = await locator.innerText({ timeout });
    return text ? text.trim() : '';
  }
}

module.exports = BasePage;
