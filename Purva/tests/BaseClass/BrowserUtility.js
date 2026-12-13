const fs = require('fs');
const path = require('path');
const { chromium, webkit } = require('playwright');

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

/**
 * BrowserUtility.js
 * Cross-browser launcher and shared recording folder utilities.
 */
class BrowserUtility {
  /**
   * Formats a Date as "DD MMM YYYY" (e.g., "12 Dec 2026").
   */
  static getDateFolderName(date = new Date()) {
    const day = String(date.getDate()).padStart(2, '0');
    const month = MONTHS[date.getMonth()];
    const year = date.getFullYear();
    return `${day} ${month} ${year}`;
  }

  /**
   * Ensures <baseDir>/<DD MMM YYYY>/<positive|negative>[/<subFolder>] exists and returns its path.
   */
  static ensureDatedDir(baseDir, category = 'positive', subFolder = '', date = new Date()) {
    const safeCategory = category === 'negative' ? 'negative' : 'positive';
    const parts = [baseDir, BrowserUtility.getDateFolderName(date), safeCategory];
    if (subFolder) parts.push(subFolder);
    const targetDir = path.join(...parts);
    fs.mkdirSync(targetDir, { recursive: true });
    return targetDir;
  }

  /**
   * Ensures recordings/<DD MMM YYYY>/<positive|negative> exists and returns its path.
   */
  static ensureRecordingDir(recordingsRootDir, category = 'positive', date = new Date()) {
    return BrowserUtility.ensureDatedDir(recordingsRootDir, category, '', date);
  }

  /**
   * Launches the requested browser ('chrome', 'edge', or 'webkit').
   */
  static async launchBrowser(browserName = 'chrome', headless = false) {
    const name = String(browserName).toLowerCase().trim();

    if (name === 'edge' || name === 'msedge') {
      return await chromium.launch({
        channel: 'msedge',
        headless,
        slowMo: 300
      });
    }

    if (name === 'webkit') {
      return await webkit.launch({
        headless,
        slowMo: 300
      });
    }

    // Default: Google Chrome
    return await chromium.launch({
      channel: 'chrome',
      headless,
      slowMo: 300
    });
  }
}

module.exports = BrowserUtility;
