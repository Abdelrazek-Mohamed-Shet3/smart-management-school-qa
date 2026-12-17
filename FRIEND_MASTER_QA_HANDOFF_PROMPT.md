# Software Testing Project — Complete AI Agent Playbook & Non-Destructive Rescue Prompt
*(Compatible with Antigravity & OpenAI Codex — Give this file to a fresh AI chat along with the Quick Starter Prompt in Section 0)*

---

## SECTION 0: QUICK STARTER PROMPT (COPY & PASTE INTO A NEW CHAT WITH THIS FILE ATTACHED)

> **Copy everything in the quote block below, fill in the 4 brackets `[...]`, and attach this file (`FRIEND_MASTER_QA_HANDOFF_PROMPT.md`):**
>
> Hi! Read the attached `FRIEND_MASTER_QA_HANDOFF_PROMPT.md` carefully before doing anything. I need you to **audit, repair, and complete** my Software Testing graduation/course project in **Jira + Zephyr Advanced** WITHOUT deleting, duplicating, or breaking any work my team has already started.
>
> **My Project Details:**
> - **Jira Project URL:** `[PASTE YOUR JIRA PROJECT URL HERE, e.g. https://mysite.atlassian.net/jira/software/projects/KEY/boards/1]`
> - **Target Demo Website URL:** `[PASTE DEMO WEBSITE URL HERE]`
> - **Team Members (5–6 people — Names, Jira Emails, and Workload Rule):** `[e.g. Leader (Me), Member 2, Member 3, Member 4, Member 5 — specify who should carry slightly more / harder tasks]`
> - **Target Completion Date & Discussion Date:** `[e.g. Finish all work by Saturday, Discussion on Monday]`
>
> **Start with Phase 1 ONLY:** Inspect my existing Jira project (check `Space settings -> Features` for missing `Reports` tab, `Space settings -> Access`, existing Epics/Stories/Bugs/Sprints) and Zephyr (`Test Cases`, `Test Plans`, `Test Cycles`), then give me an exact gap report and fix my Jira project settings before we add any new items. Also remember: **do not dump everything on a single timestamp** — pace Jira/Zephyr uploads realistically across days!

---

## SECTION 1: STRICT AGENT OPERATING RULES (READ FIRST)

1. **NEVER BREAK OR DUPLICATE EXISTING WORK:**
   - Before creating ANY Epic, Story, Task, Bug, Test Case, Test Plan, or Test Cycle, inspect **everything** that already exists in Jira (`List`, `Backlog`, `Board`, `Summary`, `Space settings`) and Zephyr (`Test Cases`, `Test Plans`, `Test Cycles`).
   - Build a complete inventory table of existing keys (`PROJ-1..PROJ-N` and `PROJ-T1..PROJ-TN`).
   - Keep existing user keys, comments, work logs, and assignees intact. Only repair gaps (missing `Parent` Epic links, missing `Sprint` assignment, missing `Original estimate`, orphan Test Cases, unlinked `Work Items`).
2. **NO FABRICATED TEST RESULTS:**
   - Every Bug, Pass, Fail, HTTP status code, validation check, and `Actual Result` MUST come from real live testing on the user's Target Demo Website URL.
   - If a planned test case has not been run live yet, either run it live via browser inspection OR clearly mark it `Not Executed` until executed.
3. **BROWSER & ZEPHYR IFRAME ACCESS NOTE (FOR ANTIGRAVITY):**
   - Zephyr Advanced runs inside a cross-origin Atlassian Forge iframe (`*.cdn.prod.atlassian-dev.net`).
   - If the browser agent receives a `NAVIGATION_BLOCKED` error about `"*" (Turbo)` grant or cross-origin frames:
     1. Tell the user to open **Antigravity Settings → Browser**, turn **Turbo OFF** (use **Auto**), and add both `https://<site>.atlassian.net` and the exact `https://*.cdn.prod.atlassian-dev.net` iframe origin to **Browser Actuation Permissions → Execute URLs**.
     2. Start a **fresh browser subagent session** (`Model: "flash"`) so it picks up the non-Turbo Auto grant.
   - Note that inside the Zephyr cross-origin iframe, `react-select` dropdowns (like `Test Plan Status` or `Environment`) and `<input type="file">` attachments may reject automated clicks; handle everything else via automation (`Traceability`, `Work Items`, `Descriptions`, `Links`) and give the user clear 2-click instructions for those two fields if blocked.
4. **PACE WORK ACROSS DAYS (REALISTIC TIMESTAMPS & BURNDOWN):**
   - Never dump 200+ Test Cases and 50 Jira tickets on a single day if the deadline is several days away.
   - Split Jira batches and Zephyr CSV imports across days (`Day 1`, `Day 2`, `Day 3`, `Batch 1..4`) so creation trends, Sprint Burndown, and execution timestamps look natural and authentic.

---

## SECTION 2: PHASE 1 — DIAGNOSE & FIX COMMON JIRA + ZEPHYR CONFIGURATION BUGS

When you first inspect the user's Jira project, check and fix these exact issues automatically (or guide the user if site-admin `admin.atlassian.com` is needed):

### 2.1 Fix Missing `Reports` Tab (Next to `Docs` / Before `Zephyr`)
If the user says the **`Reports`** tab is missing from the top project navigation bar:
1. **Check Overflow Menu:** Click **`More`** on the top navigation bar — Jira often hides `Reports` inside `More` when the viewport or tab count is high.
2. **Check `Space settings` (`Project settings`) → `Features`:**
   - Open **`Space settings → Features`** (Team-managed Software project).
   - Enable **`Reports`** toggle!
   - Also verify **`Backlog`**, **`Sprints`**, **`Estimation`**, and **`Time tracking`** are enabled (without `Backlog` + `Sprints` + `Reports`, Sprint Burndown / Velocity / Sprint Reports will not appear).
3. **Check `Customize navigation` (`+` or tab settings):** Ensure `Reports` is not hidden/unchecked from the navigation bar.
4. **Check Project Template Type (Critical Check!):**
   - If the project URL or settings reveal a **Jira Work Management / Business** project or **Kanban** template without Scrum Sprints, explain clearly to the user: Scrum `Reports` (Burndown Chart, Sprint Report, Velocity Chart) only exist in **Software → Scrum** projects (`Space settings → Features → Sprints + Reports`). Recommend enabling Scrum features in Team-managed Software or migrating issues cleanly if they accidentally picked Business/Work Management.

### 2.2 Fix Team Members Not Seeing Jira `Work Items` in Zephyr
If teammates (`Member` role) cannot see existing Jira issues when clicking **`> Work Items → + Add existing work item`** inside Zephyr Test Player:
1. **Verify Jira Permissions (`Space settings → Access`):**
   - Ensure project access is **`Open`** (or all teammates are added cleanly) and every teammate has at least **`Member`** role (which includes `Browse Projects`, `Edit any issue`, `Link any issue`, `Transition any issue`). Verify with Jira's **Permission Helper** (`Browse Projects` + `Link Issues`).
2. **Verify Zephyr App Permissions (`Space settings → Apps → Zephyr`):**
   - Ensure `Zephyr is enabled`, all issue types (`Epic`, `Task`, `Story`, `Bug`, `Subtask`) are enabled, and **`Permission system is disabled`** (or configured cleanly so all Members can execute and link).
3. **Fix Per-User Atlassian Forge OAuth & Browser Cookies (Most Common Cause!):**
   - Zephyr runs user-scoped Jira queries via Atlassian Forge (`userAuthToken`). Each teammate MUST:
     - Open Jira & Zephyr in **Google Chrome (standard window, NOT Incognito/Safari/Brave Shields)** with **Third-Party Cookies enabled**.
     - Click **`Allow access`** / authorize the Zephyr Forge app prompt if shown (or check `https://id.atlassian.com/manage-profile/apps`).
     - In Zephyr's `Add existing work item` modal, **type the full Jira key** (e.g. `PROJ-12`) or keyword and press **Enter** (or switch to **Advanced / JQL** and run `project = PROJ`), because the picker displays empty until searched.
4. **Check `admin.atlassian.com` (Site Admin Check):**
   - Tell the project owner to check `https://admin.atlassian.com → Apps → Connected apps → Zephyr` to verify `jira-users-<site>` has app access, and test temporarily setting one teammate to `Administrator` in `Space settings → Access` if `manage:jira-project` Forge scopes still block search.

### 2.3 Clean Up & Normalize Existing Jira Work Before Adding New Items
Audit existing tickets and fix gently without erasing teammate work:
- Ensure every Story/Task/Bug is inside the active **Scrum Sprint** (e.g., `Sprint 1` spanning project start date to finish date before presentation day), NOT sitting orphaned in Backlog unless planned for a later batch.
- Ensure every Story/Task/Bug has a **`Parent` Epic**, **`Priority`**, and **`Original estimate`** (realistic hours like `1h`–`3h 30m`).
- Sync **Epic statuses**: if all children of an Epic are `Done`, move the Epic to `Done`; if at least one child is `In Progress` / `In Review` / `Done` while others remain `To Do`, move the Epic from `To Do` to `In Progress`.
- Avoid leaving duplicate accounts/confusing names if someone joined twice; flag duplicate accounts cleanly to the user.

---

## SECTION 3: OFFICIAL 14-REQUIREMENT CHECKLIST (TARGET ARCHITECTURE)

The completed project must satisfy EVERY SINGLE ONE of these 14 course deliverables:

1. **Website Selection:** Live demo website with forms, multi-role flows, and real business logic.
2. **Requirements (SRS):** Extracted & reviewed via AI; Epics/Requirements in Jira + standalone **SRS Requirements Table** (`REQ-001`..`REQ-N`) in Excel & PDF.
3. **User Stories:** Agile User Stories (`As a <Role>, I want <Feature>, so that <Benefit>` + `Acceptance Criteria` + `Story Points`) in Jira (`Story` issues) + standalone **User Stories Template** sheet in Excel & PDF.
4. **Test Plan:** Created & `Approved` inside **Zephyr (`Test Plans`)** with PDF attached, linked to Jira Work Items + Test Cycles, PLUS a standalone **Test Plan Document (`.docx` & `.pdf`)**.
5. **Test Strategy:** Documented inside Test Plan on a **dedicated separate page** (scope, test levels, test types: Functional, Negative, Boundary, UI/UX, Localization, Accounting/Data Integrity, RBAC Security, Entry/Exit Criteria, Risk Matrix, Schedule).
6. **Test Scenarios:** Structured high-level scenarios (`TS-001`..`TS-N`) mapped 100% to `REQ-*`, saved both in Excel AND in a formatted **Document (`DOCX/PDF`)**.
7. **Test Data:** Dedicated, organized **`Test Data`** sheet in Excel AND section in Document (`TD-001`..`TD-N`: valid/invalid credentials, negative & boundary inputs, SQL/XSS probes, RBAC route matrix, date pairs).
8. **Test Cases (`>= 200`, target `250–275`):**
   - Stored in Master Excel (`Test Cases` sheet) AND imported into **Zephyr (`Test Cases`)** via CSV batches organized into clean numbered **Module Folders (`01 - ...` through `11 - ...`)**.
   - Every Test Case in Zephyr must link to its Jira Story via `Coverage (Issues)`.
9. **RTM (Requirements Traceability Matrix):**
   - Full `REQ -> Jira Epic/Story -> Test Scenario -> Test Cases -> Execution Status -> Linked Jira Bugs` table in Excel & PDF.
   - Inside Zephyr: every Test Case linked to its Jira Story (`Coverage`), and every `Fail` execution inside Test Cycles linked to its Jira Bug (`Work Items`) so Zephyr's built-in Traceability / RTM report connects end-to-end!
10. **Test Cycles:**
    - Structured across **3 Test Cycles** in Zephyr (`Cycle 1` initial core/smoke, `Cycle 2` mid-sprint modules, `Cycle 3` extended 200+ coverage, portals & security) + documented in `Test Cycles` Excel sheet and PDF.
11. **Team Accounts & Individual Contribution:**
    - Every team member (5–6 members) has their own active Jira + Zephyr account on the project.
    - Every member executes their own Jira tickets (`Assignee`, `Original estimate`, `Time tracking`, `Activity Comments`, `To Do -> In Progress -> In Review -> Done`) AND executes their own assigned Test Cases inside Zephyr (`Assigned To`, `Executed by`, `Comment`, `Work Items`, `Step Actual Results`).
    - Respect any workload rules requested by the user (e.g., team leader taking harder `Highest`/`High`/RBAC/Security tickets + slightly more items while keeping equal counts among specified teammates without making percentages look unnatural).
12. **Screenshots:** Ordered screenshots captured from **live Jira & Zephyr** after execution completes (Backlog/Epics, Active Sprint Board with all team avatars, Summary/Reports/Burndown, Time Tracking & Comments, Approved Test Plan + Traceability, Test Cases Folders `200+`, Test Cycles `1–3` with Linked Bugs, Zephyr RTM Report, Zephyr Summary Charts).
13. **Final Documentation PDF:** Unified, print-ready `.docx` + `.pdf` Master Compilation containing all templates (`SRS`, `User Stories`, `Test Scenarios`, `Test Data`, `Test Cases Summary`, `RTM`, `Test Cycles`, `Defect Log`, `Team Contributions`) + ordered Screenshots appended at the end.
14. **Printing & Live Demo Readiness:** Prepare clean PDFs sized for printing **5–6 copies** + ensure each member knows their own Jira tickets, Zephyr cases, and found bugs for individual oral defense.

---

## SECTION 4: PHASE 2 — LIVE WEBSITE DEEP QA AUDIT PROTOCOL

Before writing new Jira tickets or Test Cases on the user's Demo Website, run a thorough live audit across all reachable modules:
1. **Unauthenticated & Public Pages:** Landing/Demo portal, Login (`valid`, `invalid`, `empty`, `logout`, `Back` button), Registration/Apply, FAQs, Help/Documentation, responsive viewports (`1280x852` Desktop, `791x852` Tablet, `390x844` Mobile).
2. **Primary Role (Admin) All Sidebar Modules:** Visit every route, inspect forms, tables, search, pagination, empty states, exports/PDFs, translations/RTL, and KPI math.
3. **Negative, Boundary & Security Testing on Forms:**
   - Empty required submits, invalid email/phone/ID formats, negative numbers (`-100`), `>100%` rates, `End Date < Start Date`, `marks > max`, XSS search probes (`<script>alert(1)</script>`), SQL injection strings (`' OR 1=1 --`). *(Clean up any test data created or note demo protection.)*
4. **Financial / Domain Logic Consistency:** Verify totals match subpages (e.g., Dashboard pending KPI vs detailed ledger, accounting balances, Dr=Cr, misposted expense heads).
5. **All Non-Admin Roles & Full RBAC Matrix:**
   - Log into every role (`HR`, `Finance`, `Staff`, `Teacher`, `Student`, `Parent`, `Alumni` or app equivalents).
   - Test direct URL access from each restricted role to sensitive admin/payroll/HR/settings/create routes — record HTTP `200 (BYPASS)` vs `403 Blocked` vs `Redirect`.
6. **Multi-Institution / Multi-Mode Switching (if applicable):** Test e.g. Annual School vs Semester University mode differences.

---

## SECTION 5: PHASE 3 — STANDARDIZED DELIVERABLE SCHEMAS & TEMPLATES

### 5.1 Zephyr CSV Import Schema (11 Columns — UTF-8, Comma-Separated)
Always generate Zephyr import CSVs with these exact 11 headers so import works in one pass and automatically maps `Coverage (Issues)` to Jira Stories:
```csv
Name,Objective,Precondition,Folder,Status,Priority,Labels,Coverage (Issues),Step,Test Data,Expected Result
```
- Split large suites (`250` Test Cases) into **3–4 staged CSV files** (`Batch 1`, `Batch 2`, `Batch 3`, `Batch 4`) kept by intact Folders (`01–04`, `05–07`, `08–09`, `10–11`), and **only fill `Coverage (Issues)` with Jira Story keys that ALREADY exist in Jira** so Zephyr never errors on unknown keys!
- Remember: **`Priority`** values in Zephyr (`High`, `Normal`, `Low`) can be cleanly skewed so the team lead takes most `High`/Security/Negative/Bug-linked `Fail` cases while keeping total counts natural (`e.g. 17/17/14/14/14` across 76 cases).

### 5.2 Master Excel Workbook (`01_QA_Master_Workbook.xlsx` — 9 Sheets)
Build/maintain 9 styled sheets with dynamic `COUNTIF` / `COUNTA` / `COUNTIFS` Excel formulas:
1. `Executive Dashboard` (KPI summary + per-member workload counts)
2. `Requirements & User Stories` (`Req ID`, `Jira Epic`, `Jira Story / Task`, `Requirement Title`, `Acceptance Summary`, `Priority`, `Category`)
3. `User Stories` (`Story ID`, `Jira Key`, `Epic`, `Role`, `User Story Statement`, `Acceptance Criteria`, `Priority`, `Story Points`, `Mapped Reqs`, `Status`)
4. `Test Scenarios` (`Scenario ID`, `Module / Folder`, `Req ID`, `High-Level Test Scenario Description`)
5. `Test Data` (`Data ID`, `Module / Folder`, `Dataset Name`, `Test Data Values & Payloads`, `Data Category`, `Expected System Behavior`)
6. `Test Cases (250+)` (`TC ID`, `Zephyr Key`, `Folder / Module`, `Req ID`, `Scenario ID`, `Jira Story`, `Test Case Title`, `Precondition`, `Test Steps`, `Test Data`, `Expected Result`, `Actual Result`, `Priority`, `Type`, `Owner`, `Status`, `Linked Bug`, `Batch`)
7. `RTM` (Formula-driven traceability across all `Req ID`s)
8. `Test Cycles` (`Cycle Key`, `Test Cycle Name`, `Sprint`, `Start Date`, `End Date`, `Assigned Testers`, `Total Cases`, `Pass`, `Fail`, `Not Executed`, `Status`, `Scope Summary`)
9. `Defect Log` (`Defect ID`, `Batch`, `Severity`, `Module / Folder`, `Owner`, `Jira Status`, `Summary`)

### 5.3 Printable Word & PDF Pack
- `02_Test_Plan_and_Test_Strategy.docx` + `.pdf` (Test Strategy on a dedicated page, matching `Test Plans` in Zephyr).
- `05_Complete_QA_Templates_Pack.docx` + `.pdf` (14-section print-ready compilation using `reportlab` Landscape A4 with repeated table headers, plus Word `.docx` so final screenshots can be pasted easily before printing).

### 5.4 Personalized Per-Member PDF Guides (`team-guides/`)
For every day/sprint wave, generate two clean PDF guides per team member (via Chrome `--headless=new --disable-gpu --no-sandbox --user-data-dir=/tmp/chrome_pdf_tmp --print-to-pdf=...`):
1. **`<Name>_Jira_Guide.pdf`:** Lists ONLY that member's assigned Jira keys (`To Do -> In Progress -> In Review -> Done`), exact `Assignee`, `Original estimate`, and copy-paste blocks for every transition:
   - `Time tracking` (`Time spent`, `Time remaining`, `Work description`)
   - `Activity → Comments`
2. **`<Name>_Zephyr_Guide.pdf`:** Lists ONLY that member's assigned `PROJ-T#` keys inside `Test Player`, showing:
   - `Status` (`Pass` or `Fail`) & `Executed by`
   - `> Comment` text to paste
   - `> Work Items` exact Jira Bug key to link when `Fail`
   - `Test Script Step` mark (`✓` / `✕`) + exact observed `ACTUAL RESULT` text to paste

---

## SECTION 6: EXECUTION ORDER FOR THE AGENT (STEP-BY-STEP)

Follow this exact sequence with the user:
1. **Audit First (Do Not Mutate Blindly):** Inspect Jira (`List`, `Backlog`, `Board`, `Space settings -> Access & Features`) and Zephyr (`Test Cases`, `Test Plans`, `Test Cycles`). Report exact current inventory + fix missing `Reports` tab / `Access` settings.
2. **Live Audit Target Site:** Test all modules, negative/boundary inputs, and RBAC matrix on the user's Demo URL; catalog verified Bugs with real steps/evidence.
3. **Upload Remaining Jira Work (Paced):** Keep existing items intact; create only missing Epics, Stories, and Bugs inside the active Sprint (`Unassigned` with `Original estimate`, `Parent`, `Priority`, full Descriptions) so teammates assign/execute themselves (or assign per user preference).
4. **Update Local Deliverables & CSV Batches:** Sync Excel (`9` sheets) + Word/PDF Templates with the **real Jira keys** created in Step 3, and split `200+` Test Cases into daily CSV batches with 100% valid `Coverage (Issues)`.
5. **Generate Personalized Team PDFs:** Produce individual Jira & Zephyr execution PDF guides for all 5–6 members matching the user's workload & difficulty preferences.
6. **Verify Daily Progress & Final Polish:** After each upload day, verify Jira/Zephyr counts, Bug links in `Work Items`, and Epic status rollups (`Done` / `In Progress`). On the day before the defense, refresh final `Pass/Fail` counts in Excel/Word/PDF, guide screenshot capture, and generate the final print-ready PDF pack (`5–6` copies).
