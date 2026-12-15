const HomePageBannerPage = require('../PageObject/HomePageBannerPage');

class HomePageBannerActions {
  constructor(page) {
    this.page = page;
    this.bannerPage = new HomePageBannerPage(page);
  }

  async openHomePage() {
    await this.page.goto('https://www.edureka.co/', {
      waitUntil: 'domcontentloaded',
      timeout: 45000
    });
    await this.bannerPage.banner.waitFor({ state: 'visible', timeout: 30000 });
  }

  async isBannerVisible() {
    return this.bannerPage.banner.isVisible();
  }

  async getActiveBannerImages() {
    await this.page.waitForFunction(() => {
      const banner = document.querySelector('div[class*="topbannerswiper_topBanner"]');
      if (!banner) return false;

      const images = Array.from(banner.querySelectorAll('.swiper-slide-active img'));
      return images.length > 0 && images.every((image) => image.complete);
    }, null, { timeout: 15000 });

    return this.bannerPage.activeBannerImages.evaluateAll((images) => images.map((image) => ({
      src: image.currentSrc || image.src,
      loaded: image.complete && image.naturalWidth > 0
    })));
  }

  async getBannerText() {
    return (await this.bannerPage.banner.innerText()).trim();
  }

  async getVisiblePromotionSections() {
    return this.bannerPage.promotionHeadings.evaluateAll((headings) => headings
      .filter((heading) => {
        const rect = heading.getBoundingClientRect();
        return rect.width > 0 && rect.height > 0 && getComputedStyle(heading).visibility !== 'hidden';
      })
      .map((heading) => heading.textContent.trim())
      .filter(Boolean));
  }

  async getBannerButtons() {
    return this.bannerPage.bannerButtons.evaluateAll((links) => links.map((link) => ({
      text: link.innerText.trim(),
      href: link.href
    })).filter((link) => link.text));
  }

  async getBannerContentLayout() {
    await this.bannerPage.activeBannerImages.first().waitFor({ state: 'attached', timeout: 15000 });
    return this.bannerPage.banner.evaluate((banner) => {
      const bannerRect = banner.getBoundingClientRect();
      const images = [...banner.querySelectorAll('.swiper-slide-active img')]
        .filter((image) => {
          const rect = image.getBoundingClientRect();
          return rect.width > 0 && rect.height > 0 && getComputedStyle(image).visibility !== 'hidden';
        })
        .map((image) => ({ element: image, kind: 'image' }));
      const buttons = [...banner.querySelectorAll('a[href]')]
        .filter((link) => {
          const rect = link.getBoundingClientRect();
          return link.innerText.trim()
            && rect.width > 0
            && rect.height > 0
            && getComputedStyle(link).visibility !== 'hidden';
        })
        .map((link) => ({ element: link, kind: 'button' }));

      return [...images, ...buttons].map(({ element, kind }) => {
        const rect = element.getBoundingClientRect();
        return {
          kind,
          left: rect.left - bannerRect.left,
          right: rect.right - bannerRect.left,
          top: rect.top - bannerRect.top,
          bottom: rect.bottom - bannerRect.top,
          width: rect.width,
          height: rect.height,
          bannerWidth: bannerRect.width,
          bannerHeight: bannerRect.height
        };
      });
    });
  }

  async clickPromotion(expectedSlug) {
    const link = this.bannerPage.getPromotionButton(expectedSlug);
    await link.waitFor({ state: 'visible', timeout: 15000 });
    await Promise.all([
      this.page.waitForURL((url) => url.pathname.includes(expectedSlug), { timeout: 30000 }),
      link.click()
    ]);
    return {
      url: this.page.url(),
      title: await this.page.title()
    };
  }

}

module.exports = HomePageBannerActions;
