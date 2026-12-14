const {
    Before,
    After,
    AfterAll,
    Status,
    setDefaultTimeout
} = require('@cucumber/cucumber');

const {
    ResourcesCommunityPageAction
} = require('../../tests/PageAction/S4/Resources_Community_PageAction.spec.js');

const {
    createScenarioSession,
    getScenarioDisplayName,
    finalizeScenarioSession,
    closeAllSharedBrowsers
} = require('../../utils/browserHelper');

setDefaultTimeout(90000);

Before(async function (scenario) {
    if (!/ResourcesCommunity\.feature/i.test(scenario.pickle?.uri || '')) {
        return;
    }

    Object.assign(this, await createScenarioSession());
    this.mediaScenarioFolder = 'S4';
    this.mediaTestCaseName = getScenarioDisplayName(scenario);
    this.communityAction = new ResourcesCommunityPageAction(this.page);
    this.searchResult = null;
    this.communityDataDrivenResults = [];
});

After(async function (scenario) {
    if (!/ResourcesCommunity\.feature/i.test(scenario.pickle?.uri || '')) {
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
