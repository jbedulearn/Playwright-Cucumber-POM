const fs = require('fs');
const path = require('path');

// Windows-compatible ASCII separators for date (DD-MM-YY) and time (HH.MM.SS)
const DATE_SEPARATOR = '-';
const TIME_SEPARATOR = '.';

/**
 * Normalizes a browser identifier into a capitalized display name (e.g. 'chrome' -> 'Chrome').
 * @param {string} [browserName]
 * @returns {string}
 */
function formatBrowserName(browserName = 'chrome') {
  const cleaned = String(browserName).trim().toLowerCase();
  if (!cleaned) return 'Chrome';
  return cleaned.charAt(0).toUpperCase() + cleaned.slice(1);
}

/**
 * Formats a Date object as DD-MM-YY.
 * @param {Date} [date]
 * @returns {string}
 */
function formatDateFolder(date = new Date()) {
  const pad = (n) => String(n).padStart(2, '0');
  const day = pad(date.getDate());
  const month = pad(date.getMonth() + 1);
  const year = String(date.getFullYear()).slice(-2);
  return `${day}${DATE_SEPARATOR}${month}${DATE_SEPARATOR}${year}`;
}

/**
 * Formats a Date object as HH.MM.SS.
 * @param {Date} [date]
 * @returns {string}
 */
function formatTimePart(date = new Date()) {
  const pad = (n) => String(n).padStart(2, '0');
  return `${pad(date.getHours())}${TIME_SEPARATOR}${pad(date.getMinutes())}${TIME_SEPARATOR}${pad(date.getSeconds())}`;
}

/**
 * Builds and creates the folder hierarchy:
 * <baseDir>/<DD-MM-YY>/<BrowserName-HH.MM.SS>/{Positive,Negative}
 * Safe for parallel runs and never overwrites or deletes existing folders.
 *
 * @param {string} baseDir
 * @param {string} [browserName]
 * @param {Date} [now]
 * @returns {{
 *   dateFolderName: string,
 *   browserFolderName: string,
 *   dateDir: string,
 *   browserRootDir: string,
 *   positiveDir: string,
 *   negativeDir: string
 * }}
 */
function initializeScreenshotFolders(baseDir, browserName = process.env.BROWSER || 'chrome', now = new Date()) {
  const dateFolderName = formatDateFolder(now);
  const browserFolderName = `${formatBrowserName(browserName)}-${formatTimePart(now)}`;

  const dateDir = path.join(baseDir, dateFolderName);
  const browserRootDir = path.join(dateDir, browserFolderName);
  const positiveDir = path.join(browserRootDir, 'Positive');
  const negativeDir = path.join(browserRootDir, 'Negative');

  fs.mkdirSync(positiveDir, { recursive: true });
  fs.mkdirSync(negativeDir, { recursive: true });

  return {
    dateFolderName,
    browserFolderName,
    dateDir,
    browserRootDir,
    positiveDir,
    negativeDir
  };
}

/**
 * Determines the target screenshot directory for a Cucumber scenario based on @positive / @negative tags.
 * Falls back gracefully to the browser root folder if neither tag is present.
 *
 * @param {{ browserRootDir: string, positiveDir: string, negativeDir: string }} folders
 * @param {import('@cucumber/cucumber').ITestCaseHookParameter} [scenario]
 * @returns {string}
 */
function resolveScenarioScreenshotDir(folders, scenario) {
  const tags = (scenario?.pickle?.tags || []).map((t) => String(t.name).toLowerCase());

  let targetDir = folders.browserRootDir;
  if (tags.includes('@negative')) {
    targetDir = folders.negativeDir;
  } else if (tags.includes('@positive')) {
    targetDir = folders.positiveDir;
  }

  fs.mkdirSync(targetDir, { recursive: true });
  return targetDir;
}

/**
 * Builds a clean, collision-free screenshot filename for a scenario.
 * @param {number} index
 * @param {import('@cucumber/cucumber').ITestCaseHookParameter} [scenario]
 * @returns {string}
 */
function buildScreenshotFileName(index, scenario) {
  const prefix = String(index).padStart(2, '0');
  const status = scenario?.result?.status || 'UNKNOWN';
  const safeName = (scenario?.pickle?.name || 'scenario')
    .replace(/[^a-zA-Z0-9_-]+/g, '_')
    .replace(/^_+|_+$/g, '')
    .slice(0, 80);
  return `${prefix}_${safeName}_${status}.png`;
}

module.exports = {
  formatBrowserName,
  formatDateFolder,
  formatTimePart,
  initializeScreenshotFolders,
  resolveScenarioScreenshotDir,
  buildScreenshotFileName
};
