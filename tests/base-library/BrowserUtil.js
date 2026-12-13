const { chromium, firefox, webkit } = require('playwright');

/**
 * Browser Utility for Cross-Browser Testing (Chrome, Firefox, Edge, plus Chromium/WebKit).
 * Reads BROWSER, HEADLESS, and SLOW_MO environment variables.
 */
const BROWSER_CONFIG = {
  chrome: { type: chromium, options: { channel: 'chrome' } },
  chromium: { type: chromium, options: {} },
  firefox: { type: firefox, options: {} },
  edge: { type: chromium, options: { channel: 'msedge' } },
  msedge: { type: chromium, options: { channel: 'msedge' } },
  webkit: { type: webkit, options: {} }
};

/**
 * Launches the requested Playwright browser and returns browser, context, and page.
 * @param {string} [browserName] - 'chrome', 'firefox', 'edge' (or 'chromium', 'webkit')
 * @param {{ videoDir?: string }} [options]
 * @returns {Promise<{ browser: import('playwright').Browser, context: import('playwright').BrowserContext, page: import('playwright').Page }>}
 */
async function launchBrowser(browserName = process.env.BROWSER || 'chrome', options = {}) {
  const normalizedName = browserName.toLowerCase().trim();
  const config = BROWSER_CONFIG[normalizedName];

  if (!config) {
    throw new Error(
      `Unsupported browser "${browserName}". Choose one of: chrome, firefox, edge`
    );
  }

  // Set HEADLESS=false to see the browser window during execution
  const isHeadless = process.env.HEADLESS !== 'false';
  // Slow down actions in headed mode (or via SLOW_MO env var) so steps are easy to follow visually
  const slowMo = Number(process.env.SLOW_MO ?? (isHeadless ? 0 : 400));

  const browser = await config.type.launch({
    ...config.options,
    headless: isHeadless,
    slowMo
  });

  const contextOptions = {
    viewport: { width: 1280, height: 800 },
    ignoreHTTPSErrors: true
  };

  if (options.videoDir) {
    contextOptions.recordVideo = {
      dir: options.videoDir,
      size: { width: 1280, height: 800 }
    };
  }

  const context = await browser.newContext(contextOptions);

  const page = await context.newPage();
  page.setDefaultTimeout(30000);

  return { browser, context, page };
}

/**
 * Safely closes page, browser context, and browser instance.
 * @param {import('playwright').Browser} browser
 * @param {import('playwright').BrowserContext} context
 * @param {import('playwright').Page} page
 */
async function closeBrowser(browser, context, page) {
  if (context) {
    await context.close().catch(() => {});
  } else if (page) {
    await page.close().catch(() => {});
  }
  if (browser) {
    await browser.close().catch(() => {});
  }
}

module.exports = {
  launchBrowser,
  closeBrowser
};
