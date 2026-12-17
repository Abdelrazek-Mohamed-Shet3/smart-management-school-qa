# Smart Management School — Real-Browser Playwright E2E Automation Suite

## Architecture (Page Object Model)
- `playwright.config.js` — Headless/Headed Google Chrome runner against `https://smartmanagementschool.com`, auto-capturing PNG screenshots and trace bundles on failures, and producing an interactive HTML report.
- `pages/DemoPortalPage.js` — `/demo` 4-campus & sticky-header Page Object.
- `pages/LoginPage.js` — `/login` multi-role authentication Page Object.
- `pages/DashboardPage.js` — Admin dashboard, runtime console monitor & localization helper.
- `tests/01-auth-demo.spec.js` — Authentication & Demo Portal suite (5 E2E tests).
- `tests/02-rbac-security.spec.js` — Live RBAC Role Isolation Matrix suite (7 E2E tests).
- `tests/03-forms-validation.spec.js` — Interactive Forms, Bounds & Error Handling suite (6 E2E tests).
- `tests/04-ui-i18n-content.spec.js` — Dashboard KPIs, Branding, Spam & JS Runtime Health suite (4 E2E tests).

## Commands
```bash
cd /Users/a.sheta/.gemini/antigravity/scratch/smart-management-school-qa/automation-e2e
npx playwright test
npx playwright show-report
```
