# Edureka-Automation-Testing (Edureka Resources)

Web automation testing project using **Playwright**, **JavaScript**, **Page Object Model (POM)**, and **Cucumber BDD** for the **Edureka Resources** module (`S1`–`S6`), developed collaboratively as part of the team repository.

## Project Structure

```text
├── .vscode/                        # Cucumber & Playwright IDE settings
├── BDD/
│   ├── features/                   # Gherkin feature files (S1–S6)
│   ├── Hooks/                      # Scenario-scoped Playwright & media hooks
│   └── StepDefinitions/            # Cucumber step definitions (S1–S6)
├── tests/
│   ├── BaseLibrary/                # Shared BaseClass navigation & wait helpers
│   ├── PageObject/S1..S6/          # Page Object locators & getters
│   ├── PageAction/S1..S6/          # Page Action workflows
│   ├── TestData/                   # CSV, Excel (.xlsx), JSON data & loaders
│   └── TestScript/                 # Playwright test scripts
├── utils/                          # Cross-browser Cucumber runner & media helpers
├── Aditi_Edureka_EPIC_Resources.xlsx
├── cucumber.js
├── package.json
├── package-lock.json
└── playwright.config.js
```

## Scenarios Covered

| Module | Scenario | Feature / TestScript |
| --- | --- | --- |
| **S1** | AWS eBook Module | `BDD/features/Ebook.feature`, `tests/TestScript/Resources_Ebook_TestScript.spec.js` |
| **S2** | Resources Visibility & Accessibility | `BDD/features/VisibleAccessible.feature` |
| **S3** | Resource Categories (`CSV`, `Excel`, `JSON`) | `BDD/features/ResourcesCategory.feature`, `tests/TestScript/Resources_Category_TestScript.spec.js` |
| **S4** | Edureka Community Q&A & Search (`CSV`, `Excel`, `JSON`) | `BDD/features/ResourcesCommunity.feature`, `tests/TestScript/Resources_Community_TestScript.spec.js` |
| **S5** | Resources Tutorials (`TS_14`, `CSV`, `Excel`) | `BDD/features/Resources_S5.feature`, `tests/TestScript/Resources_S5_TestScript.spec.js` |
| **S6** | Resource Links Redirection (`TS_15`, `CSV`, `Excel`, `JSON`) | `BDD/features/Resources_S6.feature`, `tests/TestScript/Resources_S6_TestScript.spec.js` |

## Useful Commands

```bash
# Run all Cucumber features (default profile)
npm run test:cucumber

# Run cross-browser Cucumber suite (Chromium, Firefox, WebKit)
npm run test:cucumber:cross-browser

# Run a single Cucumber profile (ebook | visible | category | community | s5 | s6)
npx cucumber-js -p s6

# Run a Playwright TestScript in headed Chromium
npx playwright test tests/TestScript/Resources_S6_TestScript.spec.js --project=chromium --headed --workers=1
```
