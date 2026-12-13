const path = require('path');
const { spawn } = require('child_process');

/**
 * CrossBrowserRunner.js
 * Runs Cucumber profiles (or any passed @tag) in parallel across Chrome, Edge, and WebKit at the same time.
 * Usage:
 *   node tests/BaseClass/CrossBrowserRunner.js
 *   node tests/BaseClass/CrossBrowserRunner.js "@monday_same_time"
 */
const cucumberBin = path.join(__dirname, '../../node_modules/@cucumber/cucumber/bin/cucumber.js');
const extraArgs = process.argv.slice(2);
const tagArg = extraArgs.find((arg) => !arg.startsWith('-'));
const extraFlags = extraArgs.filter((arg) => arg !== tagArg);

const browsers = ['chrome', 'edge', 'webkit'];

function runForBrowser(browser) {
  return new Promise((resolve, reject) => {
    const args = tagArg
      ? [cucumberBin, '-p', 'all', '--tags', tagArg, ...extraFlags]
      : [cucumberBin, '-p', `studyplan_${browser}`, ...extraFlags];

    console.log(`[CrossBrowser] Starting ${browser}${tagArg ? ` with tag ${tagArg}` : ''}...`);
    const child = spawn(process.execPath, args, {
      cwd: path.join(__dirname, '../..'),
      env: {
        ...process.env,
        BROWSER: browser,
        BROWSER_REPORT_SUFFIX: `-${browser}`,
      },
      stdio: 'inherit',
    });

    child.on('exit', (code) => {
      if (code === 0) {
        console.log(`[CrossBrowser] Passed on ${browser}`);
        resolve();
      } else {
        reject(new Error(`Browser "${browser}" exited with code ${code}`));
      }
    });
  });
}

// Run all 3 browsers simultaneously (at the exact same time)
Promise.allSettled(browsers.map(runForBrowser)).then((results) => {
  const failed = results.filter((res) => res.status === 'rejected');
  if (failed.length > 0) {
    failed.forEach((item) => console.error('[CrossBrowser] Error:', item.reason.message));
    process.exit(1);
  }
  console.log('[CrossBrowser] All 3 browsers passed in parallel!');
});
