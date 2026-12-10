const { chromium, firefox, webkit } = require('playwright');

/**
 * Browser Utility for Cross-Browser Testing (Chromium, Firefox, WebKit).
 * Reads BROWSER, HEADLESS, and SLOW_MO environment variables.
 */
const SUPPORTED_BROWSERS = {
  chromium,
  firefox,
  webkit
};

/**
 * Launches the requested Playwright browser and returns browser, context, and page.
 * @param {string} [browserName] - 'chromium', 'firefox', or 'webkit'
 * @returns {Promise<{ browser: import('playwright').Browser, context: import('playwright').BrowserContext, page: import('playwright').Page }>}
 */
async function launchBrowser(browserName = process.env.BROWSER || 'chromium') {
  const normalizedName = browserName.toLowerCase().trim();
  const browserType = SUPPORTED_BROWSERS[normalizedName];

  if (!browserType) {
    throw new Error(
      `Unsupported browser "${browserName}". Choose one of: ${Object.keys(SUPPORTED_BROWSERS).join(', ')}`
    );
  }

  // Set HEADLESS=false to see the browser window during execution
  const isHeadless = process.env.HEADLESS !== 'false';
  // Slow down actions in headed mode (or via SLOW_MO env var) so steps are easy to follow visually
  const slowMo = Number(process.env.SLOW_MO ?? (isHeadless ? 0 : 400));

  const browser = await browserType.launch({
    headless: isHeadless,
    slowMo
  });

  const context = await browser.newContext({
    viewport: { width: 1280, height: 800 },
    ignoreHTTPSErrors: true
  });

  const page = await context.newPage();
  page.setDefaultTimeout(15000);

  return { browser, context, page };
}

/**
 * Safely closes page, browser context, and browser instance.
 * @param {import('playwright').Browser} browser
 * @param {import('playwright').BrowserContext} context
 * @param {import('playwright').Page} page
 */
async function closeBrowser(browser, context, page) {
  if (page) await page.close();
  if (context) await context.close();
  if (browser) await browser.close();
}

module.exports = {
  launchBrowser,
  closeBrowser
};
