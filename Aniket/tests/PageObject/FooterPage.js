class FooterPage {
  constructor(page) {
    this.page = page;
    this.footerSection = page.locator('div[class*="footerpartner_about_section"]');
    this.companyLinks = this.footerSection.locator('a');
    this.instructorForm = page.locator('#addinstructor');
    this.hireForm = page.locator('#post_job_form');
    this.socialLinks = page.locator([
      'a[href*="facebook.com/edurekaIN"]',
      'a[href*="twitter.com/edurekaIN"]',
      'a[href*="linkedin.com/company/edureka"]',
      'a[href*="youtube.com/user/edurekaIN"]'
    ].join(','));
    this.copyrightNotice = page.getByText(/©\s*20\d{2}/);
    this.companyAddress = page.getByText('Address:', { exact: false });
    this.companyHeading = this.footerSection.getByText('COMPANY', { exact: true });
  }

  getCompanyLink(linkName) {
    return this.footerSection.getByRole('link', { name: linkName, exact: true });
  }

  getWorkWithUsLink(linkName) {
    const linkPath = linkName.toLowerCase() === 'become an instructor'
      ? '/instructors/add'
      : linkName.toLowerCase() === 'hire from edureka'
        ? '/hire-from-edureka'
        : null;

    if (!linkPath) {
      throw new Error(`Unknown Work With Us link: ${linkName}`);
    }

    return this.footerSection.locator(`a[href$="${linkPath}"]`);
  }
}

module.exports = FooterPage;
