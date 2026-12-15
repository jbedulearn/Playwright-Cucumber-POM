const { spawn } = require('child_process');
const path = require('path');

const profileMap = {
  '1': 'footerNavigation',
  'footer': 'footerNavigation',
  '2': 'homepageBanners',
  'banner': 'homepageBanners',
  '3': 'homepageNavigation',
  'navigation': 'homepageNavigation',
  '5': 'becomeInstructor',
  'instructor': 'becomeInstructor',
  '6': 'hireFromEdureka',
  'hire': 'hireFromEdureka'
};

const FLAGS_WITH_VALUES = new Set([
  '-t', '--tags',
  '-f', '--format',
  '-p', '--profile',
  '-r', '--require',
  '--name',
  '--parallel',
  '--retry',
  '--world-parameters'
]);

function normalizeTestId(value) {
  if (!value) return null;
  const id = value.trim().replace(/^@/, '').toUpperCase();
  if (/^\d+$/.test(id)) return `@TC_${id}`;
  if (/^(TC|TS)_\d+$/.test(id)) return `@${id}`;
  return null;
}

const args = process.argv.slice(2);
const allBrowsers = args.includes('--all-browsers');

let singleBrowser = null;
const positionalArgs = [];
const passthroughFlags = [];

for (let i = 0; i < args.length; i += 1) {
  const arg = args[i];
  if (arg === '--all-browsers') continue;
  if (arg === '--browser' && args[i + 1]) {
    singleBrowser = args[i + 1];
    i += 1;
    continue;
  }
  if (arg.startsWith('--browser=')) {
    singleBrowser = arg.split('=')[1];
    continue;
  }
  if (arg.startsWith('-')) {
    passthroughFlags.push(arg);
    if (FLAGS_WITH_VALUES.has(arg) && args[i + 1] && !args[i + 1].startsWith('-')) {
      passthroughFlags.push(args[i + 1]);
      i += 1;
    }
    continue;
  }
  positionalArgs.push(arg);
}

const first = (positionalArgs[0] || '').toLowerCase();
const testId = positionalArgs.map(normalizeTestId).find(Boolean);

let profileName = profileMap[first];
if (first === 'tc') profileName = null;

if (!profileName && positionalArgs[0] && !normalizeTestId(positionalArgs[0]) && first !== 'tc') {
  console.error(`Unknown feature: ${positionalArgs[0]}`);
  console.error('Use 1/footer, 2/banner, 3/navigation, 5/instructor, or 6/hire.');
  process.exit(1);
}

const cucumberArgs = [];
if (profileName && !passthroughFlags.includes('--profile') && !passthroughFlags.includes('-p')) {
  cucumberArgs.push('--profile', profileName);
}
if (testId && !passthroughFlags.includes('--tags') && !passthroughFlags.includes('-t')) {
  cucumberArgs.push('--tags', testId);
}
cucumberArgs.push(...passthroughFlags);

const cucumberCli = path.resolve(__dirname, '../node_modules/@cucumber/cucumber/bin/cucumber-js');
const cwd = path.resolve(__dirname, '..');
const browsers = allBrowsers
  ? ['chromium', 'firefox', 'webkit']
  : [singleBrowser || process.env.BROWSER || 'chromium'];

async function runBrowser(browser) {
  console.log(`\n=== Running tests on ${browser} ===\n`);
  return new Promise((resolve) => {
    const env = {
      ...process.env,
      BROWSER: browser,
      ...(allBrowsers ? { BROWSER_REPORT_SUFFIX: `-${browser}` } : {})
    };
    const child = spawn(process.execPath, [cucumberCli, ...cucumberArgs], {
      cwd,
      env,
      stdio: 'inherit',
      shell: false
    });

    child.on('error', (error) => {
      console.error(`Could not start ${browser} tests: ${error.message}`);
      resolve(1);
    });
    child.on('close', (code) => resolve(code === 0 ? 0 : 1));
  });
}

(async () => {
  const results = await Promise.all(browsers.map(runBrowser));
  process.exit(results.every((code) => code === 0) ? 0 : 1);
})();
