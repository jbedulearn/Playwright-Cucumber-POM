// Page Actions for Home Page interactions
const HomePage = require('../PageObject/HomePage');

class HomeActions {
  constructor(page) {
    this.page = page;
    this.homePage = new HomePage(page);
  }

  // Open Edureka homepage
  async openHomePage() {
    await this.page.goto('https://www.edureka.co', {
      waitUntil: 'domcontentloaded',
      timeout: 45000
    });
    await this.homePage.allCoursesLink.waitFor({ state: 'visible', timeout: 30000 });
  }

  // Check if a header menu item is visible
  async isHeaderOptionVisible(optionName) {
    if (optionName.toLowerCase() === 'resources') {
      return await this.homePage.resourcesDropdownBtn.isVisible();
    }
    const link = this.homePage.getHeaderLinkByName(optionName);
    return await link.isVisible();
  }

  // Click a header navigation link by name
  async clickHeaderLink(linkName) {
    const link = this.homePage.getHeaderLinkByName(linkName);
    await link.waitFor({ state: 'visible', timeout: 15000 });
    await link.click();
    await this.page.waitForLoadState('domcontentloaded');
  }

  // Open dropdown menu by clicking or hovering on it
  async openDropdownMenu(menuName) {
    if (menuName.toLowerCase() === 'resources') {
      await this.homePage.resourcesDropdownBtn.waitFor({ state: 'visible', timeout: 15000 });
      await this.homePage.resourcesDropdownBtn.click();
      await this.homePage.resourcesMenuItems.first().waitFor({ state: 'visible', timeout: 10000 });
    } else if (menuName.toLowerCase() === 'categories') {
      await this.homePage.categoriesMenu.hover();
    }
  }

  // Get list of visible options inside Resources dropdown
  async getDropdownOptions() {
    const items = await this.homePage.resourcesMenuItems.allInnerTexts();
    return items.map((text) => text.trim()).filter(Boolean);
  }
}

module.exports = HomeActions;
