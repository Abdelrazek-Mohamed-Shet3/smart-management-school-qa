const { test, expect } = require('@playwright/test');
const { DemoPortalPage } = require('../pages/DemoPortalPage');
const { LoginPage } = require('../pages/LoginPage');

test.describe('Module 01: Auth & Multi-Institution Demo Portal', () => {
  test('TC-E2E-01 [SMS-T1/T25] /demo renders all 4 institutions and switches tabs', async ({ page }) => {
    const demo = new DemoPortalPage(page);
    await demo.goto();
    await demo.verifyAllCampusesVisible();
    await demo.selectCampus('National Sciences University');
    const body = await page.locator('body').innerText();
    expect(body).toMatch(/university|semester|department|school\.management|demo/i);
  });

  test('TC-E2E-02 [SMS-T27] Admin role login from /login lands cleanly on /dashboard', async ({ page }) => {
    const login = new LoginPage(page);
    await login.loginAs('school.management@demo.test');
    await login.expectLoggedIn();
    expect(page.url()).toMatch(/\/dashboard/);
  });

  test('TC-E2E-03 [SMS-T35] Invalid password on /login rejects authentication cleanly', async ({ page }) => {
    const login = new LoginPage(page);
    await login.loginAs('school.management@demo.test', 'WrongPass@999');
    await login.expectStayedOnLogin();
  });

  test('TC-E2E-04 [SMS-T39] Unauthenticated browser visits redirect to /login', async ({ page }) => {
    for (const route of ['/dashboard', '/staff', '/payroll-batches', '/settings', '/finance/dashboard']) {
      await page.goto(route, { waitUntil: 'domcontentloaded' });
      expect(page.url(), `Route ${route} failed to redirect unauthenticated user`).toContain('/login');
    }
  });

  test('TC-E2E-05 [SMS-8 BUG] /demo sticky header keeps opaque background on scroll (450px)', async ({ page }) => {
    const demo = new DemoPortalPage(page);
    await demo.goto();
    const geom = await demo.getHeaderGeometryOnScroll(450);
    expect(geom, 'Sticky header/nav element should exist').not.toBeNull();
    expect(geom.bg, '[SMS-8 BUG] Sticky header loses opaque background on scroll').not.toBe('rgba(0, 0, 0, 0)');
  });
});
