const {
    Before,
    After,
    AfterAll,
    Status,
    setDefaultTimeout
} = require('@cucumber/cucumber');

const {
    ResourcesCategoryPageAction
} = require('../../tests/PageAction/S3/Resources_Category_PageAction.spec.js');

const {
    createScenarioSession,
    getScenarioDisplayName,
    finalizeScenarioSession,
    closeAllSharedBrowsers
} = require('../../utils/browserHelper');

setDefaultTimeout(90000);

Before(async function (scenario) {
    if (!/ResourcesCategory\.feature/i.test(scenario.pickle?.uri || '')) {
        return;
    }

    Object.assign(this, await createScenarioSession());
    this.mediaScenarioFolder = 'S3';
    this.mediaTestCaseName = getScenarioDisplayName(scenario);
    this.categoryAction = new ResourcesCategoryPageAction(this.page);
    this.categoriesSummary = null;
    this.staticDescriptions = [];
    this.dataDrivenResults = [];
    this.notFoundResult = null;
});

After(async function (scenario) {
    if (!/ResourcesCategory\.feature/i.test(scenario.pickle?.uri || '')) {
        return;
    }

    await finalizeScenarioSession({
        world: this,
        scenarioFolder: this.mediaScenarioFolder,
        testCaseName: this.mediaTestCaseName,
        failed: scenario.result?.status === Status.FAILED
    });
});

AfterAll(closeAllSharedBrowsers);
