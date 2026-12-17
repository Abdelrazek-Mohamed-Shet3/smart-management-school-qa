const { expect } = require('@playwright/test');

class DemoPortalPage {
  /**
   * @param {import('@playwright/test').Page} page
   */
  constructor(page) {
    this.page = page;
    this.campuses = [
      'Bright Future Public School',
      'City Degree College',
      'National Sciences University',
      'Unified Institute of Technology',
    ];
  }

  async goto() {
    await this.page.goto('/demo', { waitUntil: 'networkidle' });
  }

  async verifyAllCampusesVisible() {
    const bodyText = await this.page.locator('body').innerText();
    for (const campus of this.campuses) {
      expect(bodyText, `Missing campus tab/card: ${campus}`).toContain(campus);
    }
  }

  async selectCampus(campusName) {
    const btn = this.page.getByRole('button', { name: new RegExp(campusName, 'i') }).first();
    if (await btn.isVisible()) {
      await btn.click();
    } else {
      await this.page.getByText(campusName, { exact: false }).first().click();
    }
  }

  async getHeaderGeometryOnScroll(scrollY = 450) {
    await this.page.evaluate((y) => window.scrollTo(0, y), scrollY);
    await this.page.waitForTimeout(300);
    return await this.page.evaluate(() => {
      const hdr = document.querySelector('header, nav');
      if (!hdr) return null;
      const style = window.getComputedStyle(hdr);
      const rect = hdr.getBoundingClientRect();
      return {
        bg: style.backgroundColor,
        top: rect.top,
        height: rect.height,
      };
    });
  }
}

module.exports = { DemoPortalPage };
