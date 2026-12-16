const path = require('path');
const { defineConfig } = require('@playwright/test');
const EvidenceManager = require('./tests/BaseClass/EvidenceManager');

// Share one Run Date + Run ID across all parallel Playwright Test workers
EvidenceManager.ensureSharedRunContext(path.resolve(__dirname, 'TestEvidence'));

module.exports = defineConfig({
  testDir: './tests/TestScript',
  // Point 3: Run this specific test file directly from playwright.config.js (no file/tag needed in terminal)
  testMatch: 'StudyPlanCrossBrowser.spec.js',
  timeout: 120000,
  fullyParallel: true,
  workers: 3,

  use: {
    baseURL: 'https://www.edureka.co/',
    storageState: '.auth/state.json',
    headless: false,
    launchOptions: {
      slowMo: 300
    },
    viewport: { width: 1366, height: 768 },
    screenshot: 'on',
    video: 'on'
  },

  // Cross-browser projects: Chrome, Edge, and WebKit run simultaneously
  projects: [
    {
      name: 'chrome',
      use: { channel: 'chrome' }
    },
    {
      name: 'edge',
      use: { channel: 'msedge' }
    },
    {
      name: 'webkit',
      use: { browserName: 'webkit' }
    }
  ]
});
