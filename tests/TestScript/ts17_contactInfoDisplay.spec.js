const { test, expect } = require('@playwright/test');
const ContactInfoDisplayPageActions = require('../PageAction/ContactUs/ContactInfoDisplayPageActions');
const { getTestDataById, getJsonValue } = require('../../utils/ContactUsDataReader');

const JSON_DATA_PATH = 'tests/TestData/contactData.json';
const EXCEL_DATA_PATH = 'tests/TestData/contactTestData.xlsx';

test.describe('TS_17: Contact Information Display', () => {
  test('TC_161-165,167: Verify company name, address, email, phone, and readability from Excel', async ({ page }) => {
    const infoPage = new ContactInfoDisplayPageActions(page);
    const contactUsUrl = getJsonValue(JSON_DATA_PATH, 'urls.contactUsUrl');
    const expected = getTestDataById(EXCEL_DATA_PATH, 'ContactInfo', 'TS17_Details');

    await infoPage.open(contactUsUrl);
    const summary = await infoPage.getContactInfoSummary();
    expect(summary.companyVisible).toBe(true);
    expect(
      summary.addressText.toLowerCase().includes(expected.officeAddressPart.toLowerCase()) ||
        summary.sectionText.toLowerCase().includes(expected.officeAddressPart.toLowerCase())
    ).toBe(true);

    const emails = await infoPage.getAllDisplayedEmails();
    const phones = await infoPage.getAllDisplayedPhones();
    expect(emails.some((e) => e.text.toLowerCase().includes(expected.officialEmail.toLowerCase()))).toBe(true);
    expect(phones.some((p) => p.text.includes(expected.officialPhone))).toBe(true);
    expect(await infoPage.isContactInfoReadable()).toBe(true);
  });

  test('TC_166: Verify Google Maps office location link is valid', async ({ page }) => {
    const infoPage = new ContactInfoDisplayPageActions(page);
    const contactUsUrl = getJsonValue(JSON_DATA_PATH, 'urls.contactUsUrl');
    const expected = getTestDataById(EXCEL_DATA_PATH, 'ContactInfo', 'TS17_Details');

    await infoPage.open(contactUsUrl);
    const mapLink = await infoPage.getGoogleMapsLinkDetails();
    expect(mapLink.visible).toBe(true);
    expect(mapLink.href).toContain(expected.mapUrlPart);
    expect(mapLink.target).toBe('_blank');
  });

  test('TC_168-170: Verify displayed contact details have no invalid formats or broken links', async ({ page }) => {
    const infoPage = new ContactInfoDisplayPageActions(page);
    const contactUsUrl = getJsonValue(JSON_DATA_PATH, 'urls.contactUsUrl');

    await infoPage.open(contactUsUrl);
    const emails = await infoPage.getAllDisplayedEmails();
    const phones = await infoPage.getAllDisplayedPhones();

    expect(emails.length).toBeGreaterThan(0);
    expect(phones.length).toBeGreaterThan(0);

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    for (const item of emails) {
      expect(emailRegex.test(item.text)).toBe(true);
    }
    for (const item of phones) {
      expect(item.text.replace(/\D/g, '').length).toBeGreaterThanOrEqual(10);
    }
    for (const item of [...emails, ...phones]) {
      expect(item.text.length).toBeGreaterThan(0);
      expect(item.href.length).toBeGreaterThan(0);
    }
  });
});
