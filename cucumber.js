// Cucumber configuration for Playwright + POM tests
module.exports = {
  default: {
    paths: ['tests/testscripts/features/**/*.feature'],
    require: [
      'tests/hooks/**/*.js',
      'tests/testscripts/step-definitions/**/*.js'
    ],
    format: [
      'progress-bar',
      'html:reports/cucumber-report.html'
    ],
    publishQuiet: true
  }
};
