# MAS-GOAT Analytics: Data Requirements

*A compilation of the data we need, written for the developers who will make it flow.*

---

## The story so far

Every week, sellers and product managers sit down with customers and walk them through the Growth Opportunity Assessment. The customer answers questions about how they run maintenance and field service. The tool scores their answers, places them on the APM and FSM maturity ladders, and hands back a roadmap.

Then the conversation ends, and almost everything we could have learned disappears with it.

We don't know how many people open the tool and never start. We can't see which question makes people give up. We can't tell which customers asked for a follow-up, or which Maximo applications they rarely use. We can't say whether the report helped anyone, or whether it led to an expansion. The tool is learning about our customers all day long, and we aren't keeping the notes.

**This document is the fix.** It lists every piece of data the Analytics dashboard needs, where it comes from, and what it must look like when it arrives. It also marks what the tool already captures, so you don't have to rebuild it, and what is missing.

> **Problem statement.** Engagement, completion, maturity, and outcome data are not consistently tracked. That limits our ability to understand customer engagement with Maximo and identify growth opportunities.
>
> **Users.** Sellers, product managers, and teams running assessments with customers.
>
> **What success looks like.** A dashboard that surfaces engagement, maturity, and outcome data to support informed decisions and customer conversations.

---

## How to read this document

| Tag | Meaning |
|---|---|
| **Exists** | The tool already captures this. Check it, don't rebuild it. |
| **Partial** | Something is captured, but not at the level the dashboard needs. |
| **New** | Nothing captures this today. |
| **External** | The data lives outside the tool. We need a connection, not a new field. |

Priority follows the analytics plan: **Major** data powers the headline dashboard tiles and charts. **Minor** data adds depth and can follow.

---

## Chapter 1: What the tool captures today

Before adding anything, here is what is already in the code (`js/app.js`, `js/report.js`, `docs/autotrack-ids.md`).

### Events sent today (Vercel Analytics, `window.va`)
| Event | Fired when | Data sent |
|---|---|---|
| `assessment_started` | The user starts the assessment | none |
| `assessment_page_advance` | The user moves to the next page | `page` (the page number they are moving to) |
| `assessment_page_back` | The user goes back | `from` (the page they left) |
| `assessment_exit` | The tab closes or is hidden mid-assessment | `page` (the page where they stopped) |
| `assessment_submitted` | The user submits the last page | `industry`, only when it was captured |
| `report_feedback` | The user answers the report feedback prompt | `value` |

### Click tracking today (Carbon Autotrack, `data-autotrack-id`)
Every button, radio, checkbox, and text input has an ID following `[screen]__[component-type]--[descriptor]`. The full registry is in `docs/autotrack-ids.md`. This covers the Major and Minor "CTAs hit" items already: download, talk-to-seller, maturity map, and feedback buttons.

### Session fields the facilitator enters today
`__facilitator_name`, `__contact_name`, `__contact_organization`. The code also reads `__contact_industry`, but I found no input for it among the three hard-coded session fields. Please confirm where it is set.

### Where the data goes today
Answers and scoring results live in `sessionStorage` only, and are lost when the tab closes. `dashboard.html` runs on a hard-coded `DEMO` object, not on real data.

**The gap in one sentence:** we send anonymous page-level events, but we don't store a per-customer assessment record, and the dashboard has nothing real to read.

---

## Chapter 2: The data we need

### 2.1 Engagement (Major)

| # | Data | Definition | Used by | Status |
|---|---|---|---|---|
| E1 | **Unique visits** | Distinct visitors, counted separately for the Sellers page and for the Assessment | "Unique visitors" tile | Partial |
| E2 | **Total visits** | All visits, including repeats | "of 459 total visits" sub-text | Partial |
| E3 | **Returning visitors** | Visitors who come back, over time | "Visitor trends" modal | New |
| E4 | **Drop-off by question** | The *question ID* where a person stopped, e.g. `Q-CM-ADV` | "Drop-offs" tile; "Drop-off question ID" on the customer record | **Partial.** Today we record the *page number*, not the question |
| E5 | **Follow-ups requested** | Yes/no per customer, with a timestamp | Engagement rate; "Follow-up" column | New |
| E6 | **Current and target stage** | APM and FSM, current and target, per customer | Stage charts; customer tiles | New (computed by the scoring engine, not stored) |
| E7 | **Active and underutilized Maximo applications** | Per customer, per application: Actively using / Exploring / Interested but haven't tried / Don't use | "Maximo Applications" table; "Most underutilized" tile | New (answers to the `grp-usage` question, `Q-USE-1` to `Q-USE-8`, are not stored) |

### 2.2 Success (Major)

| # | Data | Definition | Used by | Status |
|---|---|---|---|---|
| S1 | **Completion rate** | (Reports generated ÷ Unique visits) × 100 | "Completed" tile, "94% completion rate" | Partial. `assessment_submitted` exists, but "report generated" needs its own event |
| S2 | **Report feedback** | Positive or negative, from the report page, plus the optional comment | "Report feedback" tile; "Feedback" column | Partial. The `report_feedback` event sends `value`, but the comment text isn't stored |
| S3 | **Conversion** | Expansion or sign-up for a higher tier or capability | Outcome view | **External.** Not tracked in the tool (see Open questions) |

### 2.3 Customer data (Major)

| # | Data | Source | Used by | Status |
|---|---|---|---|---|
| C1 | **Customer ID** | Generated, e.g. `GOAT-01` | Customer record | New |
| C2 | **Email address** | The "send report" action | Customer table; customer record | New |
| C3 | **Facilitator name** (seller or PM) | Session details page | "Facilitator" field | Exists (captured, not stored) |
| C4 | **Customer name** | Session details page | Customer table | Exists (captured, not stored) |
| C5 | **Company name** | Session details page | Customer table | Exists (captured, not stored) |
| C6 | **Industry** | Not captured in the form. Could be derived from company name later | Industry field; completion by industry | **Partial.** Referenced in code, no clear input |
| C7 | **Status** | One of: Sent, Started, Partial (with the last section reached), Completed | "Status" column | New |
| C8 | **Journey flags** | Completion/drop-off, follow-up requested, report downloaded, feedback | Customer record | New |
| C9 | **Created and completed timestamps** | Assessment start and finish | "Created", "Completion" fields | New |
| C10 | **Full responses** | Every answer, keyed by question ID | "Responses" tab | New (currently `sessionStorage` only) |
| C11 | **Report output** | Maturity index score, level, strongest capabilities, stage placement | "Report" tab | New (currently `sessionStorage` only) |

### 2.4 Minor data (nice to have, can follow)

| # | Data | Detail | Status |
|---|---|---|---|
| M1 | **CTAs hit** | Download report, additional resources (maturity maps), Sellers page CTAs and video plays | Exists via Autotrack IDs. Check that **video plays** have IDs |
| M2 | **Timestamps along the path** | Splash visit → Start assessment click → Submit click → Download click, or action on the feedback pop-up. Gives **dwell time** | New |
| M3 | **Country and city** | From the visit | New |
| M4 | **Device** | Mobile or desktop, per visit | New |
| M5 | **Most and least clicked buttons** | Derived from Autotrack | Derivable |
| M6 | **Total customers engaged** | Customers who generated their report | Derivable from S1 |
| M7 | **Page views per country** | "Page Views" column | New |

---

## Chapter 3: How the numbers are built

These formulas are inferred from the design screens, and each one reconciles with the sample data. Please confirm them with the product team before building.

| Dashboard element | Formula | Check against the sample screens |
|---|---|---|
| Completion rate | Completed ÷ Unique visitors | 196 ÷ 208 = 94% ✓ |
| Drop-offs | Unique visitors − Completed | 208 − 196 = 12 ✓ |
| Engagement rate | (Feedback given + Follow-ups requested) ÷ Unique visitors | (48 + 56) ÷ 208 = 50% ✓. This assumes no one both gave feedback *and* asked for a follow-up. If they can, the sum double-counts |
| Report feedback | Positive ÷ Feedback given | 45 of 48 |
| Anonymized assessments | Anonymous ÷ Total visits | 120 / 459 |
| Average time spent | Mean of (submit time − start time) | Needs M2 |
| Stage distribution | Customers in each stage ÷ Customers who completed | Needs E6 |

---

## Chapter 4: Where each dashboard element gets its data

### Dashboard page
| Element | Data needed |
|---|---|
| Unique visitors, Completed assessment, Engagement rate, Portfolio growth opportunity | E1, E2, S1, E5, S2, E6 |
| Visitor trends (modal) | E1, E3, by week |
| Customer table: Customer, Company, Status, Follow-up, Feedback, Last activity | C2 to C9 |
| Search and filters | Name, company, email; filter by company, status, follow-up, feedback, last activity |
| Export data | All of the above, as a download |

### Customer detail page
| Element | Data needed |
|---|---|
| Header: company, industry, position "1/208" | C5, C6, ordered list of customers |
| Status, stages, follow-up status, recommendation for follow-up | C7, E6, E5, plus a rule for "High / Medium / Low" |
| Responses tab | C10, with human-readable question labels |
| Report tab | C11 |
| Assessment record | C1 to C3, C6, C9, E5, E4, S2 |

### Analytics page
| Element | Data needed |
|---|---|
| Tiles | E1, S1, E4, E5, S2, E6, M2, M3, anonymized counts |
| Customer distribution by APM stage, and by FSM stage | E6, with stage names (below) |
| Maximo Applications table | E7 (% of users, Engaged, Interested) |
| Countries table | M3, M7 |

**Stage names to use in charts:**
- **APM:** 1 Digital Maintenance Foundation · 2 APM Foundation · 3 Maintenance Optimisation (CBM+) · 4 Prescriptive Reliability · 5 Reliability Enterprise
- **FSM:** 1 Reactive Execution · 2 Coordinated Operations · 3 Structured Scheduling · 4 Intelligent Field Coordination · 5 Optimized Field Operations

---

## Chapter 5: What the developers are asked to build

1. **A store for assessment records.** One record per assessment, holding the customer fields (C1 to C11) and a status. Nothing persistent exists today.
2. **Event capture at question level.** Extend `assessment_exit` and `assessment_page_advance` so they carry the *question ID*, not just the page number (E4).
3. **New events.** `report_generated`, `report_downloaded`, `followup_requested`, `send_report_clicked`. Add the timestamps needed for dwell time (M2).
4. **Persist answers and results.** Write the responses (including the Maximo applications matrix) and the scoring result to the store instead of `sessionStorage` only.
5. **Bridge scripts.** Scripts that move data from the tool and from the analytics source into the dashboard, replacing the `DEMO` object in `dashboard.html`.
6. **Naming alignment.** Use one set of event and field names across the tool, the store, and the dashboard (see `docs/autotrack-ids.md`).

---

## Chapter 6: Open questions

| # | Question | Why it matters |
|---|---|---|
| 1 | Where is **industry** captured, and is it required? | The code reads `__contact_industry`, but the session form has three fields only |
| 2 | Is the **sample data self-consistent**? | Country visitors add to 224, not 208. The five stage bars sum to about 182%, not 100%. Both need a defined rule |
| 3 | How is **conversion** measured, and where does that data live? | It's outside the tool. We need a source and a join key |
| 4 | What does **"Anonymized"** mean? | Is it a visit with no email, a masked record, or an opt-out? It changes the 120/459 count |
| 5 | What is the **consent and retention** position for names, emails, and company names? | Personal data stored in a new place needs a privacy review |
| 6 | Who sees what? | The screens show a **Seller** view and an **Admin** view. We need access rules per role |
| 7 | How is "**Recommendation for follow-up**" (High/Medium/Low) calculated? | Appears on the customer page, with the tooltip "high growth potential and a high growth appetite" |
| 8 | Which **terminology** is final: capability, application, or module? | The screens use all three. IBM documentation uses "application" |
| 9 | Can a customer **take the assessment more than once**? | Affects "unique" counts and whether we keep history |
| 10 | What is the **source of truth for visits**: Vercel Analytics or Amplitude/Segment? | The code uses `window.va` (Vercel), and the Autotrack registry points to Amplitude. We should pick one for the dashboard |

---

## Appendix: Question IDs the dashboard will reference

Per-question drop-off needs these IDs to stay stable. They come from `data/assessment.js` and the Maximo usage page.

| Page | Section | Question IDs |
|---|---|---|
| Your goals and priorities | Goals & priorities | `Q-OBJ`, `Q-OBS` |
| Your maintenance operations | Asset data, work management, inspections, spare parts | `grp-asset` (`Q-AD1`–`Q-AD4`), `grp-wm` (`Q-WM1`–`Q-WM3`), `Q-IC-MULTI`, `Q-SC-MULTI` |
| Your field service operations | Scheduling, assignment, workforce | `Q-FSM-SCH`, `Q-FSM-AS`, `Q-FSM-WA` |
| Your asset performance practice | Reliability, condition monitoring | `grp-rp` (`Q-RP1`–`Q-RP4`), `Q-CM-CORE`, `Q-CM-ADV` (optional) |
| Your Maximo capabilities | Maximo usage | `grp-usage` (`Q-USE-1`–`Q-USE-8`) |
| Your organisational appetite | Organisational appetite | `Q-SPONSOR`, `Q-PLANS`, `Q-HORIZON`, `Q-BUDGET` |

*Session details (facilitator, customer, organization) come first and use `__facilitator_name`, `__contact_name`, `__contact_organization`.*

---

*Sources: the analytics plan (Majors and Minors), the Analytics dashboard design screens, `js/app.js`, `js/report.js`, `data/assessment.js`, `MAS-growth-assessment-self-serve.html`, and `docs/autotrack-ids.md`.*
