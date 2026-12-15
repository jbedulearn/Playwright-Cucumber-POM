const browser = (process.env.BROWSER || 'chrome').toLowerCase();

module.exports = {
  default: {
    paths: ['tests/testscripts/features/**/*.feature'],
    require: [
      'tests/hooks/hooks.js',
      'tests/testscripts/step-definitions/**/*.js'
    ],
    format: [
      'progress-bar',
      `html:reports/cucumber-report-${browser}.html`
    ],
    parallel: 1
  }
};
