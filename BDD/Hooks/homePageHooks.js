const fs = require('node:fs');
const path = require('node:path');
const { Before, After, setDefaultTimeout, Status } = require('@cucumber/cucumber');
const { createBrowserSession, closeBrowserSession, resolveBrowserName } = require('../../utils/browserUtils');
const HomeActions = require('../../tests/PageAction/HomePageNavActions');
const FooterActions = require('../../tests/PageAction/FooterActions');
const HomePageBannerActions = require('../../tests/PageAction/HomePageBannerActions');
const AllCoursesActions = require('../../tests/PageAction/HomePageAllCoursesActions');
const NavigationTargetActions = require('../../tests/PageAction/NavigationTargetActions');

// Set default step timeout to 60 seconds for live website navigation
setDefaultTimeout(60 * 1000);

const projectRoot = path.resolve(__dirname, '../..');
let scenarioCounter = 0;

function sanitizeFileName(name) {
  return String(name || 'scenario')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 60) || 'scenario';
}

function getStatusLabel(status) {
  switch (status) {
    case Status.PASSED:
      return 'passed';
    case Status.FAILED:
      return 'failed';
    case Status.SKIPPED:
      return 'skipped';
    case Status.PENDING:
      return 'pending';
    case Status.UNDEFINED:
      return 'undefined';
    case Status.AMBIGUOUS:
      return 'ambiguous';
    default:
      return 'unknown';
  }
}

Before(async function () {
  const browserName = resolveBrowserName(this.browserName || process.env.BROWSER || 'chromium');
  const screenshotDir = path.join(projectRoot, 'screenshots', browserName);
  const videoDir = path.join(projectRoot, 'videos', browserName);

  fs.mkdirSync(screenshotDir, { recursive: true });
  fs.mkdirSync(videoDir, { recursive: true });

  const session = await createBrowserSession({ browserName, videoDir });
  this.browserName = session.browserName;
  this.browser = session.browser;
  this.context = session.context;
  this.page = session.page;

  // Initialize action classes for the scenario
  this.homeActions = new HomeActions(this.page);
  this.footerActions = new FooterActions(this.page);
  this.bannerActions = new HomePageBannerActions(this.page);
  this.allCoursesActions = new AllCoursesActions(this.page);
  this.targetActions = new NavigationTargetActions(this.page);
});

After(async function (scenario) {
  scenarioCounter += 1;
  const browserName = this.browserName || resolveBrowserName(process.env.BROWSER || 'chromium');
  const statusLabel = getStatusLabel(scenario?.result?.status);
  const baseName = `${sanitizeFileName(scenario?.pickle?.name)}-${statusLabel}-${Date.now()}-${scenarioCounter}`;

  const screenshotDir = path.join(projectRoot, 'screenshots', browserName);
  const videoDir = path.join(projectRoot, 'videos', browserName);
  const screenshotPath = path.join(screenshotDir, `${baseName}.png`);
  const targetVideoPath = path.join(videoDir, `${baseName}.webm`);

  const video = this.page ? this.page.video() : null;

  try {
    // Capture screenshot without waiting indefinitely for web fonts or animations
    if (this.page && !this.page.isClosed()) {
      try {
        const screenshot = await this.page.screenshot({
          path: screenshotPath,
          fullPage: false,
          animations: 'disabled',
          timeout: 10000
        });
        await this.attach(screenshot, 'image/png');
      } catch (screenshotError) {
        this.log(`Screenshot capture skipped: ${screenshotError.message}`);
      }
    }

    // Close context first to finalize video recording
    if (this.context) {
      await this.context.close().catch(() => {});
      this.context = null;
    }

    // Save video to a unique scenario filename and clean up temporary raw file
    if (video) {
      try {
        const rawVideoPath = await video.path();
        await video.saveAs(targetVideoPath);
        if (rawVideoPath && rawVideoPath !== targetVideoPath && fs.existsSync(rawVideoPath)) {
          fs.unlinkSync(rawVideoPath);
        }
        this.videoPath = targetVideoPath;
      } catch (videoError) {
        this.log(`Video save skipped: ${videoError.message}`);
      }
    }
  } finally {
    await closeBrowserSession({ context: this.context, browser: this.browser });
    this.browser = null;
    this.page = null;
  }
});
