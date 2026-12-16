# Playwright + Cucumber BDD + POM Automation

Automated test suite for Edureka Contact Us (`TS_16` to `TS_20`) built with Playwright, JavaScript, Cucumber BDD, and the Page Object Model.

## Project Structure

- `BDD/Hooks/` — Cucumber `BeforeAll`, `Before`, and `After` hooks
- `BDD/StepDefinitions/` — Gherkin step definitions calling Page Actions
- `BDD/features/` — Cucumber `.feature` files (`TS_16` to `TS_20`)
- `tests/BaseClass/` — Shared Playwright wrapper base class (`BasePage.js`)
- `tests/PageObject/` — Element locators (`HomePageObject.js`, `ContactUsPageObject.js`)
- `tests/PageAction/` — Page actions (`HomePageActions.js`, `ContactUsPageActions.js`)
- `tests/TestData/` — External JSON (`contactData.json`) and Excel (`contactTestData.xlsx`) test data
- `utils/` — `BrowserUtility.js`, `CrossBrowserRunner.js`, `DataReader.js`, `DateTimeUtils.js`, `EvidenceManager.js`

## Run Commands

- Default (Chrome headless): `npm test`
- Live browser window: `npm run test:headed`
- Parallel across Chrome, Firefox, Edge: `npm run test:parallel` (or `npm run test:parallel:headed`)
- Sequential across Chrome, Firefox, Edge: `npm run test:sequential`
- Individual suites: `npm run test:ts16`, `npm run test:ts17`, `npm run test:ts18`, `npm run test:ts19`, `npm run test:ts20`
