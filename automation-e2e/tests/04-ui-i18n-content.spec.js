const { test, expect } = require('@playwright/test');
const { LoginPage } = require('../pages/LoginPage');
const { DashboardPage } = require('../pages/DashboardPage');

test.describe('Modules 02 & 11: UI Quality, Localization RTL, Content & Console Health', () => {
  test('TC-E2E-19 [SMS-9 BUG] Admin Dashboard renders clean KPI labels without raw app.staff translation key', async ({ page }) => {
    const login = new LoginPage(page);
    await login.loginAs('school.management@demo.test');
    const dash = new DashboardPage(page);
    await dash.goto('/dashboard');
    const text = await dash.getBodyText();
    expect(text, '[SMS-9 BUG] Raw translation key "app.staff" visible on Admin Dashboard KPI card').not.toContain('app.staff');
  });

  test('TC-E2E-20 [SMS-46 BUG] Public /faqs page matches Smart Management School branding', async ({ page }) => {
    await page.goto('/faqs', { waitUntil: 'networkidle' });
    const body = await page.locator('body').innerText();
    expect(body, '[SMS-46 BUG] /faqs still leaks legacy product branding "EduManage"').not.toContain('EduManage');
  });

  test('TC-E2E-21 [SMS-23 BUG] Admin /notices page contains no Indonesian Bank BCA phishing spam', async ({ page }) => {
    const login = new LoginPage(page);
    await login.loginAs('school.management@demo.test');
    await page.goto('/notices', { waitUntil: 'networkidle' });
    const body = await page.locator('body').innerText();
    expect(body, '[SMS-23 BUG] Live Bank BCA phishing spam text rendered on /notices').not.toContain('Bank BCA');
  });

  test('TC-E2E-22 Admin Dashboard loads with zero uncaught JS runtime pageerrors', async ({ page }) => {
    const dash = new DashboardPage(page);
    const errors = dash.attachRuntimeMonitors();
    const login = new LoginPage(page);
    await login.loginAs('school.management@demo.test');
    await dash.goto('/dashboard');
    await dash.goto('/students');
    await dash.goto('/finance/dashboard');
    expect(errors, `Uncaught browser JS pageerrors: ${errors.join(' | ')}`).toEqual([]);
  });
});
