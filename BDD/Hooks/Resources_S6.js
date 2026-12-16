const {
    Before,
    After,
    AfterAll,
    Status,
    setDefaultTimeout
} = require('@cucumber/cucumber');

const {
    ResourcesS6PageAction
} = require('../../tests/PageAction/S6/Resources_S6_PageAction.spec.js');

const {
    createScenarioSession,
    getScenarioDisplayName,
    finalizeScenarioSession,
    closeAllSharedBrowsers
} = require('../../utils/browserHelper');

setDefaultTimeout(90000);

Before(async function (scenario) {
    if (!/Resources_S6\.feature/i.test(scenario.pickle?.uri || '')) {
        return;
    }

    Object.assign(this, await createScenarioSession());
    this.mediaScenarioFolder = 'S6';
    this.mediaTestCaseName = getScenarioDisplayName(scenario);
    this.s6Action = new ResourcesS6PageAction(this.page);
    this.s6LinksReport = null;
    this.s6NavResult = null;
    this.s6DataDrivenResults = [];
    this.s6InvalidResult = null;
});

After(async function (scenario) {
    if (!/Resources_S6\.feature/i.test(scenario.pickle?.uri || '')) {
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
