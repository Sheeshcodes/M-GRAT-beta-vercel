# M-GRAT Changelog

A high-level record of what changed in M-GRAT and when. This focuses on what sellers and stakeholders see and experience — not code internals.

---

## 14 Oct 2026 — Maximo capability usage matrix (usage-group question type)

### Workbook

- **New workbook: `Question_Binder_Oct14.xlsx`** — Adds a "Usage Qs — Group" sheet containing one group (`GRP-USAGE`) with 8 rows (`Q-USE-1` through `Q-USE-8`). Each row defines a Maximo capability (Manage, Mobile, Scheduler, Health, Monitor, Predict, Reliability Strategies, Visual Inspection) with a short description. Columns are "Don't use", "Interested but haven't tried", "Exploring", "Actively using". The question is marked optional (`required: false`).

### Compiler (`scripts/build_assessment.py`)

- **New `usage-group` question type** — `SHEET_FOR_TYPE` now maps `"usage-group"` to the new "Usage Qs — Group" sheet. The `compile_workbook` branch that handled `milestone-group` was generalised to accept either type in a group (condition changed from `== {"milestone-group"}` to `<= {"milestone-group", "usage-group"}`).
- **Dynamic column discovery (`_discover_option_columns`)** — New helper scans `Option — <suffix>` header keys on the first sheet row in key order and slugifies them. Previously `build_matrix_question` hard-coded three columns (`met`, `unmet`, `unknown`). Milestone-group columns are unaffected because the header names (`Option — Met`, etc.) slugify to the same values the scoring engine already expects.
- **Configurable `rowHeader`** — `build_matrix_question` now accepts a `row_header` parameter. Usage-group questions render with `"Capability"`; milestone-group questions retain `"Themes"`.
- **`binderType` field added to matrix output** — The compiled question object now carries `"binderType": "milestone-group"` or `"binderType": "usage-group"` so the front end can distinguish the two at runtime without re-examining columns.
- **New `maximo-usage` page in `PAGES_CONFIG`** — Inserted before `follow-up`, pulling group `GRP-USAGE`.

### Front end

- **New assessment page: `maximo-usage`** — "Your Maximo capabilities" appears as page 5 of 6 (before the follow-up). The matrix asks which Maximo capabilities the team uses today. `milestoneId` and `scope` are `null` for all rows — answers are informational only and do not feed into scoring.
- **Page count: 5 → 6, question count: 16 → 17** — Compiler output and standalone bundle updated accordingly.
- **Minor branding corrections** — Product subtitle updated to "Growth Opportunity Assessment Tool"; sidebar version corrected from `v.1` to `Beta v.3`.
- **`binderType` in standalone bundle** — All three existing milestone-group matrix questions now carry `binderType: "milestone-group"` in the inlined data payload.

### Known limitations

- Usage answers are not wired to the scoring engine (Pass 1–4). They are captured in the response payload and printed in the PDF "your responses" section, but do not influence the maturity index or action plan. Connecting them to signal-based scoring or the seller intelligence panel is deferred.
- No skip condition on the `maximo-usage` page — it is always shown regardless of the goals selected on page 1.

### Validation

- `python3 scripts/build_assessment.py` → **6 pages, 17 questions** (up from 5 pages, 16 questions)
- `python3 scripts/bundle.py` → **19 bundle checks passed**
- `python3 scripts/build_all.py` → **15 validation assertions passed, 0 failed, 0 warnings**

---

## Week of 9–15 Oct 2026

### ✦ New capabilities
- **Carbon Design System text input component** — Replaced native HTML inputs on the session details page with the official Carbon `<cds-text-input>` web component, improving accessibility, validation states, and visual consistency with IBM Design standards.
- **Carbon Autotrack & interactive element registry** — Integrated Carbon Autotrack telemetry across assessment and report views, instrumenting interactive elements with a formal `data-autotrack-id` taxonomy for product analytics and drop-off analysis.
- **Dynamic logic validation harness** — Added an automated verification suite (`scripts/validate.py` integrated into `scripts/build_all.py`) validating relational graph DAG integrity, milestone freshness, and scoring invariants (monotonicity, Stage 0 bounds, prerequisite unlock chains).

### ◎ Changed behaviour
- **Maturity Index Score renamed to "Value Capture Score"** — Updated the primary report score label to "Value Capture score" across the report banner and action plan to align with customer-centric value language.
- **Report banner typography & alignment** — Adjusted the maturity score header banner alignment to top and refined capitalisation for "Your Strongest Capabilities".
- **Print / PDF layout & pagination overhaul** — Restructured print styles from CSS grid/flex to block flow pagination, ensuring section openers, cards, and headings avoid awkward page breaks across multi-page PDF exports.

### ⚑ Infrastructure
- **Automated mirror sync & Vercel deployment** — Added background mirror synchronization scripts and configured Vercel deployment hooks for seamless live updates from IBM GitHub.

---

## Week of 2–8 Oct 2026

### ✦ New capabilities
- **Maturity map fully embedded in the self-serve tool** — The APM and FSM maturity maps now render entirely inside `MAS-growth-assessment-self-serve.html`. Stage cards, key moves, metrics, and the APM/FSM tab switcher all load without leaving the tool or opening a new tab.
- **Combined PDF: report and responses in a single print run** — A new print mode (`is-printing-combined`) lets the tool produce one PDF that contains both the full report and the customer's question responses, eliminating the need for two separate downloads.

### ◎ Changed behaviour
- **"Act to Improve" feedback prints for both Yes and No answers** — Previously, only a "Yes" response was carried into the PDF. Now both Yes and No (including any comment) appear under the question in print, so the full feedback record is always captured.

---

## Week of 29 Sep – 1 Oct 2026

### ✦ New capabilities
- **APM & FSM maturity maps** — Two new reference pages added showing the full progression arc for APM (Asset Performance Management) and FSM (Field Service Management). Sellers and customers can now see the full maturity journey at a glance, with stage-by-stage key moves and milestones.
- **Maturity maps embedded inside the tool** — Instead of opening in a new tab, the maturity map now loads directly inside the self-serve experience with a back button. No context switch for the customer.
- **APM / FSM tab switcher on the journeys page** — The maturity journeys page now lets you toggle between APM and FSM in one place rather than navigating to separate pages.
- **Facilitated standalone build** — A separate version of the tool designed for sellers running a live session with a customer. Includes session details capture, works offline (no internet required), and exports a PDF at the end.
- **Self-serve mode formalised** — The standalone HTML file was officially named `MAS-growth-assessment-self-serve.html` and the README was rewritten to guide sellers on when to use facilitated vs. self-serve.

### ◎ Changed behaviour
- **PDF download consolidated** — "Download report" and "Download your responses" were previously two separate actions. They are now combined into a single PDF that contains both the full report and the customer's answers.
- **Stage gating logic simplified** — Accounts were previously blocked from progressing to the next stage if certain milestones were unassigned. This over-constrained scoring for many real accounts. Gating assignments were removed so progression is now based purely on the maturity index score.
- **Scoring and question content updated (Oct 1 binder)** — The Question Binder and Milestone Register were refreshed. Scoring weights and milestone definitions updated to reflect the latest product alignment.

### ✕ Removed
- **Investment Readiness section removed from PDF** — This section was added early in the week but removed after review. The content wasn't ready to present to the seller audience. It will return once finalised.
- **"Further roadmap milestones" section removed** — Removed from the report. The content was redundant with the stage cards and added noise without adding value.

### ⚑ Infrastructure
- **Consolidated single-command build pipeline and modular Python architecture** — Centralized spreadsheet parsing, data generation, and offline bundle assembly into clean pipeline stages with a unified build runner (`python3 scripts/build_all.py`).
- **Clean Code & Python modularization** — Extracted shared workbook utilities (`read_workbook`, slug/text helpers) into `scripts/common.py`, eliminated inter-script runtime path hacks, added full type annotations, and decomposed `scripts/bundle.py` into distinct functional stages.
- **GitHub Pages seller landing page launched** — A public-facing landing page and seller guide were added under `docs/`, accessible at the IBM GitHub Pages URL. This is the primary link sellers use for the facilitated session.
- **Vercel hosting set up** — The tool is now deployed on Vercel for the public-facing self-serve path. Pushes to `main` deploy automatically.
- **IBM GitHub mirror configured** — The repo automatically mirrors from the internal IBM GitHub to a public GitHub.com mirror on every push, enabling external access without manual syncing.

---

## Week of 22–28 Sep 2026

### ✦ New capabilities
- **Interactive stage rail** — The APM/FSM expansion path cards in the report now have an interactive stage rail. Hovering over a stage shows a description and highlights the customer's current position.
- **Stage 0 support** — The report now correctly handles accounts that haven't yet reached Stage 1 (pre-foundation state).
- **Mobile-responsive report** — The report page was rebuilt to work on mobile and tablet screen sizes. Layout, navigation, and download menu all adapted.
- **PDF export launched** — Sellers and customers can download the full report as a PDF directly from the browser. The PDF is formatted for print with stage cards, action plan, and established capabilities all included.
- **Download responses** — A second download option produces a document showing every question and the answer given — useful for seller follow-up prep.
- **Journey Simulator** — A separate internal tool (`journey-simulator-sep20.html`) was created to simulate how different milestone combinations affect stage scoring. Used by the team for testing and content design.
- **Vercel Analytics added** — Usage tracking enabled on the assessment and report pages.

### ◎ Changed behaviour
- **Splash screen redesigned** — The opening screen of the tool was visually updated with new assets and layout.
- **Hero banner replaced with animation video** — The static image at the top of the report was replaced with an animated video.
- **Stage label "Needs attention" renamed to "Emerging"** — The amber/yellow stage status label was renamed to better reflect the intended meaning for customers.
- **Unknown milestone states no longer block gating** — Milestones marked as "Unknown" (i.e. not yet assessed) were previously treated as failed and blocked stage progression. They are now treated as neutral.
- **Scoring and question content updated (Sep 20 binder)** — Initial version of the Question Binder and Milestone Register loaded. 14 milestone definitions updated. APM journey content added.

### ⚑ Infrastructure
- **Vercel deployment pipeline set up** — GitHub Actions workflow added to deploy to Vercel on every push to `main`. Required multiple iterations to stabilise (project link conflicts, static site configuration).

---

## Week of 15–21 Sep 2026

### ✦ New capabilities
- **M-GRAT beta v3 launched** — Initial commit of the full prototype. Includes the assessment flow, scoring engine (4-pass logic), report page, and data pipeline from Excel binder to JavaScript.
- **Excel-driven content pipeline** — All questions, options, scoring weights, and milestone definitions live in two Excel workbooks (`Question_Binder` and `Milestone_Register`). A Python script compiles them into the data layer — no hardcoding required for content changes.
- **Scoring engine (4-pass pipeline)** — The engine resolves milestone states from customer answers, calculates a maturity index and current stage, maps stated objectives to a target stage, and produces a prioritised top-3 action plan with reasoning for why each action was ranked first.
- **3-act report structure** — The report is organised into three sections: (1) where the customer stands today (maturity index, practice pillars, verified strengths), (2) their APM and FSM expansion path with interactive stage cards, and (3) the action plan with step-by-step remediation guidance and a full milestone roadmap.
- **Seller intelligence panel** — Propensity score and signal indicators (e.g. "Budget: Committed") are visible only to the seller in the "See my responses" drawer — not shown to the customer in the main report view. The panel appears automatically when the report is printed or saved as PDF.
- **Growth Appetite follow-up flow** — After receiving their report, customers can opt in to a follow-up by clicking "Schedule a review with an IBM Specialist." This reveals a short set of follow-up questions (sponsor support, expansion plans, budget horizon) inline. The answers pre-fill a `mailto:` to the IBM team.
- **Self-contained standalone file** — A single-file version of the full assessment that can be opened directly from a desktop without any internet connection or local server. All styles, scripts, and data are bundled inline.

### ◎ Changed behaviour
- **Milestone Register made the single source of truth** — Previously, the report was reading milestone content from three separate places that had drifted out of sync with each other and with the workbook. All report content (milestone definitions, journey stages, remediation steps, product pills) now compiles from the Milestone Register in one step. Editing the workbook and saving is all that is needed to update what the report shows.
- **Stage gating direction corrected** — The scoring engine was walking down from Stage 5 to find the current stage, which meant a customer who hadn't answered any questions was placed at Stage 5. It now walks up from Stage 1 — a stage is only awarded when all gating milestones at that level are confirmed as met.
- **Action plan can no longer come back empty** — If a customer has met all milestones within their target horizon, the action plan now falls back gracefully to unassessed capabilities or longer-horizon items rather than crashing.
- **Growth Appetite questions moved out of the main questionnaire** — These follow-up questions were appearing as a standard step in the assessment wizard. They are now only shown after the report, when the customer opts in via the CTA button.

### ⚑ Infrastructure
- **IBM GitHub repo created** — Hosted on the internal IBM GitHub under `ALM-Consumability/M-GRAT`.
- **README written for contributors** — Includes step-by-step guide for editing questions, running the local dev server, and understanding the data pipeline.
- **Both workbooks watched by the dev server** — Saving either the Question Binder or the Milestone Register now triggers an automatic recompile. Previously only the Question Binder was watched, so register changes had no effect until manually rebuilt.
