// Cucumber configuration for Playwright + POM tests
const browserName = (process.env.BROWSER || '').toLowerCase().trim();
const reportFile = browserName ? `reports/cucumber-report-${browserName}.html` : 'reports/cucumber-report.html';

module.exports = {
  default: {
    paths: ['tests/testscripts/features/**/*.feature'],
    require: [
      'tests/hooks/**/*.js',
      'tests/testscripts/step-definitions/**/*.js'
    ],
    format: [
      'progress-bar',
      `html:${reportFile}`
    ],
    publishQuiet: true
  }
};
