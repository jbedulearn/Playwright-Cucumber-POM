const { defineConfig } = require('@playwright/test');
const config = require('./support/config');

module.exports = defineConfig({
  testDir: './tests/TestScript',
  timeout: 90000,
  expect: {
    timeout: 10000
  },
  fullyParallel: false,
  workers: 1,
  retries: 0,
  reporter: [
    ['list'],
    ['html', { outputFolder: 'playwright-report', open: 'never' }]
  ],
  outputDir: 'test-results',
  use: {
    headless: config.browser.headless,
    viewport: config.browser.viewport,
    acceptDownloads: true,
    screenshot: 'only-on-failure',
    trace: 'retain-on-failure',
    actionTimeout: config.timeouts.defaultTimeout,
    navigationTimeout: config.timeouts.navigationTimeout
  },
  projects: [
    {
      name: 'chromium',
      use: {
        browserName: 'chromium',
        launchOptions: { args: ['--start-maximized'] }
      }
    },
    {
      name: 'firefox',
      use: { browserName: 'firefox' }
    },
    {
      name: 'webkit',
      use: { browserName: 'webkit' }
    }
  ]
});
