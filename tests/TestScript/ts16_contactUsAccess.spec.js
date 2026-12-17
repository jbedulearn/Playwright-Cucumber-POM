const { test, expect } = require('@playwright/test');
const ContactUsAccessPageActions = require('../PageAction/ContactUs/ContactUsAccessPageActions');
const { getTestDataById, getJsonValue } = require('../../utils/ContactUsDataReader');

const JSON_DATA_PATH = 'tests/TestData/contactData.json';
const EXCEL_DATA_PATH = 'tests/TestData/contactTestData.xlsx';

test.describe('TS_16: Contact Us Option Visibility and Access', () => {
  test('TC_151-157: Verify Contact Us link access, page load, heading, and layout', async ({ page }) => {
    const accessPage = new ContactUsAccessPageActions(page);
    const homeUrl = getJsonValue(JSON_DATA_PATH, 'urls.homeUrl');
    const expected = getTestDataById(EXCEL_DATA_PATH, 'ContactInfo', 'TS16_Page');

    await accessPage.openHomePage(homeUrl);
    const linkState = await accessPage.getContactUsLinkState();
    expect(linkState.visible).toBe(true);
    expect(linkState.enabled).toBe(true);

    await accessPage.openContactUsFromFooter();
    const overview = await accessPage.getPageOverview();
    expect(overview.url.toLowerCase()).toContain(expected.expectedUrlPart.toLowerCase());
    expect(overview.title).toContain(expected.expectedTitle);
    expect(overview.heading).toContain(expected.expectedHeading);

    expect(await accessPage.isLayoutAligned()).toBe(true);
  });

  test('TC_158-159: Verify Contact Us link does not lead to a broken URL or blank screen', async ({ page }) => {
    const accessPage = new ContactUsAccessPageActions(page);
    const homeUrl = getJsonValue(JSON_DATA_PATH, 'urls.homeUrl');

    await accessPage.openHomePage(homeUrl);
    await accessPage.goToContactUs();

    const overview = await accessPage.getPageOverview();
    expect(overview.bodyLength).toBeGreaterThan(100);
    expect(overview.url).toMatch(/contact-us/i);
    expect(overview.title).not.toMatch(/404|page not found/i);
  });

  test('TC_160: Verify Contact Us navigation fails gracefully when network is offline', async ({ page }) => {
    const accessPage = new ContactUsAccessPageActions(page);
    const contactUsUrl = getJsonValue(JSON_DATA_PATH, 'urls.contactUsUrl');

    const offlineResult = await accessPage.openWhileOffline(contactUsUrl);
    expect(offlineResult.failed).toBe(true);
    expect(await accessPage.isEnquiryFormVisible()).toBe(false);
  });
});
