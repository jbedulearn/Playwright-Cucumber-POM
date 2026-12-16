const {
    Before,
    After,
    AfterAll,
    Status,
    setDefaultTimeout
} = require('@cucumber/cucumber');

const {
    ResourcesS5PageAction
} = require('../../tests/PageAction/S5/Resources_S5_PageAction.spec.js');

const {
    createScenarioSession,
    getScenarioDisplayName,
    finalizeScenarioSession,
    closeAllSharedBrowsers
} = require('../../utils/browserHelper');

setDefaultTimeout(90000);

Before(async function (scenario) {
    if (!/Resources_S5\.feature/i.test(scenario.pickle?.uri || '')) {
        return;
    }

    Object.assign(this, await createScenarioSession());
    this.mediaScenarioFolder = 'S5';
    this.mediaTestCaseName = getScenarioDisplayName(scenario);
    this.s5Action = new ResourcesS5PageAction(this.page);
    this.tutorialsListResult = null;
    this.tutorialNavResult = null;
    this.s5DataDrivenResults = [];
    this.tutorialOverview = null;
    this.invalidTutorialResult = null;
});

After(async function (scenario) {
    if (!/Resources_S5\.feature/i.test(scenario.pickle?.uri || '')) {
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
