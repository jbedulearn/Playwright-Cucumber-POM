const fs = require('fs');
const path = require('path');

const VALID_BROWSER_MAP = {
  chrome: 'Chrome',
  firefox: 'Firefox',
  edge: 'Edge',
  msedge: 'Edge'
};

let runState = null;

/**
 * Pads a number to 2 digits.
 * @param {number} num
 * @returns {string}
 */
function pad2(num) {
  return String(num).padStart(2, '0');
}

/**
 * Normalizes a browser key into display name (Chrome, Firefox, Edge).
 * @param {string} [browserName]
 * @returns {string}
 */
function detectBrowserName(browserName) {
  const raw = (browserName || process.env.BROWSER || 'chrome').toLowerCase().trim();
  return VALID_BROWSER_MAP[raw] || 'Chrome';
}

/**
 * Formats a Date into DD-MM-YY and HH.MM.SS using Windows-safe ASCII separators.
 * @param {Date} [date]
 * @returns {{ dateStr: string, timeStr: string }}
 */
function formatDateTime(date = new Date()) {
  const day = pad2(date.getDate());
  const month = pad2(date.getMonth() + 1);
  const year = pad2(date.getFullYear() % 100);
  const hours = pad2(date.getHours());
  const minutes = pad2(date.getMinutes());
  const seconds = pad2(date.getSeconds());

  return {
    dateStr: `${day}-${month}-${year}`,
    timeStr: `${hours}.${minutes}.${seconds}`
  };
}

/**
 * Resolves a unique folder name so existing folders are never overwritten.
 * @param {string} screenshotsDateDir
 * @param {string} recordingsDateDir
 * @param {string} baseFolderName
 * @returns {string}
 */
function resolveUniqueRunFolderName(screenshotsDateDir, recordingsDateDir, baseFolderName) {
  let candidate = baseFolderName;
  let suffix = 1;

  while (
    fs.existsSync(path.join(screenshotsDateDir, candidate)) ||
    fs.existsSync(path.join(recordingsDateDir, candidate))
  ) {
    candidate = `${baseFolderName}-${suffix}`;
    suffix += 1;
  }

  return candidate;
}

/**
 * Initializes the date + browser timestamp folder hierarchy for screenshots and recordings.
 * @param {string} [browserName]
 * @param {string} [rootDir]
 * @returns {object}
 */
function initRunFolders(browserName, rootDir = process.cwd()) {
  const displayBrowser = detectBrowserName(browserName);
  const { dateStr, timeStr } = formatDateTime(new Date());

  const screenshotsDateDir = path.join(rootDir, 'screenshots', dateStr);
  const recordingsDateDir = path.join(rootDir, 'recordings', dateStr);

  const baseFolderName = `${displayBrowser}-${timeStr}`;
  const runFolderName = resolveUniqueRunFolderName(
    screenshotsDateDir,
    recordingsDateDir,
    baseFolderName
  );

  const screenshotsRoot = path.join(screenshotsDateDir, runFolderName);
  const recordingsRoot = path.join(recordingsDateDir, runFolderName);

  const folders = {
    browserName: displayBrowser,
    dateStr,
    timeStr,
    screenshots: {
      root: screenshotsRoot,
      positive: path.join(screenshotsRoot, 'Positive'),
      negative: path.join(screenshotsRoot, 'Negative')
    },
    recordings: {
      root: recordingsRoot,
      positive: path.join(recordingsRoot, 'Positive'),
      negative: path.join(recordingsRoot, 'Negative'),
      temp: path.join(recordingsRoot, '.tmp')
    }
  };

  [
    folders.screenshots.positive,
    folders.screenshots.negative,
    folders.recordings.positive,
    folders.recordings.negative,
    folders.recordings.temp
  ].forEach((dirPath) => {
    fs.mkdirSync(dirPath, { recursive: true });
  });

  runState = folders;
  return folders;
}

/**
 * Returns the initialized run folder metadata, initializing lazily if needed.
 * @returns {object}
 */
function getRunFolders() {
  if (!runState) {
    return initRunFolders();
  }
  return runState;
}

/**
 * Determines category subfolder ('positive', 'negative', or 'root') from Cucumber scenario tags.
 * @param {Array<string|{name: string}>} tags
 * @returns {'positive'|'negative'|'root'}
 */
function resolvePolarity(tags = []) {
  const tagNames = tags.map((t) => (typeof t === 'string' ? t : t.name).toLowerCase());
  if (tagNames.includes('@negative')) {
    return 'negative';
  }
  if (tagNames.includes('@positive')) {
    return 'positive';
  }
  return 'root';
}

/**
 * Sanitizes scenario name into a Windows-compatible filename fragment.
 * @param {string} scenarioName
 * @returns {string}
 */
function sanitizeScenarioName(scenarioName) {
  return String(scenarioName || 'Scenario')
    .replace(/[<>:"/\\|?*\x00-\x1f]/g, '')
    .trim()
    .replace(/\s+/g, '_')
    .replace(/_+/g, '_')
    .slice(0, 80);
}

/**
 * Builds artifact file paths for a scenario screenshot and video recording.
 * Format: <01_Scenario_Name_STATUS>.png / .webm
 * @param {number} scenarioIndex
 * @param {string} scenarioName
 * @param {string} status
 * @param {Array<string|{name: string}>} tags
 * @returns {{ screenshotPath: string, recordingPath: string, tempRecordingDir: string }}
 */
function getScenarioArtifactPaths(scenarioIndex, scenarioName, status, tags = []) {
  const folders = getRunFolders();
  const polarity = resolvePolarity(tags);
  const prefix = pad2(scenarioIndex);
  const safeName = sanitizeScenarioName(scenarioName);
  const safeStatus = String(status || 'UNKNOWN').toUpperCase();
  const baseFilename = `${prefix}_${safeName}_${safeStatus}`;

  return {
    screenshotPath: path.join(folders.screenshots[polarity], `${baseFilename}.png`),
    recordingPath: path.join(folders.recordings[polarity], `${baseFilename}.webm`),
    tempRecordingDir: folders.recordings.temp
  };
}

/**
 * Cleans up temporary recording directory after run completion if empty.
 */
function cleanupTempRecordingDir() {
  if (!runState) return;
  const tempDir = runState.recordings.temp;
  if (fs.existsSync(tempDir)) {
    fs.rmSync(tempDir, { recursive: true, force: true });
  }
}

module.exports = {
  detectBrowserName,
  formatDateTime,
  initRunFolders,
  getRunFolders,
  resolvePolarity,
  sanitizeScenarioName,
  getScenarioArtifactPaths,
  cleanupTempRecordingDir
};
