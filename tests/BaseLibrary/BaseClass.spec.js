class BaseClass {
  /**
   * @param {import('@playwright/test').Page} page
   */
  constructor(page) {
    this.page = page;
  }

  async navigateTo(url) {
    return await this.page.goto(url, { waitUntil: 'domcontentloaded', timeout: 30000 });
  }

  async waitForElementVisible(locator, timeout = 15000) {
    await locator.waitFor({ state: 'visible', timeout });
  }
}

module.exports = { BaseClass };