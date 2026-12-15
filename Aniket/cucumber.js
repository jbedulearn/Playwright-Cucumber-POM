const fs = require('node:fs');
const path = require('node:path');

const common = {
  require: ['BDD/StepDefinitions/**/*.js', 'BDD/Hooks/**/*.js'],
  formatOptions: {
    snippetInterface: 'async-await'
  },
  publishQuiet: true
};

const featureFiles = {
  footerNavigation: ['BDD/features/FooterNavigation.feature'],
  homepageBanners: ['BDD/features/HomePageBanners.feature'],
  homepageNavigation: ['BDD/features/HomePageNavigation.feature'],
  becomeInstructor: ['BDD/features/BecomeInstructor.feature'],
  hireFromEdureka: ['BDD/features/HireFromEdureka.feature']
};
const allFeatureFiles = [
  ...featureFiles.footerNavigation,
  ...featureFiles.homepageBanners,
  ...featureFiles.homepageNavigation
];
const reportDirectory = path.resolve(__dirname, 'reports/cucumber-report');

fs.mkdirSync(reportDirectory, { recursive: true });

function createProfile({ paths, tags, reportName, extraRequires = [] }) {
  const reportSuffix = process.env.BROWSER_REPORT_SUFFIX || '';
  const profile = {
    ...common,
    ...(extraRequires.length ? { require: [...common.require, ...extraRequires] } : {}),
    paths,
    format: [
      'progress-bar',
      'summary',
      `html:reports/cucumber-report/${reportName}${reportSuffix}.html`,
      `json:reports/cucumber-report/${reportName}${reportSuffix}.json`
    ]
  };

  if (tags) profile.tags = tags;
  return profile;
}

module.exports = {
  default: createProfile({
    paths: allFeatureFiles,
    reportName: 'index'
  }),
  footerNavigation: createProfile({
    paths: featureFiles.footerNavigation,
    reportName: 'footer-navigation'
  }),
  homepageBanners: createProfile({
    paths: featureFiles.homepageBanners,
    reportName: 'homepage-banners'
  }),
  homepageNavigation: createProfile({
    paths: featureFiles.homepageNavigation,
    reportName: 'homepage-navigation'
  }),
  becomeInstructor: createProfile({
    paths: featureFiles.becomeInstructor,
    reportName: 'become-instructor',
    extraRequires: ['BDD/step_definitions/FooterNavigation.steps.js']
  }),
  hireFromEdureka: createProfile({
    paths: featureFiles.hireFromEdureka,
    reportName: 'hire-from-edureka',
    extraRequires: ['BDD/step_definitions/FooterNavigation.steps.js']
  }),
  static: createProfile({
    paths: allFeatureFiles,
    tags: '@static',
    reportName: 'static'
  }),
  dynamic: createProfile({
    paths: allFeatureFiles,
    tags: '@dynamic',
    reportName: 'dynamic'
  }),
  datadriven: createProfile({
    paths: allFeatureFiles,
    tags: '@datadriven',
    reportName: 'data-driven'
  }),
  parameterized: createProfile({
    paths: allFeatureFiles,
    tags: '@parameterized',
    reportName: 'parameterized'
  }),
  negative: createProfile({
    paths: allFeatureFiles,
    tags: '@negative',
    reportName: 'negative'
  })
};
