class DashboardPage {
  /**
   * @param {import('@playwright/test').Page} page
   */
  constructor(page) {
    this.page = page;
  }

  attachRuntimeMonitors() {
    const errors = [];
    this.page.on('pageerror', (err) => errors.push(`pageerror: ${err.message}`));
    return errors;
  }

  async goto(path = '/dashboard') {
    const response = await this.page.goto(path, { waitUntil: 'networkidle' });
    await this.page.waitForTimeout(400);
    return response;
  }

  async getBodyText() {
    return await this.page.locator('body').innerText();
  }

  async switchLanguageToUrduIfAvailable() {
    const candidates = [
      this.page.getByRole('button', { name: /urdu|ur|اردو|en|english/i }).first(),
      this.page.locator('[data-testid*="lang"], button[aria-label*="language" i]').first(),
    ];
    for (const loc of candidates) {
      if ((await loc.count()) > 0 && (await loc.isVisible())) {
        await loc.click();
        await this.page.waitForTimeout(300);
        const urOption = this.page.getByText(/urdu|اردو/i).first();
        if ((await urOption.count()) > 0 && (await urOption.isVisible())) {
          await urOption.click();
          await this.page.waitForTimeout(500);
          return true;
        }
      }
    }
    return false;
  }
}

module.exports = { DashboardPage };
