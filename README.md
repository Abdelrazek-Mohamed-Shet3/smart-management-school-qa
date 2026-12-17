# Smart Management School — QA Engineering & Test Automation Repository

End-to-end Software Quality Assurance project for **Smart Management School** (`https://smartmanagementschool.com/demo`), managed across **Jira (`SMS`)**, **Zephyr Advanced (`SMS-P1`, `SMS-R1..R3`)**, and automated **Playwright + Pytest** suites.

## Repository Layout
- `automation-e2e/` — Real-browser **Playwright Test (POM)** UI & RBAC suite (`22` E2E checks, HTML & JUnit reports, auto failure PNGs + trace ZIPs).
- `automation/` — Python **`pytest` + `requests` + `BeautifulSoup`** HTTP & RBAC regression checks (`13` checks).
- `.github/workflows/playwright.yml` — GitHub Actions CI/CD workflow running both suites automatically on `push`, `pull_request`, daily `schedule`, or manual trigger, and uploading HTML reports & failure screenshots as workflow artifacts.
- `bug-evidence/` — Verified live bug PNG screenshots attached to Jira defect tickets (`SMS-22, 23, 40, 41, 43, 59, 60`).
- `deliverables/` — Printable QA workbook, Test Plan/Strategy PDF, Complete QA Templates Pack, and Playwright E2E PDF report.

## Running Locally
```bash
# 1. Playwright Real-Browser E2E Suite
cd automation-e2e
npm ci
npx playwright test
npx playwright show-report

# 2. Python HTTP/RBAC Audit
pytest -v automation/test_sms_live_qa.py
```

## Linking to Jira (`</> Development` Integration)
1. Push this directory to a GitHub repository (`git init && git add . && git commit -m "SMS-37 Add Playwright E2E, pytest suite and GitHub CI workflow"`).
2. In Jira (`Project: Smart Management School -> Apps / Development`), install **GitHub for Atlassian** and authorize the repository.
3. Prefix commit messages / branch names / Pull Requests with Jira keys such as **`SMS-37`**, **`SMS-40`**, or **`SMS-59`** so commits, branches, PRs, and CI builds appear directly inside Jira's **`</> Development`** panel.
