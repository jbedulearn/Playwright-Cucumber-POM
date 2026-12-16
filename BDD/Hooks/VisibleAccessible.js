const {
    Before,
    After,
    AfterAll,
    Status,
    setDefaultTimeout
} = require('@cucumber/cucumber');

const {
    VisibleAccessiblePageAction
} = require('../../tests/PageAction/S2/VisibleAccessible_PageAction.spec.js');

const {
    createScenarioSession,
    getScenarioDisplayName,
    finalizeScenarioSession,
    closeAllSharedBrowsers
} = require('../../utils/browserHelper');

setDefaultTimeout(60000);

Before(async function (scenario) {
    if (!/VisibleAccessible\.feature/i.test(scenario.pickle?.uri || '')) {
        return;
    }

    Object.assign(this, await createScenarioSession());
    this.mediaScenarioFolder = 'S2';
    this.mediaTestCaseName = getScenarioDisplayName(scenario);
    this.resourcesAction = new VisibleAccessiblePageAction(this.page);
    this.isResourcesOptionAccessible = false;
    this.failureResult = null;
});

After(async function (scenario) {
    if (!/VisibleAccessible\.feature/i.test(scenario.pickle?.uri || '')) {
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
