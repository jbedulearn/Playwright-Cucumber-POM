const FooterPage = require('../PageObject/FooterPage');

class FooterActions {
  constructor(page) {
    this.page = page;
    this.footerPage = new FooterPage(page);
  }

  async openHomePage() {
    await this.page.goto('https://www.edureka.co/', {
      waitUntil: 'domcontentloaded',
      timeout: 45000
    });
  }

  async scrollToFooter() {
    await this.footerPage.footerSection.scrollIntoViewIfNeeded();
    await this.footerPage.getCompanyLink('Contact Us').waitFor({ state: 'visible', timeout: 15000 });
  }

  async navigateToWorkWithUs() {
    await this.scrollToFooter();
    await this.footerPage.getWorkWithUsLink('Become an Instructor')
      .waitFor({ state: 'visible', timeout: 15000 });
    await this.footerPage.getWorkWithUsLink('Hire from Edureka')
      .waitFor({ state: 'visible', timeout: 15000 });
  }

  async isFooterVisible() {
    return this.footerPage.footerSection.isVisible();
  }

  async hasCompanyDetails() {
    const aboutLink = this.footerPage.getCompanyLink('About');
    const contactLink = this.footerPage.getCompanyLink('Contact Us');
    return (await this.footerPage.companyHeading.isVisible())
      && (await aboutLink.isVisible())
      && (await contactLink.isVisible())
      && (await this.footerPage.companyAddress.isVisible());
  }

  async getCompanyLinks() {
    return this.footerPage.companyLinks.evaluateAll((links) => links.map((link) => ({
      name: link.innerText.trim(),
      href: link.href
    })).filter((link) => link.name));
  }

  async clickFooterLink(linkName) {
    const isWorkWithUsLink = ['become an instructor', 'hire from edureka']
      .includes(linkName.toLowerCase());
    const link = isWorkWithUsLink
      ? this.footerPage.getWorkWithUsLink(linkName)
      : this.footerPage.getCompanyLink(linkName);
    await link.waitFor({ state: 'visible', timeout: 15000 });
    const navigation = this.page.waitForNavigation({ waitUntil: 'domcontentloaded' });
    await link.click();
    const response = await navigation;
    return {
      url: this.page.url(),
      title: await this.page.title(),
      status: response ? response.status() : null
    };
  }

  async waitForInstructorForm() {
    await this.footerPage.instructorForm.waitFor({ state: 'visible', timeout: 20000 });
    await this.footerPage.instructorForm.locator('#instructor_first_name')
      .waitFor({ state: 'visible', timeout: 10000 });
    return true;
  }

  async validateInstructorRecord(record) {
    const form = this.footerPage.instructorForm;
    const fields = [
      ['#instructor_first_name', record.firstName],
      ['#instructor_last_name', record.lastName],
      ['#instructor_mobile', record.phone],
      ['#email', record.email],
      ['#instructor_coursename', record.courseName],
      ['#instructor_about', record.aboutCourse],
      ['#instructor_details', record.aboutYou]
    ];

    for (const [selector, value] of fields) {
      await form.locator(selector).fill(value);
    }

    const result = await this.readClientValidation(form);
    return {
      ...result,
      testCase: record.testCase,
      type: record.type,
      expectedResult: record.expectedResult,
      phoneValue: record.phone
    };
  }

  async readClientValidation(form) {
    const isValid = await form.evaluate((element) => element.checkValidity());

    if (!isValid) {
      await form.locator('input[type="submit"]').click();
    }

    const invalidFields = await form.locator(':invalid').evaluateAll((fields) =>
      fields.map((field) => ({
        id: field.id || field.name,
        message: field.validationMessage
      }))
    );

    return {
      isValid,
      invalidFields,
      errorLabels: invalidFields.map((field) => field.message).filter(Boolean)
    };
  }

  async waitForHireForm() {
    await this.footerPage.hireForm.waitFor({ state: 'visible', timeout: 20000 });
    await this.footerPage.hireForm.locator('#job_title')
      .waitFor({ state: 'visible', timeout: 10000 });
    return true;
  }

  async selectHireFormOption(form, selector, value) {
    const select = form.locator(selector);
    const optionText = await select.locator('option').evaluateAll((options, targetValue) => {
      const option = options.find((item) => item.value === targetValue);
      return option ? option.textContent.trim() : null;
    }, value);

    if (!optionText) {
      throw new Error(`Option "${value}" was not found in hire form select "${selector}".`);
    }

    const chosen = select.locator('xpath=following-sibling::div[contains(@class, "chosen-container")]');
    await chosen.locator('.chosen-single').click();
    await chosen.locator('.chosen-search input').fill(optionText);
    await chosen.locator('.chosen-results li.active-result')
      .getByText(optionText, { exact: true })
      .click();
  }

  async fillHireForm({ jobDetails, salaryDetails, locationDetails, contactDetails }) {
    const form = this.footerPage.hireForm;

    if (jobDetails === 'Valid job details') {
      await form.locator('#job_title').fill('QA Automation Engineer');
      await form.locator('#job_description').fill('Hiring for a QA automation role.');
      await form.locator('#candidate_profile').fill('Experience with browser test automation.');
      await this.selectHireFormOption(
        form,
        'select[name="data[Employer][work_exp_range]"]',
        '1-3 years'
      );
    } else if (jobDetails !== 'Empty job details') {
      throw new Error(`Unsupported job details fixture: ${jobDetails}`);
    }

    if (salaryDetails === 'Valid salary') {
      await form.locator('#min_salary').fill('50000');
      await form.locator('#max_salary').fill('80000');
      await this.selectHireFormOption(form, '#currency', 'INR');
    } else if (salaryDetails === 'Invalid salary') {
      await form.locator('#min_salary').fill('Invalid');
      await form.locator('#max_salary').fill('Invalid');
      await this.selectHireFormOption(form, '#currency', 'INR');
    } else {
      throw new Error(`Unsupported salary fixture: ${salaryDetails}`);
    }

    if (locationDetails === 'Valid location') {
      await this.selectHireFormOption(form, '#country', 'IN');
      await form.locator('#city').waitFor({ state: 'visible', timeout: 10000 });
      await form.locator('#city').fill('Pune');
    } else if (locationDetails !== 'Empty location') {
      throw new Error(`Unsupported location fixture: ${locationDetails}`);
    }

    if (contactDetails === 'Valid contact') {
      await form.locator('#company_name').fill('QA Test Company');
      await form.locator('#c_p_first_name').fill('Test');
      await form.locator('#c_p_last_name').fill('Recruiter');
      await form.locator('#c_p_mobile').fill('9999999999');
      await form.locator('#email').fill('qa-recruitment@example.com');
    } else {
      throw new Error(`Unsupported contact fixture: ${contactDetails}`);
    }
  }

  async validateHireForm() {
    return this.readClientValidation(this.footerPage.hireForm);
  }

  async getSocialIconCount() {
    return this.footerPage.socialLinks.count();
  }

  async getSocialIconLinks() {
    return this.footerPage.socialLinks.evaluateAll((links) => links.map((link) => link.href));
  }

  async isCopyrightVisible() {
    return this.footerPage.copyrightNotice.first().isVisible();
  }

  async haveCorrectSocialDestinations() {
    const links = await this.getSocialIconLinks();
    const expected = [
      'https://www.facebook.com/edurekaIN',
      'https://twitter.com/edurekaIN',
      'https://www.linkedin.com/company/edureka',
      'https://www.youtube.com/user/edurekaIN'
    ];
    return expected.every((url) => links.some((link) => link.startsWith(url)));
  }
}

module.exports = FooterActions;
