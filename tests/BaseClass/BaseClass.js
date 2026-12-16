/**
 * BaseClass.js
 * Common reusable Playwright helper methods used across Page Action classes.
 */
class BaseClass {
  constructor(page) {
    this.page = page;
  }

  // Open a URL and wait for page to load (handles slow third-party scripts, DNS glitches, and 403 retry)
  async openUrl(url) {
    for (let attempt = 1; attempt <= 2; attempt++) {
      try {
        const response = await this.page.goto(url, { waitUntil: 'domcontentloaded', timeout: 45000 });
        if (response && response.status() === 403) {
          if (attempt === 1) {
            await this.page.waitForTimeout(4000);
            continue;
          }
          throw new Error(
            `CloudFront returned 403 Blocked for ${url}. Wait 2-3 minutes (or switch Wi-Fi/hotspot) and run again.`
          );
        }
        return;
      } catch (error) {
        const msg = String(error.message);
        if (attempt === 1 && (msg.includes('ERR_NAME_NOT_RESOLVED') || msg.includes('Timeout'))) {
          // If page already navigated despite slow script timeout, continue cleanly
          if (msg.includes('Timeout') && this.page.url().includes('edureka.co')) {
            return;
          }
          await this.page.waitForTimeout(2000);
          continue;
        }
        throw error;
      }
    }
  }

  // Small human-readable pause so actions on screen are clearly visible
  async pauseForVisibility(ms = 600) {
    await this.page.waitForTimeout(ms);
  }

  // Scroll element cleanly to the center of viewport so sticky headers never cover it
  async scrollToCenter(locator) {
    await locator.evaluate((el) => el.scrollIntoView({ behavior: 'smooth', block: 'center' }));
    await this.pauseForVisibility(500);
  }

  // Wait for an element to be visible and click it (noWaitAfter prevents hanging on slow third-party scripts during navigation)
  async clickElement(locator, timeout = 20000) {
    await locator.waitFor({ state: 'visible', timeout });
    await this.scrollToCenter(locator);
    await locator.click({ noWaitAfter: true });
    await this.pauseForVisibility(400);
  }

  // Wait for an input to be visible, clear it, and type text
  async fillText(locator, text, timeout = 15000) {
    await locator.waitFor({ state: 'visible', timeout });
    await locator.scrollIntoViewIfNeeded();
    await locator.fill(text);
    await this.pauseForVisibility(400);
  }

  // Read trimmed text of an element
  async getText(locator, timeout = 10000) {
    await locator.waitFor({ state: 'visible', timeout });
    return (await locator.innerText()).trim();
  }

  // Check if an element is currently visible
  async isVisible(locator, timeout = 5000) {
    try {
      await locator.waitFor({ state: 'visible', timeout });
      return true;
    } catch {
      return false;
    }
  }
}

module.exports = BaseClass;
