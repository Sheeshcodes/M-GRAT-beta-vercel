# MAS-GOAT Analytics: Technical PRD

**Status:** Draft v0.1 · **Audience:** Developers · **Companion:** `docs/data-requirements.md` (narrative version)

## 1. Problem
Engagement, completion, maturity, and outcome data are not consistently tracked. We cannot see how the tool is used or what it tells us about customers' use of Maximo.

## 2. Goal and non-goals
**Goal:** Persist one record per assessment, emit the events needed for funnel metrics, and feed three dashboard pages (Dashboard, Customer detail, Analytics).

**Non-goals:** Conversion tracking inside the tool (external, see OQ-3). Changing scoring logic. Industry derivation from company name (later).

## 3. Users
| Role | Access (to confirm, OQ-6) |
|---|---|
| Seller | Dashboard, own customers |
| Admin | Dashboard, Analytics, all customers |

## 4. Current state (from code)
- Events via `window.va` (Vercel): `assessment_started`, `assessment_page_advance {page}`, `assessment_page_back {from}`, `assessment_exit {page}`, `assessment_submitted {industry?}`, `report_feedback {value}`.
- Click tracking via `data-autotrack-id` (registry: `docs/autotrack-ids.md`).
- Answers (`assessmentResponses`) and results (`scoringResult`) are in `sessionStorage` only.
- `dashboard.html` reads a hard-coded `DEMO` object.
- Session fields: `__facilitator_name`, `__contact_name`, `__contact_organization`. `__contact_industry` is read by `app.js` and `scoring.js` but has no input in the session form (OQ-1).

## 5. Data model: `assessment_record`
| Field | Type | Source | Notes |
|---|---|---|---|
| `customer_id` | string | generated | e.g. `GOAT-01` |
| `visitor_id` | string | analytics | distinguishes unique from returning |
| `facilitator_name` | string | `__facilitator_name` | |
| `contact_name` | string | `__contact_name` | PII |
| `contact_email` | string? | "Send report" action | PII; null if never sent |
| `organization` | string | `__contact_organization` | |
| `industry` | string? | `__contact_industry` | OQ-1 |
| `status` | enum | derived | `sent` · `started` · `partial` · `completed` (OQ-7) |
| `last_section` | string? | derived | for "Partial · {section}" |
| `dropoff_question_id` | string? | new event | e.g. `Q-CM-ADV` |
| `created_at`, `completed_at`, `last_activity_at` | timestamp | events | |
| `responses` | json | `answers` | keyed by question ID, includes `Q-USE-1..8` |
| `result` | json | `score()` output | see section 6 |
| `followup_requested` | bool + timestamp | new event | |
| `followup_status` | enum | new | `none` · `due` · `done` (OQ-8) |
| `report_downloaded` | bool + timestamp | new event | |
| `feedback_value` | enum? | `report_feedback` | `yes` / `no` |
| `feedback_comment` | text? | report textarea | not stored today |
| `country`, `city`, `device` | string | visit | OQ-5 |

## 6. Fields already produced by `score()` (no new logic needed)
`maturity.{score,level,levelLabel}` · `apm.{currentStage,targetStage,nextStage}` · `fsm.{currentStage,targetStage,nextStage}` · `dimensions` · `actionPlan` · `milestoneCounts` · `growthAppetite.{score,max=8,tier}`

`growthAppetite.tier`: score ≥ 6 → High, ≥ 3 → Medium, else Low. The score comes from the four `follow-up` page questions (`Q-SPONSOR`, `Q-PLANS`, `Q-HORIZON`, `Q-BUDGET`).

## 7. New events
| Event | Fired when | Payload |
|---|---|---|
| `assessment_started` (extend) | Start click | `visitor_id`, `customer_id`, `ts` |
| `assessment_exit` (extend) | Tab hidden mid-assessment | add `question_id` (last answered or visible), `ts` |
| `report_generated` | Report page renders | `customer_id`, `ts` |
| `report_downloaded` | PDF or responses download | `customer_id`, `type`, `ts` |
| `followup_requested` | Talk-to-seller / schedule review click | `customer_id`, `source_id` (autotrack ID), `ts` |
| `send_report_clicked` | "Send report" | `customer_id`, `ts` (email stored server-side) |
| `report_feedback` (extend) | Feedback answered | add `comment`, `customer_id` |

## 8. Card derivation spec
Legend: ✓ derivable now · ◐ needs new data · ? rule undefined (see Open questions). Sample numbers are from the design screens.

### 8.1 Dashboard and Analytics tiles
| Card | Formula | Inputs | Sample check | Status |
|---|---|---|---|---|
| Unique visitors | count distinct `visitor_id` | visits | 208 | ◐ |
| ↳ "of N total visits" | count visits (sessions) | visits | 459 | ◐ |
| Completed | count `status = completed` | records | 196 | ◐ |
| ↳ Completion rate | Completed ÷ Unique visitors | | 196/208 = 94% ✓ | ◐ |
| Drop-offs | Unique visitors − Completed | | 208−196 = 12 ✓ | ? OQ-4 |
| Engagement rate | (feedback given + follow-ups requested) ÷ Unique visitors | | (48+56)/208 = 50% ✓ | ◐ (assumes no overlap) |
| Report feedback | Positive count ÷ Feedback given; label by threshold | | 45/48 = 94% → "Positive" | ? thresholds |
| Customers' growth appetite | portfolio roll-up of `growthAppetite.tier` | tier per record | "High" | ? roll-up rule |
| Customers' growth potential | portfolio roll-up of per-customer growth potential (8.5) | `apm`/`fsm` current and target | "High; most early-stage" | ◐ (per-customer rule defined; roll-up open, OQ-2) |
| Portfolio growth opportunity (Dashboard) | same roll-up, plus "{n}% early-stage customers" (8.5) | | "High", "72% early-stage" | ◐ (as above) |
| Most underutilized Maximo capability | application with the lowest Engaged | `Q-USE-n` answers | Visual Inspection (12) shown as "MVI" | ◐ (name mismatch) |
| Average time spent | mean(`completed_at` − `created_at`) | | "00:25" | ◐ (unit? OQ-9) |
| Anonymized assessments | anonymous ÷ total visits | | 120/459 | ? OQ-10 |
| City with highest engagement | city with max (visits or views) | geo | Austin, US | ◐ (metric? OQ-9) |

### 8.2 Charts
| Card | Formula | Notes |
|---|---|---|
| Customer distribution by APM stage | share of completed records per `apm.currentStage` (1–5) | Stage names: Digital Maintenance Foundation · APM Foundation · Maintenance Optimisation (CBM+) · Prescriptive Reliability · Reliability Enterprise |
| Customer distribution by FSM stage | share per `fsm.currentStage` (1–5) | Reactive Execution · Coordinated Operations · Structured Scheduling · Intelligent Field Coordination · Optimized Field Operations |
| Visitor trends | weekly unique and returning visitor counts | x-axis ends at today's date |

The y-axis reads "Percentage of customers", so each chart must sum to 100%. Denominator: completed customers (OQ-11).

### 8.3 Tables
| Table | Column | Derivation |
|---|---|---|
| Maximo Applications | Engaged | count(Actively using) + count(Exploring) ✓ matches every row (e.g. Manage 96+12 = 108) |
| | Interested | count("Interested but haven't tried") |
| | % of users | **Engaged ÷ 120** reproduces all 8 rows (108/120 = 90%). Header says "Active for 190 users" (OQ-12) |
| | Sub-text | "{n} active · {n} exploring" |
| Countries | Visitors | count by country |
| | Visitors % | **÷ 224** reproduces the rows (92/224 = 41%). 224 is the sum of the 15 rows shown and ≠ 208 unique visitors (OQ-12) |
| | Page Views | count of page views by country |
| Customers | Status | see `status` enum |
| | Follow-up | Requested / — |
| | Feedback | Helpful / Not helpful / — |
| | Last activity | relative time of `last_activity_at` |

### 8.4 Customer detail
| Element | Source |
|---|---|
| Status; "Finished 8 weeks ago" | `status`, `completed_at` |
| FSM current → target | `fsm.currentStage` → `fsm.targetStage`, shown as "FSM1 - FSM3" |
| APM current → target | `apm.currentStage` → `apm.targetStage`, shown as "APM2 - APM4" |
| Subtitle under company name | `industry`. The design still shows the placeholder `<Industry name>` while the Assessment record shows "Utilities & Energy" (OQ-1) |
| Follow-up status "Due" | requested and not yet marked done (OQ-8) |
| Recommendation for follow-up (High) | High when growth potential = High **and** growth appetite = High (per the design tooltip). Other combinations are open (OQ-2) |
| Maturity index "48/100", "Level 2" | `maturity.score`, `maturity.level` |
| Strongest capabilities | `dimensions` (top 3) |
| Responses tab | `responses`, rendered with question labels |
| Assessment record | fields in section 5 |

### 8.5 Growth potential (defined)
Per customer, from fields `score()` already returns:

| Measure | Rule |
|---|---|
| Stage gap | `target − current` per journey: `apm.targetStage − apm.currentStage`, `fsm.targetStage − fsm.currentStage` |
| Growth potential | **High** if gap ≥ 2 · **Medium** if gap = 1 · **Low** if gap = 0 |
| Early-stage | `currentStage` is 1 or 2 |

`score()` forces target ≥ current, so the gap is never negative.

**Check against the sample customer (Priya Raghavan):** APM 2 → 4 (gap 2) and FSM 1 → 3 (gap 2) give growth potential **High**. With growth appetite High, the recommendation is **High**, which matches the design.

**Still to decide (OQ-2):**
- APM and FSM can give different gaps. Working assumption: use the **larger** gap, and treat a customer as early-stage if **either** current stage is 1 or 2.
- Portfolio roll-up for the "High" tile: working assumption is the most common per-customer tier. "{n}% early-stage" is the share of completed customers who are early-stage.
- The sample data doesn't reconcile with this rule: the design shows 72% early-stage, but the stage bars put only about 47 of 182 (about 26%) in stages 1 and 2. The bar heights are my estimates from the image, so confirm before regenerating seed data.

## 9. Requirements
| ID | Requirement | Priority |
|---|---|---|
| R1 | Persist `assessment_record` on start and update on each page advance | Must |
| R2 | Record `dropoff_question_id` on exit | Must |
| R3 | Write `responses` and `result` to the store on submit | Must |
| R4 | Emit events in section 7 | Must |
| R5 | Replace `DEMO` in `dashboard.html` with store queries | Must |
| R6 | Compute card values in section 8 server-side or in a shared module, not in the page | Should |
| R7 | Export (CSV) of the customer table | Should |
| R8 | Mask PII for Seller role (hatched cells in design) | Should |
| R9 | Capture device and geo | Could |

## 10. Non-functional
- **Privacy:** names, emails, and organizations are personal data. Needs consent, retention, and access rules before launch (OQ-5).
- **Reliability:** exit events must use `pagehide`/`visibilitychange` (already in place) and `sendBeacon` for delivery.
- **Consistency:** one event name set across tool, store, and dashboard.

## 11. Acceptance criteria
1. A completed assessment creates a record with `responses` and `result`, with no data lost on tab close.
2. Every card in section 8 matches a hand calculation on a seeded data set.
3. Dropping off on any question shows that question's ID in the record.
4. The Maximo Applications table totals reconcile with the stored `Q-USE-*` answers.
5. The dashboard shows no `DEMO` data.

## 12. Open questions
| ID | Question | Working assumption |
|---|---|---|
| OQ-1 | Where is **industry** captured? | Add an input, or derive later |
| OQ-2 | **Growth potential** and **early-stage** are defined (8.5). Still open: (a) APM vs FSM gap, (b) portfolio roll-up, (c) recommendation when potential and appetite are not both High | (a) larger gap, either-journey early-stage; (b) most common tier; (c) Medium if one is High, Low otherwise |
| OQ-3 | Source and join key for **conversion**? | External, out of scope |
| OQ-4 | Should **Drop-offs** be Started − Completed, not Unique visitors − Completed? | Screens use Unique − Completed, which also counts people who never started |
| OQ-5 | Consent, retention, and **anonymized** definition (120/459)? | Anonymous = no email or name |
| OQ-6 | Role-based access (Seller vs Admin)? | As in section 3 |
| OQ-7 | Does **"Sent"** mean the report was emailed or the link was sent? | Report emailed |
| OQ-8 | Who marks a follow-up as done? | New manual action |
| OQ-9 | **Average time spent** unit (mm:ss or hh:mm)? **City with highest engagement**: by visits or page views? | mm:ss; visits |
| OQ-10 | Are the 120 anonymized items assessments or visits? The ratio mixes both | Treat as visits |
| OQ-11 | Denominator for stage charts? | Completed customers; bars must sum to 100% |
| OQ-12 | **120 vs 190** (Applications table) and **224 vs 208** (Countries) denominators? | Align both to unique visitors or completed customers |
| OQ-13 | ~~Report and Responses tabs disagreed on stages~~ **Resolved:** both tabs now show FSM1 - FSM3 and APM2 - APM4 | Closed |
| OQ-15 | The two tabs still differ in the Assessment record: Follow-up reads "Requested" (Report tab) vs "Customer requested" (Responses tab), and "Drop-off question ID" appears only on the Responses tab | One label set (`Requested`); show Drop-off question ID on both tabs, or move the record out of the tabs |
| OQ-16 | The sample customer is **Completed** but has Drop-off question ID `Q-CM-ADV`, and that question is optional. Is skipping an optional question a drop-off? | No. Drop-off applies only to non-completed records, so show "—" when `status = completed` |
| OQ-14 | Source of truth for visits: Vercel Analytics or Amplitude? | Pick one |
