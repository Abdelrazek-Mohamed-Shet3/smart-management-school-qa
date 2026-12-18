const { test, expect } = require('@playwright/test');
const { LoginPage } = require('../pages/LoginPage');

test.describe('Modules 08 & 09 (Batch 3): Campus, Reports, Biometric, Import & Portals', () => {
  test('TC-E2E-33 [SMS-72 BUG] Custom Report Builder Teachers entity must return HTTP 200', async ({ page }) => {
    const login = new LoginPage(page);
    await login.loginAs('school.management@demo.test');
    await page.goto('/reports/builder', { waitUntil: 'networkidle' });
    const status = await page.evaluate(async () => {
      const token = document.querySelector('meta[name="csrf-token"]')?.getAttribute('content') || '';
      const fd = new URLSearchParams({ _token: token, entity: 'teachers', format: 'html' });
      const res = await fetch('/reports/builder/run', { method: 'POST', body: fd });
      return res.status;
    });
    expect(status, `[SMS-72 BUG] /reports/builder/run for Teachers returned HTTP ${status}`).toBe(200);
  });

  test('TC-E2E-34 [SMS-73 BUG] Teacher LMS /lms/courses displays assigned courses (>0)', async ({ page }) => {
    const login = new LoginPage(page);
    await login.loginAs('school.teacher@demo.test');
    await page.goto('/lms/courses', { waitUntil: 'networkidle' });
    const txt = await page.locator('body').innerText();
    expect(
      !/0 course\(s\)/i.test(txt),
      '[SMS-73 BUG] Teacher /lms/courses shows 0 course(s) even though courses exist'
    ).toBeTruthy();
  });

  test('TC-E2E-35 [SMS-74 BUG] /biometric/devices/create rejects invalid IP address', async ({ page }) => {
    const login = new LoginPage(page);
    await login.loginAs('school.management@demo.test');
    await page.goto('/biometric/devices/create', { waitUntil: 'networkidle' });
    const ipInput = page.locator('input[name*="ip"], input[placeholder*="IP"]').first();
    const pattern = await ipInput.getAttribute('pattern');
    const type = await ipInput.getAttribute('type');
    expect(
      Boolean(pattern) || type === 'url',
      '[SMS-74 BUG] /biometric/devices/create IP field lacks client-side IP validation pattern'
    ).toBeTruthy();
  });

  test('TC-E2E-36 [SMS-T195] /import-wizard/create restricts file input extensions', async ({ page }) => {
    const login = new LoginPage(page);
    await login.loginAs('school.management@demo.test');
    await page.goto('/import-wizard/create', { waitUntil: 'networkidle' });
    const accept = await page.locator('input[type="file"]').first().getAttribute('accept');
    expect(accept).toContain('.xlsx');
    expect(accept).toContain('.csv');
  });

  test('TC-E2E-37 [SMS-78 BUG] /notification-settings renders human-readable labels instead of raw snake_case keys', async ({ page }) => {
    const login = new LoginPage(page);
    await login.loginAs('school.management@demo.test');
    await page.goto('/notification-settings', { waitUntil: 'networkidle' });
    const txt = await page.locator('body').innerText();
    expect(
      !/student_leave/i.test(txt),
      '[SMS-78 BUG] /notification-settings exposes raw snake_case key "student_leave"'
    ).toBeTruthy();
  });

  test('TC-E2E-38 [SMS-77 BUG] /scholarships/create enforces max=100 on percentage field', async ({ page }) => {
    const login = new LoginPage(page);
    await login.loginAs('school.management@demo.test');
    await page.goto('/scholarships/create', { waitUntil: 'networkidle' });
    const maxAttr = await page.locator('input[name*="percent"], input[name*="value"], input[type="number"]').first().getAttribute('max');
    expect(maxAttr, '[SMS-77 BUG] /scholarships/create percentage input lacks max="100"').toBe('100');
  });

  test('TC-E2E-39 [SMS-T205] /notices and /transport/routes load cleanly with HTTP 200 for Admin', async ({ page }) => {
    const login = new LoginPage(page);
    await login.loginAs('school.management@demo.test');
    const r1 = await page.goto('/notices', { waitUntil: 'domcontentloaded' });
    expect(r1?.status()).toBe(200);
    const r2 = await page.goto('/transport/routes', { waitUntil: 'domcontentloaded' });
    expect(r2?.status()).toBe(200);
  });

  test('TC-E2E-40 [SMS-76 BUG] Teacher /attendance on Public School must not display university Semester labels', async ({ page }) => {
    const login = new LoginPage(page);
    await login.loginAs('school.teacher@demo.test');
    await page.goto('/attendance', { waitUntil: 'networkidle' });
    const txt = await page.locator('body').innerText();
    expect(
      !/1st Semester|Program/i.test(txt),
      '[SMS-76 BUG] Teacher /attendance on Bright Future Public School shows university Program/Semester labels'
    ).toBeTruthy();
  });
});
