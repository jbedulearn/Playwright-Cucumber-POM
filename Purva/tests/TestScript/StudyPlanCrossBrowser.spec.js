const path = require('path');
const { test, expect } = require('@playwright/test');
const BrowserUtility = require('../BaseClass/BrowserUtility');
const StudyPlanPageAction = require('../PageAction/StudyPlanPageAction');
const UserDetailsPageAction = require('../PageAction/UserDetailsPageAction');

test.describe('Study Plan Cross-Browser Validation', () => {
  test('Check error when end time is earlier than start time', async ({ page }, testInfo) => {
    const spAction = new StudyPlanPageAction(page);

    try {
      await spAction.openMyProfile();
    } catch {
      const userAction = new UserDetailsPageAction(page);
      await userAction.openApp();
      await userAction.login('purvawork123@gmail.com', 'Work@123');
      await spAction.openMyProfile();
    }

    await spAction.clickStudyPlanEdit();
    await spAction.keepSingleStudyRow();
    await spAction.setStudyRow(0, 'Tuesday', '10:00 AM', '08:00 AM');
    await spAction.clickSaveAndContinue();

    const errorLocator = spAction.po.getIntervalError('Invalid Start and End Intervals. check for Tuesday');
    await expect(errorLocator).toBeVisible({ timeout: 10000 });
    expect(page.url().toLowerCase()).toContain('studyplans');

    const shotDir = BrowserUtility.ensureDatedDir(
      path.join(__dirname, '../../screenshots'),
      'negative',
      'StudyPlan'
    );
    await page.screenshot({
      path: path.join(shotDir, `playwright_StudyPlan_${testInfo.project.name}.png`),
      timeout: 10000
    });
  });

  // Save video recording for each browser into recordings/<DD MMM YYYY>/negative/ folder
  test.afterEach(async ({ page }, testInfo) => {
    const video = page.video();
    await page.close().catch(() => {});
    if (video) {
      const recDir = BrowserUtility.ensureRecordingDir(path.join(__dirname, '../../recordings'), 'negative');
      await video.saveAs(path.join(recDir, `playwright_StudyPlan_${testInfo.project.name}.webm`)).catch(() => {});
    }
  });
});
