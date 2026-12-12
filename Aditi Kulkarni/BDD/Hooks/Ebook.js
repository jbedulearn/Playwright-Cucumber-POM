
const { Before, After, setDefaultTimeout } = require('@cucumber/cucumber');
const { chromium } = require('@playwright/test');

const {
    ResourcesEbookPageAction
} = require('../../tests/PageAction/S1/Resources_Ebook_PageAction.spec');

setDefaultTimeout(30000);

// Before Hook
Before(async function (scenario) {
    if (!/Ebook\.feature/i.test(scenario.pickle?.uri || '')) {
        return;
    }

    // Launch browser
    this.browser = await chromium.launch({
        headless: false
    });

    // Create browser context
    this.context = await this.browser.newContext();

    // Open a new page
    this.page = await this.context.newPage();

    // Create PageAction object
    this.ebookAction = new ResourcesEbookPageAction(this.page);

});

// After Hook
After(async function (scenario) {
    if (!/Ebook\.feature/i.test(scenario.pickle?.uri || '')) {
        return;
    }

    // Close browser
    if (this.browser) {
        await this.browser.close();
    }

});
