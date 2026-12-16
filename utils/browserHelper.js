const fs = require('fs');
const path = require('path');
const { chromium, firefox, webkit } = require('@playwright/test');

const {
    TEMP_VIDEO_DIR,
    ensureMediaFolders,
    buildMediaPaths,
    moveFileSafely
} = require('./mediaHelper');

const BROWSER_TYPES = {
    chromium,
    firefox,
    webkit
};

const sharedBrowsers = {};

/**
 * Resolves the requested Playwright browser name (`chromium`, `firefox`, or `webkit`).
 * @param {string} [overrideName]
 */
function resolveBrowserName(overrideName) {
    const candidate = (overrideName || process.env.BROWSER || 'chromium')
        .trim()
        .toLowerCase();

    if (!BROWSER_TYPES[candidate]) {
        throw new Error(
            `Unsupported browser "${candidate}". Supported browsers: chromium, firefox, webkit`
        );
    }

    return candidate;
}

/**
 * Launches or reuses a Playwright browser instance and creates a video-recording context & page.
 * @param {object} [options]
 * @param {string} [options.browserName]
 * @param {boolean} [options.headless]
 * @param {{ width: number, height: number }} [options.viewport]
 */
async function createScenarioSession(options = {}) {
    ensureMediaFolders();

    const browserName = resolveBrowserName(options.browserName);
    const headless =
        typeof options.headless === 'boolean'
            ? options.headless
            : process.env.HEADLESS === 'true';
    const viewport = options.viewport || { width: 1366, height: 768 };

    let browser = sharedBrowsers[browserName];
    if (!browser || !browser.isConnected()) {
        browser = await BROWSER_TYPES[browserName].launch({ headless });
        sharedBrowsers[browserName] = browser;
    }

    const context = await browser.newContext({
        viewport,
        recordVideo: {
            dir: TEMP_VIDEO_DIR,
            size: viewport
        }
    });

    const page = await context.newPage();

    return {
        browser,
        browserName,
        context,
        page
    };
}

/**
 * Extracts a readable scenario/test name including tags or pickle name.
 * @param {import('@cucumber/cucumber').ITestCaseHookParameter} scenario
 */
function getScenarioDisplayName(scenario) {
    const tags = (scenario.pickle?.tags || [])
        .map(t => t.name.replace(/^@/, ''))
        .filter(t => /^TC_|^Res_M1_/i.test(t));
    const prefix = tags.length > 0 ? `${tags[0]} ` : '';
    const title = scenario.pickle?.name || 'Scenario';
    return `${prefix}${title}`;
}

/**
 * Saves individual screenshot & video recording for a scenario into VideoRecording_Screenshot/<S1..S5>/.
 * @param {object} params
 * @param {object} params.world
 * @param {string} params.scenarioFolder
 * @param {string} params.testCaseName
 * @param {boolean} [params.failed]
 * @param {string} [params.browserName]
 */
async function finalizeScenarioSession({
    world,
    scenarioFolder,
    testCaseName,
    failed = false,
    browserName
}) {
    const activeBrowser = browserName || world.browserName || resolveBrowserName();
    const { screenshotPath, videoPath } = buildMediaPaths({
        scenarioFolder,
        testCaseName,
        browserName: activeBrowser
    });

    const page = world.page;
    const context = world.context;
    const video = page && !page.isClosed() ? page.video() : null;
    const errors = [];

    if (page && !page.isClosed()) {
        try {
            let screenshotBuffer;
            try {
                screenshotBuffer = await page.screenshot({
                    path: screenshotPath,
                    fullPage: true
                });
            } catch {
                // Fallback to viewport screenshot if fullPage exceeds browser limits (e.g. >32767px in Firefox)
                screenshotBuffer = await page.screenshot({
                    path: screenshotPath,
                    fullPage: false
                });
            }

            if (failed && typeof world.attach === 'function') {
                await world.attach(screenshotBuffer, 'image/png');
            }
        } catch (error) {
            errors.push(new Error(`Unable to save scenario screenshot: ${error.message}`));
        }
    }

    if (context) {
        try {
            await context.close();
        } catch (error) {
            errors.push(new Error(`Unable to close scenario context: ${error.message}`));
        }
    }

    if (video) {
        try {
            const rawVideoPath = await video.path();
            const savedVideoPath = await moveFileSafely(rawVideoPath, videoPath);
            if (!savedVideoPath) {
                throw new Error(`Recorded video was not found at "${rawVideoPath}"`);
            }
        } catch (error) {
            errors.push(new Error(`Unable to save scenario video: ${error.message}`));
        }
    }

    if (errors.length > 0) {
        throw new AggregateError(errors, `Unable to finalize media for "${testCaseName}"`);
    }
}

/**
 * Closes all cached shared browser instances (call from AfterAll).
 */
async function closeAllSharedBrowsers() {
    for (const key of Object.keys(sharedBrowsers)) {
        const browser = sharedBrowsers[key];
        if (browser) {
            await browser.close();
            delete sharedBrowsers[key];
        }
    }

    // Keep a populated temp folder if a prior video could not be moved for inspection.
    try {
        if (fs.existsSync(TEMP_VIDEO_DIR) && fs.readdirSync(TEMP_VIDEO_DIR).length === 0) {
            fs.rmdirSync(TEMP_VIDEO_DIR);
        }
    } catch (error) {
        throw new Error(`Unable to clean temporary video folder: ${error.message}`);
    }
}

module.exports = {
    BROWSER_TYPES,
    resolveBrowserName,
    createScenarioSession,
    getScenarioDisplayName,
    finalizeScenarioSession,
    closeAllSharedBrowsers
};
