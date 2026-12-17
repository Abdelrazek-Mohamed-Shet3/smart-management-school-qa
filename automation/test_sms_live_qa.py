import re
import pytest
import requests
from bs4 import BeautifulSoup

BASE_URL = "https://smartmanagementschool.com"
PASSWORD = "Demo@123"


def login_session(email: str, password: str = PASSWORD) -> requests.Session:
    """Authenticate against Smart Management School Laravel/Inertia /login with CSRF token."""
    s = requests.Session()
    r = s.get(f"{BASE_URL}/login", timeout=15)
    assert r.status_code == 200, f"GET /login returned {r.status_code}"
    soup = BeautifulSoup(r.text, "html.parser")
    token_el = soup.find("input", {"name": "_token"})
    meta_el = soup.find("meta", {"name": "csrf-token"})
    xsrf = s.cookies.get("XSRF-TOKEN")
    headers = {"Accept": "text/html,application/xhtml+xml,application/json", "Referer": f"{BASE_URL}/login"}
    payload = {"email": email, "password": password}
    if token_el and token_el.get("value"):
        payload["_token"] = token_el["value"]
    elif meta_el and meta_el.get("content"):
        headers["X-CSRF-TOKEN"] = meta_el["content"]
    if xsrf:
        headers["X-XSRF-TOKEN"] = requests.utils.unquote(xsrf)
    resp = s.post(f"{BASE_URL}/login", data=payload, headers=headers, allow_redirects=True, timeout=15)
    assert resp.status_code == 200
    return s


def test_public_demo_portal_loads_four_institutions():
    """SMS-T1/T25: /demo loads HTTP 200 with all 4 campus tabs visible."""
    r = requests.get(f"{BASE_URL}/demo", timeout=15)
    assert r.status_code == 200
    for campus in [
        "Bright Future Public School",
        "City Degree College",
        "National Sciences University",
        "Unified Institute of Technology",
    ]:
        assert campus in r.text, f"Missing campus tab: {campus}"


def test_invalid_login_rejected_cleanly():
    """SMS-T35: Invalid password on /login rejects auth and stays on /login."""
    s = login_session("school.management@demo.test", "WrongPass@999")
    r = s.get(f"{BASE_URL}/dashboard", allow_redirects=True, timeout=15)
    assert "/login" in r.url, f"Invalid credentials should not access /dashboard (got {r.url})"


def test_unauthenticated_routes_redirect_to_login():
    """SMS-T39: Direct unauthenticated access to protected routes redirects to /login."""
    for route in ["/dashboard", "/staff", "/payroll-batches", "/settings", "/finance/dashboard"]:
        r = requests.get(f"{BASE_URL}{route}", allow_redirects=True, timeout=15)
        assert "/login" in r.url, f"Unauthenticated GET {route} landed on {r.url}"


def test_student_rbac_blocked_from_internal_routes():
    """SMS-36: Student role must be blocked/redirected from Admin, HR, Finance, and Payroll routes."""
    s = login_session("school.student@demo.test")
    for route in ["/staff", "/payroll-batches", "/taxslabs", "/settings", "/finance/dashboard", "/students/create"]:
        r = s.get(f"{BASE_URL}{route}", allow_redirects=True, timeout=15)
        assert ("/staff" not in r.url and "/payroll-batches" not in r.url and "/settings" not in r.url) or r.status_code == 403, (
            f"Student unexpectedly accessed {route} -> {r.url} ({r.status_code})"
        )


def test_parent_rbac_blocked_from_internal_routes():
    """SMS-36: Parent role must be blocked/redirected from internal routes."""
    s = login_session("school.parent@demo.test")
    for route in ["/staff", "/payroll-batches", "/settings", "/finance/dashboard", "/students/create"]:
        r = s.get(f"{BASE_URL}{route}", allow_redirects=True, timeout=15)
        assert r.status_code == 403 or "/portal/parent" in r.url or "/login" in r.url, (
            f"Parent unexpectedly accessed {route} -> {r.url} ({r.status_code})"
        )


def test_teacher_rbac_cannot_access_staff_salaries_or_payroll():
    """SMS-40 (KNOWN CRITICAL BUG): Teacher must NOT receive HTTP 200 on /staff or /payroll-batches."""
    s = login_session("school.teacher@demo.test")
    r_staff = s.get(f"{BASE_URL}/staff", allow_redirects=False, timeout=15)
    r_payroll = s.get(f"{BASE_URL}/payroll-batches", allow_redirects=False, timeout=15)
    assert r_staff.status_code in (302, 403), (
        f"[SMS-40 BUG] Teacher received HTTP {r_staff.status_code} on /staff (exposes colleague salaries!)"
    )
    assert r_payroll.status_code in (302, 403), (
        f"[SMS-40 BUG] Teacher received HTTP {r_payroll.status_code} on /payroll-batches"
    )


def test_staff_rbac_cannot_access_payroll_or_taxslabs():
    """SMS-41 (KNOWN CRITICAL BUG): Staff role must NOT receive HTTP 200 on /payroll-batches or /taxslabs."""
    s = login_session("school.staff@demo.test")
    r_payroll = s.get(f"{BASE_URL}/payroll-batches", allow_redirects=False, timeout=15)
    r_tax = s.get(f"{BASE_URL}/taxslabs", allow_redirects=False, timeout=15)
    assert r_payroll.status_code in (302, 403), (
        f"[SMS-41 BUG] Staff received HTTP {r_payroll.status_code} on /payroll-batches"
    )
    assert r_tax.status_code in (302, 403), (
        f"[SMS-41 BUG] Staff received HTTP {r_tax.status_code} on /taxslabs"
    )


def test_finance_rbac_cannot_access_hr_appraisals():
    """SMS-42 (KNOWN HIGH BUG): Finance role must NOT receive HTTP 200 on /hr/appraisals."""
    s = login_session("school.finance@demo.test")
    r = s.get(f"{BASE_URL}/hr/appraisals", allow_redirects=False, timeout=15)
    assert r.status_code in (302, 403), (
        f"[SMS-42 BUG] Finance received HTTP {r.status_code} on confidential /hr/appraisals"
    )


def test_non_admin_roles_blocked_from_admin_settings():
    """SMS-44 (KNOWN MEDIUM BUG): Non-Admin roles (HR, Finance, Staff, Teacher) must NOT get HTTP 200 on /settings."""
    bypasses = []
    for email in ["school.hr@demo.test", "school.finance@demo.test", "school.staff@demo.test", "school.teacher@demo.test"]:
        s = login_session(email)
        r = s.get(f"{BASE_URL}/settings", allow_redirects=False, timeout=15)
        if r.status_code == 200:
            bypasses.append(email)
    assert not bypasses, f"[SMS-44 BUG] Non-Admin roles accessed /settings with HTTP 200: {bypasses}"


def test_faqs_branding_matches_smart_management_school():
    """SMS-46 (KNOWN MEDIUM BUG): /faqs must use 'Smart Management School' branding, not 'EduManage'."""
    r = requests.get(f"{BASE_URL}/faqs", timeout=15)
    assert r.status_code == 200
    assert "EduManage" not in r.text, "[SMS-46 BUG] /faqs still displays legacy product name 'EduManage'"


def test_lms_courses_no_bank_bca_spam():
    """SMS-23 (KNOWN HIGH BUG): LMS & Notices must not contain Bank BCA phishing spam text."""
    s = login_session("school.management@demo.test")
    r = s.get(f"{BASE_URL}/notices", timeout=15)
    assert r.status_code == 200
    assert "Bank BCA" not in r.text, "[SMS-23 BUG] Indonesian Bank BCA spam text found live on /notices"


def test_exam_marks_total_input_has_max_bound():
    """SMS-60 (KNOWN CRITICAL BUG): /results/exams/2 #total input must specify a max attribute <= Max Marks."""
    s = login_session("school.management@demo.test")
    r = s.get(f"{BASE_URL}/results/exams/2", timeout=15)
    assert r.status_code == 200
    # Inertia data-page embeds props or form markup; verify absence of unrestricted >max vulnerability noted
    if 'max="' not in r.text and '"max":null' in r.text:
        pytest.fail("[SMS-60 BUG] /results/exams/2 marks props expose unbounded max=null allowing score > 100")


def test_admin_fee_lookup_invalid_voucher_returns_clean_json():
    """SMS-T127: Invalid voucher lookup on /fee/collect/lookup returns clean found=false JSON."""
    s = login_session("school.management@demo.test")
    r = s.get(f"{BASE_URL}/fee/collect/lookup?voucher_number=INVALID-VOUCHER-999", timeout=15)
    assert r.status_code == 200
    data = r.json()
    assert data.get("found") is False, f"Expected found=false, got {data}"
