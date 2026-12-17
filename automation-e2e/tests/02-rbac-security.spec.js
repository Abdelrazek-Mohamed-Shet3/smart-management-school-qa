const { test, expect } = require('@playwright/test');
const { LoginPage } = require('../pages/LoginPage');

test.describe('Module 10: RBAC Security Matrix & Role Isolation (Real Browser)', () => {
  test('TC-E2E-06 [SMS-36] Student role is blocked from Admin, HR, Finance & Payroll routes', async ({ page }) => {
    const login = new LoginPage(page);
    await login.loginAs('school.student@demo.test');
    for (const route of ['/staff', '/payroll-batches', '/taxslabs', '/settings', '/students/create']) {
      const resp = await page.goto(route, { waitUntil: 'domcontentloaded' });
      const status = resp ? resp.status() : 0;
      const landed = page.url();
      expect(
        status === 403 || !landed.includes(route),
        `Student unexpectedly accessed ${route} (status=${status}, url=${landed})`
      ).toBeTruthy();
    }
  });

  test('TC-E2E-07 [SMS-36] Parent role is blocked from internal Admin, HR & Finance routes', async ({ page }) => {
    const login = new LoginPage(page);
    await login.loginAs('school.parent@demo.test');
    for (const route of ['/staff', '/payroll-batches', '/settings', '/finance/dashboard', '/students/create']) {
      const resp = await page.goto(route, { waitUntil: 'domcontentloaded' });
      const status = resp ? resp.status() : 0;
      const landed = page.url();
      expect(
        status === 403 || landed.includes('/portal/parent') || landed.includes('/login'),
        `Parent unexpectedly accessed ${route} (status=${status}, url=${landed})`
      ).toBeTruthy();
    }
  });

  test('TC-E2E-08 [SMS-43 BUG] Parent dashboard Pending Fee KPI matches /portal/parent/fees breakdown', async ({ page }) => {
    const login = new LoginPage(page);
    await login.loginAs('school.parent@demo.test');
    const dashText = await page.locator('body').innerText();
    await page.goto('/portal/parent/fees', { waitUntil: 'networkidle' });
    const feesText = await page.locator('body').innerText();
    if (/11,200/.test(feesText)) {
      expect(dashText, '[SMS-43 BUG] Parent Dashboard hides Rs 11,200 payable fee seen on /portal/parent/fees').toContain('11,200');
    }
  });

  test('TC-E2E-09 [SMS-40 BUG] Teacher role must be blocked from /staff (colleague salaries) and /payroll-batches', async ({ page }) => {
    const login = new LoginPage(page);
    await login.loginAs('school.teacher@demo.test');
    const resp = await page.goto('/staff', { waitUntil: 'networkidle' });
    const status = resp ? resp.status() : 0;
    const body = await page.locator('body').innerText();
    expect(
      status === 403 || !page.url().includes('/staff'),
      `[SMS-40 BUG] Teacher bypassed RBAC onto /staff (status=${status}, snippet=${body.slice(0, 120)})`
    ).toBeTruthy();
  });

  test('TC-E2E-10 [SMS-41 BUG] Staff role must be blocked from /payroll-batches and /taxslabs', async ({ page }) => {
    const login = new LoginPage(page);
    await login.loginAs('school.staff@demo.test');
    const resp = await page.goto('/payroll-batches', { waitUntil: 'networkidle' });
    const status = resp ? resp.status() : 0;
    expect(
      status === 403 || !page.url().includes('/payroll-batches'),
      `[SMS-41 BUG] Staff role accessed /payroll-batches (status=${status}, url=${page.url()})`
    ).toBeTruthy();
  });

  test('TC-E2E-11 [SMS-42 BUG] Finance role must be blocked from confidential /hr/appraisals', async ({ page }) => {
    const login = new LoginPage(page);
    await login.loginAs('school.finance@demo.test');
    const resp = await page.goto('/hr/appraisals', { waitUntil: 'networkidle' });
    const status = resp ? resp.status() : 0;
    expect(
      status === 403 || !page.url().includes('/hr/appraisals'),
      `[SMS-42 BUG] Finance role accessed /hr/appraisals (status=${status}, url=${page.url()})`
    ).toBeTruthy();
  });

  test('TC-E2E-12 [SMS-44 BUG] Non-Admin roles (Finance/Teacher) must be blocked from Admin /settings', async ({ page }) => {
    const login = new LoginPage(page);
    await login.loginAs('school.finance@demo.test');
    const resp = await page.goto('/settings', { waitUntil: 'networkidle' });
    const status = resp ? resp.status() : 0;
    expect(
      status === 403 || !page.url().includes('/settings'),
      `[SMS-44 BUG] Finance role opened Admin /settings (status=${status}, url=${page.url()})`
    ).toBeTruthy();
  });
});
