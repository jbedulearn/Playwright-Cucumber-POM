const { chromium, firefox, webkit } = require('playwright');
const path = require('path');

const BROWSER_TYPES = {
  chrome: chromium,
  chromium,
  firefox,
  webkit,
  safari: webkit,
  edge: chromium,
  msedge: chromium
};

class BrowserUtil {
  static getSupportedBrowsers() {
    return ['chromium', 'firefox', 'webkit'];
  }

  static normalizeBrowserName(browserName = process.env.BROWSER || 'chromium') {
    const name = String(browserName).trim().toLowerCase();
    if (!BROWSER_TYPES[name]) {
      throw new Error(
        `Unsupported browser "${browserName}". Use chrome, chromium, firefox, webkit, safari, or edge.`
      );
    }
    return name;
  }

  static getBrowserType(browserName) {
    const name = this.normalizeBrowserName(browserName);
    return BROWSER_TYPES[name];
  }

  static getLaunchOptions(browserName) {
    const name = this.normalizeBrowserName(browserName);
    const headless = process.env.HEADLESS === 'true';
    const launchOptions = { headless };

    if (name === 'edge' || name === 'msedge') {
      launchOptions.channel = 'msedge';
    }

    return launchOptions;
  }

  static getContextOptions(browserName, options = {}) {
    const name = this.normalizeBrowserName(browserName);
    const contextOptions = {
      viewport: { width: 1366, height: 768 }
    };

    if (name === 'chromium' || name === 'chrome' || name === 'edge' || name === 'msedge') {
      contextOptions.userAgent =
        'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36';
    }

    if (options.videoDir) {
      contextOptions.recordVideo = {
        dir: path.resolve(options.videoDir),
        size: { width: 1366, height: 768 }
      };
    }

    return contextOptions;
  }
}

module.exports = BrowserUtil;
