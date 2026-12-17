const { expect } = require('@playwright/test');

const DEFAULT_PASSWORD = process.env.SMS_DEMO_PASSWORD || 'Demo@123';

class LoginPage {
  /**
   * @param {import('@playwright/test').Page} page
   */
  constructor(page) {
    this.page = page;
    this.emailInput = page.locator('input[type="email"], input[name="email"]').first();
    this.passwordInput = page.locator('input[type="password"], input[name="password"]').first();
    this.submitButton = page.locator('button[type="submit"]').first();
  }

  async goto() {
    await this.page.goto('/login', { waitUntil: 'domcontentloaded' });
    await this.emailInput.waitFor({ state: 'visible' });
  }

  async loginAs(email, password = DEFAULT_PASSWORD) {
    await this.goto();
    await this.emailInput.fill(email);
    const pwdVisible = await this.passwordInput.isVisible().catch(() => false);
    if (!pwdVisible) {
      const continueBtn = this.page.locator('button:has-text("Continue"), button[type="submit"]').first();
      await continueBtn.click();
      await this.passwordInput.waitFor({ state: 'visible', timeout: 10000 });
    }
    await this.passwordInput.fill(password);
    await Promise.all([
      this.page.waitForURL((url) => !url.pathname.endsWith('/login'), { timeout: 12000 }).catch(() => {}),
      this.submitButton.click(),
    ]);
    await this.page.waitForLoadState('networkidle').catch(() => {});
    await this.page.waitForTimeout(400);
  }

  async expectStayedOnLogin() {
    expect(this.page.url()).toContain('/login');
  }

  async expectLoggedIn() {
    expect(this.page.url()).not.toContain('/login');
  }
}

module.exports = { LoginPage, DEFAULT_PASSWORD };
