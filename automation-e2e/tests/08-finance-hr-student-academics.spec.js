const { test, expect } = require('@playwright/test');
const { LoginPage } = require('../pages/LoginPage');

test.describe('Modules 03-06 & 11 (Batches 1-4): Finance, HR, Student, Public & University', () => {
  test('TC-E2E-41 [SMS-22 BUG] /finance/reports Cash in Hand balance must not be negative', async ({ page }) => {
    const login = new LoginPage(page);
    await login.loginAs('school.management@demo.test');
    await page.goto('/finance/reports', { waitUntil: 'networkidle' });
    const txt = await page.locator('body').innerText();
    expect(
      !/-373,200/.test(txt),
      '[SMS-22 BUG] /finance/reports displays negative Cash in Hand (Rs. -373,200)'
    ).toBeTruthy();
  });

  test('TC-E2E-42 [SMS-24 BUG] Cash/Bank Book report must default to Cash/Bank account instead of Fixed Asset 101-1-1', async ({ page }) => {
    const login = new LoginPage(page);
    await login.loginAs('school.management@demo.test');
    await page.goto('/finance/reports?report=cash-bank', { waitUntil: 'networkidle' });
    const txt = await page.locator('body').innerText();
    expect(
      !/101-1-1\s*—\s*Furniture & Equipment/i.test(txt),
      '[SMS-24 BUG] Cash/Bank Book defaults to Fixed Asset account 101-1-1 Furniture & Equipment'
    ).toBeTruthy();
  });

  test('TC-E2E-43 [SMS-49 BUG] /leave-teacher must filter strictly to Teachers and exclude Staff Fatima Noor', async ({ page }) => {
    const login = new LoginPage(page);
    await login.loginAs('school.management@demo.test');
    await page.goto('/leave-teacher', { waitUntil: 'networkidle' });
    const txt = await page.locator('body').innerText();
    expect(
      !/Fatima Noor/i.test(txt),
      '[SMS-49 BUG] /leave-teacher exposes Staff member Fatima Noor in Teacher Leaves table'
    ).toBeTruthy();
  });

  test('TC-E2E-44 [SMS-65 BUG] /staffAttendance provides date picker and attendance controls', async ({ page }) => {
    const login = new LoginPage(page);
    await login.loginAs('school.management@demo.test');
    await page.goto('/staffAttendance', { waitUntil: 'networkidle' });
    const dateControls = await page.locator('input[type="date"], select').count();
    expect(
      dateControls,
      '[SMS-65 BUG] /staffAttendance lacks date picker or filter controls'
    ).toBeGreaterThan(0);
  });

  test('TC-E2E-45 [SMS-25 BUG] /students/id-cards blocks empty submission cleanly', async ({ page }) => {
    const login = new LoginPage(page);
    await login.loginAs('school.management@demo.test');
    await page.goto('/students/id-cards', { waitUntil: 'networkidle' });
    const selectReq = await page.locator('select').first().getAttribute('required');
    expect(
      selectReq,
      '[SMS-25 BUG] /students/id-cards Class select lacks required validation allowing empty PDF submit'
    ).not.toBeNull();
  });

  test('TC-E2E-46 [SMS-88 BUG] Public /pricing route returns HTTP 200', async ({ page }) => {
    const resp = await page.goto('/pricing', { waitUntil: 'domcontentloaded' });
    const status = resp ? resp.status() : 0;
    expect(status, `[SMS-88 BUG] Public /pricing returned HTTP ${status}`).toBe(200);
  });

  test('TC-E2E-47 [SMS-T269] College campus Admin logs in cleanly with HTTP 200', async ({ page }) => {
    const login = new LoginPage(page);
    await login.loginAs('college.management@demo.test');
    await login.expectLoggedIn();
    const r = await page.goto('/dashboard', { waitUntil: 'domcontentloaded' });
    expect(r?.status()).toBe(200);
  });

  test('TC-E2E-48 [SMS-86 BUG] Unified Institute (composite.management) accesses /academic-semesters with HTTP 200', async ({ page }) => {
    const login = new LoginPage(page);
    await login.loginAs('composite.management@demo.test');
    const r = await page.goto('/academic-semesters', { waitUntil: 'domcontentloaded' });
    const status = r ? r.status() : 0;
    expect(status, `[SMS-86 BUG] Unified Institute returned HTTP ${status} on /academic-semesters`).toBe(200);
  });
});
