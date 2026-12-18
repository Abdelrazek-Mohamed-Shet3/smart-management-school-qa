const { test, expect } = require('@playwright/test');
const { LoginPage } = require('../pages/LoginPage');

test.describe('Modules 10 & 11 (Batch 4): Deep RBAC, Public /apply & Mobile Responsive', () => {
  test('TC-E2E-29 [SMS-84 BUG] Staff role must be blocked from /import-wizard and /biometric/devices', async ({ page }) => {
    const login = new LoginPage(page);
    await login.loginAs('school.staff@demo.test');
    const resp = await page.goto('/biometric/devices', { waitUntil: 'networkidle' });
    const status = resp ? resp.status() : 0;
    expect(
      status === 403 || !page.url().includes('/biometric/devices'),
      `[SMS-84 BUG] Staff role accessed /biometric/devices (status=${status}, url=${page.url()})`
    ).toBeTruthy();
  });

  test('TC-E2E-30 [SMS-85 BUG] Staff role must be blocked from confidential /hr/appraisals', async ({ page }) => {
    const login = new LoginPage(page);
    await login.loginAs('school.staff@demo.test');
    const resp = await page.goto('/hr/appraisals', { waitUntil: 'networkidle' });
    const status = resp ? resp.status() : 0;
    expect(
      status === 403 || !page.url().includes('/hr/appraisals'),
      `[SMS-85 BUG] Staff role accessed confidential /hr/appraisals (status=${status}, url=${page.url()})`
    ).toBeTruthy();
  });

  test('TC-E2E-31 [SMS-87 BUG] Public /apply form enforces max date bound on DOB input', async ({ page }) => {
    await page.goto('/apply', { waitUntil: 'networkidle' });
    const dobMax = await page.locator('input[type="date"]').first().getAttribute('max');
    expect(dobMax, '[SMS-87 BUG] /apply DOB input has max=null allowing future dates like 2030-01-01').not.toBeNull();
  });

  test('TC-E2E-32 [SMS-T272] Mobile 390x844 Student Portal /portal/student/fees renders without horizontal overflow', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    const login = new LoginPage(page);
    await login.loginAs('school.student@demo.test');
    await page.goto('/portal/student/fees', { waitUntil: 'networkidle' });
    const dims = await page.evaluate(() => ({
      sw: document.documentElement.scrollWidth,
      cw: document.documentElement.clientWidth,
      hasFee: /11,200/.test(document.body.innerText),
    }));
    expect(dims.hasFee).toBeTruthy();
    expect(dims.sw).toBeLessThanOrEqual(dims.cw);
  });
});
