const { Given } = require('@cucumber/cucumber');

Given('the user is on the FirstCry homepage', async function () {
  await this.homeActions.openHomePage();
});
