const { test, expect } = require('@playwright/test');
const { LoginPage } = require('../pages/LoginPage');

test.describe('Modules 03-07: Live Browser Form Controls, Validation & Error Handling', () => {
  test('TC-E2E-13 [SMS-61 BUG] /students XSS search probe returns safe empty table instead of 403 overlay', async ({ page }) => {
    const login = new LoginPage(page);
    await login.loginAs('school.management@demo.test');
    const resp = await page.goto('/students?search=%3Cscript%3Ealert(1)%3C%2Fscript%3E', {
      waitUntil: 'networkidle',
    });
    const status = resp ? resp.status() : 0;
    const body = await page.locator('body').innerText();
    expect(status, '[SMS-61 BUG] XSS search probe on /students returned HTTP 403 Forbidden modal').toBe(200);
    expect(body).not.toMatch(/403\s*forbidden/i);
  });

  test('TC-E2E-14 [SMS-60 BUG] /results/exams/2 marks input enforces upper bound <= 100', async ({ page }) => {
    const login = new LoginPage(page);
    await login.loginAs('school.management@demo.test');
    await page.goto('/results/exams/2', { waitUntil: 'networkidle' });
    const totalInput = page.locator('#total, input[name="total"], input[placeholder*="mark" i]').first();
    if ((await totalInput.count()) > 0 && (await totalInput.isVisible())) {
      const maxAttr = await totalInput.getAttribute('max');
      expect(
        maxAttr && Number(maxAttr) <= 100,
        `[SMS-60 BUG] Exam marks input #total lacks max<=100 attribute (max=${maxAttr})`
      ).toBeTruthy();
    } else {
      const html = await page.content();
      expect(html).not.toContain('"total":150');
    }
  });

  test('TC-E2E-15 [SMS-20] /taxslabs/create enforces numeric min=0 and range attributes', async ({ page }) => {
    const login = new LoginPage(page);
    await login.loginAs('school.management@demo.test');
    const resp = await page.goto('/taxslabs/create', { waitUntil: 'networkidle' });
    expect(resp.status()).toBe(200);
    const numInputs = page.locator('input[type="number"]');
    const count = await numInputs.count();
    expect(count).toBeGreaterThan(0);
    const mins = [];
    for (let i = 0; i < count; i++) {
      mins.push(await numInputs.nth(i).getAttribute('min'));
    }
    expect(
      mins.every((m) => m !== null && Number(m) >= 0),
      `[SMS-20 BUG] Tax Slabs numeric inputs missing min>=0 HTML bounds (mins=${JSON.stringify(mins)})`
    ).toBeTruthy();
  });

  test('TC-E2E-16 [SMS-65 BUG] /staffAttendance exposes date picker & attendance action controls', async ({ page }) => {
    const login = new LoginPage(page);
    await login.loginAs('school.management@demo.test');
    await page.goto('/staffAttendance', { waitUntil: 'networkidle' });
    const dateControls = await page.locator('input[type="date"], input[placeholder*="date" i], select').count();
    expect(
      dateControls,
      '[SMS-65 BUG] /staffAttendance lacks date picker / filter controls and renders static table'
    ).toBeGreaterThan(0);
  });

  test('TC-E2E-17 [SMS-66 BUG] /hr/training/create includes Start Date and End Date inputs', async ({ page }) => {
    const login = new LoginPage(page);
    await login.loginAs('school.management@demo.test');
    await page.goto('/hr/training/create', { waitUntil: 'networkidle' });
    const html = await page.content();
    const hasStart = /start_date|startDate|Start Date/i.test(html);
    const hasEnd = /end_date|endDate|End Date/i.test(html);
    expect(
      hasStart && hasEnd,
      `[SMS-66 BUG] /hr/training/create missing Start/End Date fields (hasStart=${hasStart}, hasEnd=${hasEnd})`
    ).toBeTruthy();
  });

  test('TC-E2E-18 [SMS-T50] /fee/collect/lookup returns structured JSON for invalid voucher code', async ({ page }) => {
    const login = new LoginPage(page);
    await login.loginAs('school.management@demo.test');
    const result = await page.evaluate(async () => {
      const r = await fetch('/fee/collect/lookup?code=INVALID-999', {
        headers: { Accept: 'application/json' },
      });
      return { status: r.status, body: await r.text() };
    });
    expect(result.status).toBe(200);
    expect(result.body).toContain('"found":false');
  });
});
