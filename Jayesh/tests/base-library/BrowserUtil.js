const { chromium, firefox } = require('playwright');

/**
 * Browser lifecycle helper supporting Chrome, Firefox, and Edge with HEADLESS, SLOW_MO, and recordVideo.
 */
class BrowserUtil {
  /**
   * Launches a Playwright browser instance.
   * @param {{ browserName?: string, headless?: boolean, slowMo?: number }} [options]
   * @returns {Promise<import('playwright').Browser>}
   */
  static async launchBrowser(options = {}) {
    const browserName = (options.browserName || process.env.BROWSER || 'chrome').toLowerCase().trim();
    const headless =
      options.headless !== undefined
        ? options.headless
        : process.env.HEADLESS !== 'false';
    const slowMo =
      options.slowMo !== undefined
        ? options.slowMo
        : Number(process.env.SLOW_MO || 0);

    const launchOptions = { headless, slowMo };

    if (browserName === 'firefox') {
      return firefox.launch(launchOptions);
    }

    if (browserName === 'edge' || browserName === 'msedge') {
      return chromium.launch({ ...launchOptions, channel: 'msedge' });
    }

    return chromium.launch({ ...launchOptions, channel: 'chrome' });
  }

  /**
   * Creates an isolated browser context with optional video recording and viewport settings.
   * @param {import('playwright').Browser} browser
   * @param {{ viewport?: { width: number, height: number }, recordVideoDir?: string, videoSize?: { width: number, height: number } }} [options]
   * @returns {Promise<import('playwright').BrowserContext>}
   */
  static async createContext(browser, options = {}) {
    const {
      viewport = { width: 1366, height: 768 },
      recordVideoDir,
      videoSize = { width: 1366, height: 768 }
    } = options;

    const contextOptions = {
      viewport,
      userAgent:
        'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36'
    };

    if (recordVideoDir) {
      contextOptions.recordVideo = {
        dir: recordVideoDir,
        size: videoSize
      };
    }

    return browser.newContext(contextOptions);
  }
}

module.exports = BrowserUtil;
