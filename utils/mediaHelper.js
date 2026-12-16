const fs = require('fs');
const path = require('path');

const SCREENSHOT_ROOT_DIR = path.resolve(process.cwd(), 'screenshots');
const VIDEO_ROOT_DIR = path.resolve(process.cwd(), 'VideoRecording_Screenshot');
const TEMP_VIDEO_DIR = path.join(VIDEO_ROOT_DIR, '.tmp_videos');
const SCENARIO_FOLDERS = ['S1', 'S2', 'S3', 'S4', 'S5', 'S6'];

/**
 * Ensures screenshots/S1..S5 and VideoRecording_Screenshot/S1..S5 subdirectories exist.
 */
function ensureMediaFolders() {
    fs.mkdirSync(SCREENSHOT_ROOT_DIR, { recursive: true });
    fs.mkdirSync(VIDEO_ROOT_DIR, { recursive: true });
    fs.mkdirSync(TEMP_VIDEO_DIR, { recursive: true });

    for (const folder of SCENARIO_FOLDERS) {
        fs.mkdirSync(path.join(SCREENSHOT_ROOT_DIR, folder), { recursive: true });
        fs.mkdirSync(path.join(VIDEO_ROOT_DIR, folder), { recursive: true });
    }
}

/**
 * Formats browser and timestamp as `(browserName - dd-mm-yy - hh-mm-ss)`.
 * Hyphens replace '/' and ':' because those characters are invalid in Windows filenames.
 * @param {string} browserName
 * @param {Date} [date]
 */
function formatBrowserTimestamp(browserName, date = new Date()) {
    const pad = num => String(num).padStart(2, '0');
    const dd = pad(date.getDate());
    const mm = pad(date.getMonth() + 1);
    const yy = pad(date.getFullYear() % 100);
    const hh = pad(date.getHours());
    const min = pad(date.getMinutes());
    const ss = pad(date.getSeconds());

    return `(${browserName} - ${dd}-${mm}-${yy} - ${hh}-${min}-${ss})`;
}

/**
 * Sanitizes a test case name for safe cross-platform file paths.
 * @param {string} rawName
 */
function sanitizeFileName(rawName) {
    return (rawName || 'test_case')
        .replace(/[<>:"/\\|?*]+/g, '_')
        .replace(/\s+/g, ' ')
        .trim()
        .slice(0, 90);
}

/**
 * Maps a feature URI or test file path to scenario folder S1..S5.
 * @param {string} sourcePath
 */
function resolveScenarioFolder(sourcePath = '') {
    if (/Ebook/i.test(sourcePath)) return 'S1';
    if (/VisibleAccessible/i.test(sourcePath)) return 'S2';
    if (/ResourcesCategory|Resources_Category/i.test(sourcePath)) return 'S3';
    if (/ResourcesCommunity|Resources_Community/i.test(sourcePath)) return 'S4';
    if (/Resources_S5|S5/i.test(sourcePath)) return 'S5';
    if (/Resources_S6|S6/i.test(sourcePath)) return 'S6';
    return 'Other';
}

/**
 * Builds output screenshot (.png in screenshots/<S1..S5>/) and video (.webm in VideoRecording_Screenshot/<S1..S5>/) paths.
 * Format: `test case name - ( browser name - dd-mm-yy - hh-mm-ss)`
 * @param {object} options
 * @param {string} options.scenarioFolder
 * @param {string} options.testCaseName
 * @param {string} options.browserName
 * @param {Date} [options.date]
 */
function buildMediaPaths({ scenarioFolder, testCaseName, browserName, date = new Date() }) {
    ensureMediaFolders();

    const screenshotDir = path.join(SCREENSHOT_ROOT_DIR, scenarioFolder);
    const videoDir = path.join(VIDEO_ROOT_DIR, scenarioFolder);
    fs.mkdirSync(screenshotDir, { recursive: true });
    fs.mkdirSync(videoDir, { recursive: true });

    const safeName = sanitizeFileName(testCaseName);
    const stamp = formatBrowserTimestamp(browserName, date);
    const baseFileName = `${safeName} - ${stamp}`;

    return {
        screenshotDir,
        videoDir,
        screenshotPath: path.join(screenshotDir, `${baseFileName}.png`),
        videoPath: path.join(videoDir, `${baseFileName}.webm`)
    };
}

/**
 * Moves a recorded file to its target path with copy+unlink fallback for Windows locks.
 * @param {string} sourcePath
 * @param {string} destPath
 */
async function moveFileSafely(sourcePath, destPath) {
    if (!sourcePath || !fs.existsSync(sourcePath)) {
        return null;
    }

    for (let attempt = 0; attempt < 5; attempt++) {
        try {
            fs.renameSync(sourcePath, destPath);
            return destPath;
        } catch {
            await new Promise(resolve => setTimeout(resolve, 250));
        }
    }

    fs.copyFileSync(sourcePath, destPath);
    try {
        fs.unlinkSync(sourcePath);
    } catch {
        // Ignore transient temp cleanup lock
    }
    return destPath;
}

module.exports = {
    SCREENSHOT_ROOT_DIR,
    VIDEO_ROOT_DIR,
    MEDIA_ROOT_DIR: VIDEO_ROOT_DIR,
    TEMP_VIDEO_DIR,
    SCENARIO_FOLDERS,
    ensureMediaFolders,
    formatBrowserTimestamp,
    sanitizeFileName,
    resolveScenarioFolder,
    buildMediaPaths,
    moveFileSafely
};
