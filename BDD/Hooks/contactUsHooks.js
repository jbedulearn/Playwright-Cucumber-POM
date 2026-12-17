const fs = require('fs');
const path = require('path');
const { BeforeAll, Before, After, setDefaultTimeout } = require('@cucumber/cucumber');
const { launchBrowser, closeBrowser } = require('../../utils/ContactUsBrowserUtility');
const HomePageActions = require('../../tests/PageAction/HomePageActions');
const ContactUsPageActions = require('../../tests/PageAction/ContactUsPageActions');
const {
  initializeEvidenceFolders,
  resolveScenarioEvidenceDir,
  buildArtifactFileName
} = require('../../utils/ContactUsEvidenceManager');

// Increase Cucumber step timeout to 90 seconds to support parallel cross-browser runs
setDefaultTimeout(90 * 1000);

const BASE_SCREENSHOTS_DIR = path.join(__dirname, '..', '..', 'screenshots');
const BASE_RECORDINGS_DIR = path.join(__dirname, '..', '..', 'recordings');
let screenshotFolders = null;
let recordingFolders = null;
let artifactIndex = 0;

/**
 * BeforeAll hook: initializes matching DD-MM-YY/Browser-HH.MM.SS/{Positive,Negative}
 * folders for both screenshots and video recordings.
 */
BeforeAll(function () {
  const browserName = (process.env.BROWSER || 'chrome').toLowerCase().trim();
  const now = new Date();

  screenshotFolders = initializeEvidenceFolders(BASE_SCREENSHOTS_DIR, browserName, now);
  recordingFolders = initializeEvidenceFolders(BASE_RECORDINGS_DIR, browserName, now);
  artifactIndex = 0;
});

/**
 * Before hook: launches the configured browser with video recording and initializes Page Actions.
 */
Before(async function () {
  if (!recordingFolders) {
    recordingFolders = initializeEvidenceFolders(BASE_RECORDINGS_DIR, process.env.BROWSER || 'chrome');
  }
  const { browser, context, page } = await launchBrowser(undefined, { videoDir: recordingFolders.browserRootDir });
  this.browser = browser;
  this.context = context;
  this.page = page;

  // Initialize Page Actions on Cucumber World
  this.homePage = new HomePageActions(this.page);
  this.contactUsPage = new ContactUsPageActions(this.page);
});

/**
 * After hook: saves a tag-routed screenshot and .webm video recording (Positive/ or Negative/)
 * and attaches the screenshot to the HTML report.
 */
After(async function (scenario) {
  if (this.context) {
    await this.context.setOffline(false).catch(() => {});
  }

  artifactIndex += 1;
  const screenshotFileName = buildArtifactFileName(artifactIndex, scenario, 'png');
  const videoFileName = buildArtifactFileName(artifactIndex, scenario, 'webm');

  const video = this.page ? this.page.video() : null;

  if (this.page) {
    if (!screenshotFolders) {
      screenshotFolders = initializeEvidenceFolders(BASE_SCREENSHOTS_DIR, process.env.BROWSER || 'chrome');
    }
    const targetScreenshotDir = resolveScenarioEvidenceDir(screenshotFolders, scenario);
    const screenshotPath = path.join(targetScreenshotDir, screenshotFileName);

    const screenshot = await this.page.screenshot({ path: screenshotPath }).catch(() => null);
    if (screenshot) {
      this.attach(screenshot, 'image/png');
    }
  }

  // Close browser/context first so Playwright finalizes the video file on disk
  await closeBrowser(this.browser, this.context, this.page);

  if (video) {
    try {
      const rawVideoPath = await video.path();
      if (rawVideoPath && fs.existsSync(rawVideoPath)) {
        const targetRecordingDir = resolveScenarioEvidenceDir(recordingFolders, scenario);
        const finalVideoPath = path.join(targetRecordingDir, videoFileName);
        fs.renameSync(rawVideoPath, finalVideoPath);
      }
    } catch {
      // Ignore video rename failures if page closed before recording started
    }
  }
});
