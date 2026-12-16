
const browserName = (
  process.env.BROWSER || 'chromium'
).toLowerCase();

const browserSuffix = `-${browserName}`;

module.exports = {
  default: {
    paths: ['BDD/features/*.feature'],

    require: [
      'support/world.js',
      'BDD/Hooks/hooks.js',
      'BDD/StepDefinitions/*.js'
    ],

    format: [
      '@cucumber/pretty-formatter',

      `json:reports/${browserName}/cucumber-report${browserSuffix}.json`,

      `html:reports/${browserName}/cucumber-report${browserSuffix}.html`
    ],

    formatOptions: {
      snippetInterface: 'async-await'
    },

    parallel: 0,
    retry: 0,
    strict: true
  }
};
