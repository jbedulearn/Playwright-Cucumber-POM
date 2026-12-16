const path = require('path');
const { Given } = require('@cucumber/cucumber');

Given('the user loads Excel test data from {string}', function (excelFilePath) {
  this.excelFilePath = path.isAbsolute(excelFilePath)
    ? excelFilePath
    : path.resolve(process.cwd(), excelFilePath);
});

Given('the user is on the FirstCry homepage', async function () {
  await this.homeActions.openHomePage();
});
