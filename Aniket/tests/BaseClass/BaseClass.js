const fs = require('fs');
const path = require('path');
const BrowserUtil = require('../../BDD/Utils/BrowserUtil');

const REPORTS_DIR = path.resolve(__dirname, '../../reports');
const SCREENSHOTS_DIR = path.join(REPORTS_DIR, 'screenshots');
const VIDEOS_DIR = path.join(REPORTS_DIR, 'videos');

function sanitizeFileName(name) {
  return String(name || 'scenario')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '')
    .slice(0, 80) || 'scenario';
}

function getTimestamp() {
  return new Date().toISOString().replace(/[:.]/g, '-');
}

class BaseClass {
  constructor() {
    this.browser = null;
    this.context = null;
    this.page = null;
    this.browserName = 'chromium';
    this.videoTempDir = null;
  }

  async launchBrowser(browserName = process.env.BROWSER || 'chromium') {
    this.browserName = BrowserUtil.normalizeBrowserName(browserName);
    const browserType = BrowserUtil.getBrowserType(this.browserName);
    const launchOptions = BrowserUtil.getLaunchOptions(this.browserName);

    const browserScreenshotDir = path.join(SCREENSHOTS_DIR, this.browserName);
    const browserVideoDir = path.join(VIDEOS_DIR, this.browserName);
    this.videoTempDir = path.join(VIDEOS_DIR, '.tmp');

    fs.mkdirSync(browserScreenshotDir, { recursive: true });
    fs.mkdirSync(browserVideoDir, { recursive: true });
    fs.mkdirSync(this.videoTempDir, { recursive: true });

    const contextOptions = BrowserUtil.getContextOptions(this.browserName, {
      videoDir: this.videoTempDir
    });

    this.browser = await browserType.launch(launchOptions);
    this.context = await this.browser.newContext(contextOptions);
    this.page = await this.context.newPage();
    return this.page;
  }

  async captureScreenshot(scenarioName, status = 'completed') {
    if (!this.page || this.page.isClosed()) {
      return null;
    }

    const dir = path.join(SCREENSHOTS_DIR, this.browserName);
    fs.mkdirSync(dir, { recursive: true });

    const fileName = `${sanitizeFileName(scenarioName)}_${String(status).toLowerCase()}_${getTimestamp()}.png`;
    const filePath = path.join(dir, fileName);
    const buffer = await this.page.screenshot({ path: filePath, fullPage: false });
    return { buffer, filePath };
  }

  async closeBrowser(scenarioName = 'scenario', status = 'completed') {
    let savedVideoPath = null;
    const video = this.page && !this.page.isClosed() ? this.page.video() : null;
    let rawVideoPath = null;

    if (video) {
      try {
        rawVideoPath = await video.path();
      } catch (_) {
        rawVideoPath = null;
      }
    }

    if (this.context) {
      await this.context.close();
      this.context = null;
    }

    if (rawVideoPath && fs.existsSync(rawVideoPath)) {
      const targetDir = path.join(VIDEOS_DIR, this.browserName);
      fs.mkdirSync(targetDir, { recursive: true });
      const targetName = `${sanitizeFileName(scenarioName)}_${String(status).toLowerCase()}_${getTimestamp()}.webm`;
      savedVideoPath = path.join(targetDir, targetName);
      fs.renameSync(rawVideoPath, savedVideoPath);
    }

    if (this.browser) {
      await this.browser.close();
      this.browser = null;
    }

    this.page = null;
    return savedVideoPath;
  }
}

module.exports = BaseClass;
