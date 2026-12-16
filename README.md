# Edureka Hybrid BDD + TDD Automation Framework

End-to-end automation framework for **Edureka** (`https://www.edureka.co/`) supporting both **BDD (Cucumber.js + Gherkin)** and **TDD (`@playwright/test`)** over shared `BaseClass`, `PageObject`, and `PageAction` layers.

## Folder Structure
- `BDD/features/edureka_e2e.feature` – Unified Gherkin E2E feature covering Login (`@TC1`), Static UI & URLs (`@TC2`), Positive Curriculum Download (`@TC3`), and Negative Validation (`@TC4`)
- `BDD/Hooks/hooks.js` – Cucumber lifecycle hooks (`BeforeAll`, `Before`, `BeforeStep`, `AfterStep`, `After`, `AfterAll`)
- `BDD/StepDefinitions/e2eSteps.js` – Cucumber step definitions mapped to `PageAction` methods
- `utils/` – Central static configuration (`config.js`), browser launcher (`browser.js`), and Cucumber World (`world.js`)
- `tests/BaseClass/` – Shared Playwright base helpers (`BasePage.js`)
- `tests/PageObject/` – Locators only (`LoginPage.js`, `HomePage.js`, `AllCoursesPage.js`, `CourseDetailsPage.js`, `CurriculumPage.js`)
- `tests/PageAction/` – Actions & assertions (`LoginActions.js`, `HomeActions.js`, `AllCoursesActions.js`, `CourseDetailsActions.js`, `CurriculumActions.js`)
- `tests/TestScript/` – TDD Playwright Test specs (`tc01_*.spec.js` .. `tc06_edurekaE2E.spec.js`)
- `tests/TestData/testdata.json` – External JSON test record (`email`, `mobileNo`)

## Setup (Windows PowerShell)
```powershell
npm install
npx playwright install chromium firefox webkit
# Browser defaults and other settings are configured in utils/config.js; set BROWSER to override the BDD browser.
```

Login credentials are read from the current PowerShell session. Replace the
placeholder values with approved test accounts; do not save credentials in a
`.env` file or commit them:
```powershell
$env:EDUREKA_EMAIL = "your-account@example.com"
$env:EDUREKA_PASSWORD = "your-password"
$env:EDUREKA_USER_1_EMAIL = "first-test-account@example.com"
$env:EDUREKA_USER_1_PASSWORD = "first-test-password"
$env:EDUREKA_USER_2_EMAIL = "second-test-account@example.com"
$env:EDUREKA_USER_2_PASSWORD = "second-test-password"
```

## Run Both BDD + TDD Together (Single Command)
```powershell
npm test                   # Runs BDD (Cucumber) + HTML report + TDD (Playwright E2E)
```

## Run BDD Tests (Cucumber)
```powershell
npm run test:dry-run       # Validate feature & steps without opening browser
npm run test:login         # @login (@TC1)
npm run test:static        # @static (@TC2)
npm run test:positive      # @positive (@TC3)
npm run test:negative      # @negative (@TC4)
npm run test:e2e           # Full unified E2E feature (@e2e)
npm run report             # Generate rich HTML report in reports/html-report/index.html
```

## Run TDD Tests (Playwright Test)
```powershell
npm run test:tdd:login
npm run test:tdd:positive
npm run test:tdd:negative
npm run test:tdd:static
npm run test:tdd:e2e       # Unified E2E TDD spec
npm run test:tdd           # Full TDD suite
npm run test:tdd:report    # Open playwright-report/index.html
```

## Run Tests in Chromium, Firefox, and WebKit

Playwright Test runs all three browser projects by default. Choose a single browser
with a project-specific command, or run the projects in parallel:
```powershell
npm run test:tdd:chromium
npm run test:tdd:firefox
npm run test:tdd:webkit
npm run test:tdd:cross
```

For Cucumber/BDD, select one browser or start all three browser runs in parallel.
The `all` option requires `--parallel`. Each browser writes separate JSON and HTML
reports under `reports/`.
```powershell
npm run test:bdd:browser -- --browser=chromium
npm run test:bdd:browser -- --browser=firefox
npm run test:bdd:browser -- --browser=webkit
npm run test:bdd:cross
```

Append Cucumber options after the browser selection to filter scenarios or validate
the feature files without launching a browser, for example:
```powershell
npm run test:bdd:browser -- --browser=firefox --tags @smoke
npm run test:bdd:browser -- --browser=chromium --dry-run
```

