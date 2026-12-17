# Automated Live QA Smoke & RBAC Security Suite (`Smart Management School`)

This lightweight Python `pytest` + `requests` + `BeautifulSoup` automation suite executes live against `https://smartmanagementschool.com` to complement the manual 274-case Jira & Zephyr Advanced suite.

## How to Run Live (Takes ~25 Seconds)
```bash
pytest -v test_sms_live_qa.py
```

## Covered Automated Checks (13 Checks)
1. **Public Demo Portal (`/demo`):** Verifies HTTP 200 and all 4 institutions (`Bright Future Public School`, `City Degree College`, `National Sciences University`, `Unified Institute of Technology`).
2. **Invalid Login Rejection (`SMS-T35`):** Verifies wrong password on `/login` cannot reach `/dashboard`.
3. **Unauthenticated Access Guard (`SMS-T39`):** Verifies direct URLs (`/dashboard`, `/staff`, `/payroll-batches`, `/settings`, `/finance/dashboard`) redirect to `/login`.
4. **External Portal RBAC Isolation (`SMS-36`):** Verifies `Student` and `Parent` sessions are blocked/redirected from internal Admin/HR/Finance routes.
5. **Internal RBAC Bypass Assertions (`SMS-40`, `SMS-41`, `SMS-42`, `SMS-44`):** Tests direct URL access for `Teacher`, `Staff`, `Finance`, and `HR` against `/staff`, `/payroll-batches`, `/taxslabs`, `/hr/appraisals`, and `/settings` — catches live HTTP 200 authorization bypasses.
6. **Public Branding Integrity (`SMS-46`):** Flags legacy `"EduManage"` text on `/faqs`.
7. **Content Hygiene (`SMS-23`):** Flags live `"Bank BCA"` spam/phishing string on `/notices`.
8. **Exam Marks Bounds (`SMS-60`) & Invalid Voucher Lookup (`SMS-T127`):** Verifies clean `found=false` JSON on `/fee/collect/lookup` and checks marks input bounds.

## Latest Verified Live Run Result
- **Executed:** 13 tests in 27.74s (`7 PASSED`, `6 FAILED` — where all 6 failures accurately catch the live unfixed bugs `SMS-40`, `SMS-41`, `SMS-42`, `SMS-44`, `SMS-46`, and `SMS-23`).
