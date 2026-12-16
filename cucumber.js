const fs = require('node:fs');
const path = require('node:path');
const EvidenceManager = require('./utils/EvidenceManager');

// Generate shared Run Date and Run ID once in coordinator process before any parallel workers spawn
EvidenceManager.ensureSharedRunContext(path.resolve(__dirname, '.evidence-temp'));

const common = {
  require: ['BDD/StepDefinitions/**/*.js', 'BDD/Hooks/**/*.js'],
  formatOptions: {
    snippetInterface: 'async-await',
  },
};

const myProfileFeatureFiles = [
  'BDD/features/UserDetails.feature',
  'BDD/features/LearningGoals.feature',
  'BDD/features/StudyPlan.feature',
  'BDD/features/CareerInterests.feature',
  'BDD/features/ProfessionalDetails.feature',
  'BDD/features/OtherDetails.feature',
];

const reportDirectory = path.resolve(__dirname, 'reports/cucumber-report');
fs.mkdirSync(reportDirectory, { recursive: true });

function createProfile({ paths, tags, includeKnownDefects = false, browser = 'chrome', reportName }) {
  const reportSuffix = process.env.BROWSER_REPORT_SUFFIX || '';
  const profile = {
    ...common,
    paths,
    worldParameters: { browser },
    format: [
      'progress-bar',
      'summary',
      `html:reports/cucumber-report/${reportName}${reportSuffix}.html`,
    ],
  };

  if (includeKnownDefects) {
    if (tags) profile.tags = tags;
  } else {
    profile.tags = tags ? `(${tags}) and not @known-defect` : 'not @known-defect';
  }
  return profile;
}

module.exports = {
  // Point 3: Default runs single StudyPlan scenario from config file (no terminal flags needed)
  default: createProfile({
    paths: ['BDD/features/StudyPlan.feature'],
    tags: '@studyplan-crossbrowser',
    browser: 'chrome',
    reportName: 'studyplan-default',
  }),

  // Full suite profiles (all 6 feature files)
  all: createProfile({
    paths: myProfileFeatureFiles,
    reportName: 'index',
  }),
  myprofile: createProfile({
    paths: myProfileFeatureFiles,
    reportName: 'index',
  }),
  all_with_defects: createProfile({
    paths: myProfileFeatureFiles,
    includeKnownDefects: true,
    reportName: 'index-all',
  }),

  // Individual feature file profiles
  userdetails: createProfile({
    paths: ['BDD/features/UserDetails.feature'],
    reportName: 'userdetails',
  }),
  learninggoals: createProfile({
    paths: ['BDD/features/LearningGoals.feature'],
    reportName: 'learninggoals',
  }),
  studyplan: createProfile({
    paths: ['BDD/features/StudyPlan.feature'],
    reportName: 'studyplan',
  }),
  careerinterests: createProfile({
    paths: ['BDD/features/CareerInterests.feature'],
    reportName: 'careerinterests',
  }),
  professionaldetails: createProfile({
    paths: ['BDD/features/ProfessionalDetails.feature'],
    reportName: 'professionaldetails',
  }),
  otherdetails: createProfile({
    paths: ['BDD/features/OtherDetails.feature'],
    reportName: 'otherdetails',
  }),
  careerservices: createProfile({
    paths: [
      'BDD/features/ProfessionalDetails.feature',
      'BDD/features/CareerInterests.feature',
      'BDD/features/OtherDetails.feature',
    ],
    reportName: 'careerservices',
  }),

  // Testing-type tag profiles
  positive: createProfile({
    paths: myProfileFeatureFiles,
    tags: '@positive',
    reportName: 'positive',
  }),
  negative: createProfile({
    paths: myProfileFeatureFiles,
    tags: '@negative',
    reportName: 'negative',
  }),
  static: createProfile({
    paths: myProfileFeatureFiles,
    tags: '@static',
    reportName: 'static',
  }),
  datadriven: createProfile({
    paths: myProfileFeatureFiles,
    tags: '@data-driven or @datadriven',
    reportName: 'data-driven',
  }),
  parameterized: createProfile({
    paths: myProfileFeatureFiles,
    tags: '@parameterized',
    reportName: 'parameterized',
  }),
  json: createProfile({
    paths: myProfileFeatureFiles,
    tags: '@json',
    reportName: 'json',
  }),
  excel: createProfile({
    paths: myProfileFeatureFiles,
    tags: '@excel',
    reportName: 'excel',
  }),
  datatable: createProfile({
    paths: myProfileFeatureFiles,
    tags: '@datatable',
    reportName: 'datatable',
  }),
  knowndefects: createProfile({
    paths: myProfileFeatureFiles,
    tags: '@known-defect',
    includeKnownDefects: true,
    reportName: 'known-defects',
  }),

  // Cross-browser profiles for StudyPlan scenario
  studyplan_chrome: createProfile({
    paths: ['BDD/features/StudyPlan.feature'],
    tags: '@studyplan-crossbrowser',
    browser: 'chrome',
    reportName: 'studyplan-chrome',
  }),
  studyplan_edge: createProfile({
    paths: ['BDD/features/StudyPlan.feature'],
    tags: '@studyplan-crossbrowser',
    browser: 'edge',
    reportName: 'studyplan-edge',
  }),
  studyplan_webkit: createProfile({
    paths: ['BDD/features/StudyPlan.feature'],
    tags: '@studyplan-crossbrowser',
    browser: 'webkit',
    reportName: 'studyplan-webkit',
  }),
};
