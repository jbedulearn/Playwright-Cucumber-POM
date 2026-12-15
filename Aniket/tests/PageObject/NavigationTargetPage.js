// Page Object for navigated destination pages like Corporate Training / Category pages (Page 3)
class NavigationTargetPage {
  constructor(page) {
    this.page = page;

    // XPath locator for main page heading
    this.pageHeading = page.locator('//h1 | //h2').first();

    // CSS locator for body content
    this.pageBody = page.locator('body');

    // ID locator present on corporate training page
    this.corporateForm = page.locator('#bottom-corp-form');
  }
}

module.exports = NavigationTargetPage;
