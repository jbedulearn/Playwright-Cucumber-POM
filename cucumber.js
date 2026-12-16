// Cucumber configuration for Playwright + POM tests
const browserName = (process.env.BROWSER || '').toLowerCase().trim();
const reportFile = browserName ? `reports/cucumber-report-${browserName}.html` : 'reports/cucumber-report.html';

module.exports = {
  default: {
    paths: ['BDD/features/**/*.feature'],
    require: [
      'BDD/Hooks/**/*.js',
      'BDD/StepDefinitions/**/*.js'
    ],
    format: [
      'progress-bar',
      `html:${reportFile}`
    ],
    publishQuiet: true
  }
};
