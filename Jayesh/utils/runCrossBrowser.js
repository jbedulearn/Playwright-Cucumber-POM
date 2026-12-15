const fs = require('fs');
const path = require('path');
const { spawn } = require('child_process');

const DEFAULT_BROWSERS = ['chrome', 'firefox', 'edge'];

/**
 * Parses CLI flags for the cross-browser runner and forwards Cucumber filters.
 * @param {string[]} argv
 */
function parseArgs(argv) {
  let sequential = false;
  let headed = false;
  let browsers = [...DEFAULT_BROWSERS];
  const cucumberArgs = [];

  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === '--sequential') {
      sequential = true;
    } else if (arg === '--headed') {
      headed = true;
    } else if (arg.startsWith('--browser=')) {
      const value = arg.split('=')[1];
      browsers = value.split(',').map((b) => b.trim().toLowerCase()).filter(Boolean);
    } else if (arg === '--browser' && argv[i + 1]) {
      browsers = argv[i + 1].split(',').map((b) => b.trim().toLowerCase()).filter(Boolean);
      i += 1;
    } else if (arg === '--tags' || arg === '--name') {
      cucumberArgs.push(arg);
      if (argv[i + 1] !== undefined) {
        cucumberArgs.push(argv[i + 1]);
        i += 1;
      }
    } else {
      cucumberArgs.push(arg);
    }
  }

  return { sequential, headed, browsers, cucumberArgs };
}

/**
 * Runs Cucumber for a single browser in an isolated child process.
 * @param {string} browser
 * @param {boolean} headed
 * @param {string[]} cucumberArgs
 * @returns {Promise<{ browser: string, code: number }>}
 */
function runSingleBrowser(browser, headed, cucumberArgs) {
  return new Promise((resolve) => {
    const cucumberBin = path.resolve(
      process.cwd(),
      'node_modules',
      '@cucumber',
      'cucumber',
      'bin',
      'cucumber.js'
    );

    const env = {
      ...process.env,
      BROWSER: browser,
      HEADLESS: headed ? 'false' : 'true'
    };

    const child = spawn(process.execPath, [cucumberBin, ...cucumberArgs], {
      cwd: process.cwd(),
      env,
      stdio: ['ignore', 'pipe', 'pipe']
    });

    const tag = `[${browser.toUpperCase()}]`;
    child.stdout.on('data', (chunk) => {
      process.stdout.write(`${tag} ${chunk.toString()}`);
    });
    child.stderr.on('data', (chunk) => {
      process.stderr.write(`${tag} ${chunk.toString()}`);
    });

    child.on('close', (code) => {
      resolve({ browser, code: code ?? 1 });
    });
  });
}

async function main() {
  const { sequential, headed, browsers, cucumberArgs } = parseArgs(process.argv.slice(2));
  fs.mkdirSync(path.resolve(process.cwd(), 'reports'), { recursive: true });

  console.log(
    `Running Cucumber tests on [${browsers.join(', ')}] in ${sequential ? 'sequential' : 'parallel'} mode (${headed ? 'headed' : 'headless'})...`
  );

  const results = [];
  if (sequential) {
    for (const browser of browsers) {
      // eslint-disable-next-line no-await-in-loop
      const result = await runSingleBrowser(browser, headed, cucumberArgs);
      results.push(result);
    }
  } else {
    const settled = await Promise.all(
      browsers.map((browser) => runSingleBrowser(browser, headed, cucumberArgs))
    );
    results.push(...settled);
  }

  const failed = results.filter((r) => r.code !== 0);
  console.log('\nCross-Browser Execution Summary:');
  for (const res of results) {
    console.log(`  - ${res.browser}: ${res.code === 0 ? 'PASSED' : `FAILED (exit code ${res.code})`}`);
  }

  if (failed.length > 0) {
    process.exitCode = 1;
  }
}

main().catch((err) => {
  console.error('Cross-browser runner error:', err);
  process.exit(1);
});
