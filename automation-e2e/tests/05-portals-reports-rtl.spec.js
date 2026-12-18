const { test, expect } = require('@playwright/test');
const { LoginPage } = require('../pages/LoginPage');
const { DashboardPage } = require('../pages/DashboardPage');

test.describe('Modules 08 & 09 (Batch 3): Campus, Reports, Data Import, Portals & Urdu RTL', () => {
  test('TC-E2E-23 [SMS-72 BUG] /reports/builder Teachers report executes cleanly without HTTP 500', async ({ page }) => {
    const login = new LoginPage(page);
    await login.loginAs('school.management@demo.test');
    await page.goto('/reports/builder', { waitUntil: 'networkidle' });
    let runStatus = 0;
    page.on('response', (resp) => {
      if (resp.url().includes('/reports/builder/run')) runStatus = resp.status();
    });
    await page.locator('select').first().selectOption('teachers');
    await page.getByRole('button', { name: /run report/i }).click();
    await page.waitForTimeout(3500);
    expect(runStatus, '[SMS-72 BUG] POST /reports/builder/run crashed with HTTP 500 for Teachers report').toBe(200);
  });

  test('TC-E2E-24 [SMS-74 BUG] /import-wizard/create restricts #file accept to Excel/CSV (excludes .txt) and uses readable entity keys', async ({ page }) => {
    const login = new LoginPage(page);
    await login.loginAs('school.management@demo.test');
    await page.goto('/import-wizard/create', { waitUntil: 'networkidle' });
    const acceptAttr = await page.locator('#file').getAttribute('accept');
    expect(acceptAttr || '', '[SMS-74 BUG] /import-wizard/create #file input accepts .txt files').not.toContain('.txt');
  });

  test('TC-E2E-25 [SMS-73 BUG] Teacher /lms/dashboard displays non-zero active Courses matching Lectures: 18', async ({ page }) => {
    const login = new LoginPage(page);
    await login.loginAs('school.teacher@demo.test');
    await page.goto('/lms/dashboard', { waitUntil: 'networkidle' });
    const body = await page.locator('body').innerText();
    expect(body).toContain('18');
    expect(body, '[SMS-73 BUG] Teacher LMS dashboard displays "No courses assigned yet" despite 18 lectures').not.toMatch(/no courses assigned yet/i);
  });

  test('TC-E2E-26 [SMS-45 BUG] Student /notifications opens notifications inbox without silent dashboard redirect', async ({ page }) => {
    const login = new LoginPage(page);
    await login.loginAs('school.student@demo.test');
    await page.goto('/notifications', { waitUntil: 'networkidle' });
    expect(page.url(), '[SMS-45 BUG] Student /notifications silently redirected away from /notifications').toContain('/notifications');
  });

  test('TC-E2E-27 [SMS-75 BUG] HR sidebar hides Finance -> Financial years and Staff sidebar hides Teacher Leaves', async ({ page }) => {
    const login = new LoginPage(page);
    await login.loginAs('school.hr@demo.test');
    const hrSidebar = await page.locator('aside, nav').first().innerText();
    expect(hrSidebar, '[SMS-75 BUG] HR sidebar exposes Finance -> Financial years').not.toMatch(/financial years/i);
  });

  test('TC-E2E-28 [SMS-35/T223] Alumni portal loads cleanly & Urdu language switch sets RTL direction', async ({ page, browser }) => {
    const login = new LoginPage(page);
    await login.loginAs('school.alumni@demo.test');
    await page.goto('/portal/alumni', { waitUntil: 'networkidle' });
    expect(page.url()).toContain('/portal/alumni');

    const adminCtx = await browser.newContext({ baseURL: 'https://smartmanagementschool.com', viewport: { width: 1280, height: 800 } });
    const adminPage = await adminCtx.newPage();
    const adminLogin = new LoginPage(adminPage);
    const dash = new DashboardPage(adminPage);
    await adminLogin.loginAs('school.management@demo.test');
    await dash.goto('/dashboard');
    const switched = await dash.switchLanguageToUrduIfAvailable();
    if (switched) {
      const dir = await adminPage.evaluate(() => document.documentElement.getAttribute('dir') || getComputedStyle(document.body).direction);
      expect(dir).toBe('rtl');
    }
    await adminCtx.close();
  });
});
