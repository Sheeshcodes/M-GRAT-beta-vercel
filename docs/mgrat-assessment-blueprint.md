# M-GRAT assessment blueprint — Work / Asset / Inventory model (proposal)

**Status:** proposal for discussion. Nothing in `js/` or `data/` has changed.
**Grounding:** every number below comes from running a sample customer through the current `js/scoring.js` and `data/report_data.js`. The tier model is a proposed layer on top of that engine.

**Flow:** Assessment questions → Capability classification → Maturity scoring → Recommended opportunities

---

## 1. What the whiteboard proposes

```mermaid
flowchart TD
  Q[Capture<br/>Questionnaire] --> S[Synthesis<br/>Knowledgebase + Milestone Register]
  S --> R[Report]
  R --> R1[Value capture from Maximo<br/>Work / Asset / Inventory]
  R --> R2[Value potential]
  R --> R3[You are here<br/>gratification + profile visual]
  R --> R4[Opportunities<br/>Discover, Try, Buy → Adoption]
  R --> R5[Recommendations<br/>Immediate unlock → Target outcome]
```

The capture side organises EAM into three columns. Each column has a capability stack, with the basics at the top and the advanced items at the bottom.

| Column | Add-on at the foot of the column | Whiteboard note |
|---|---|---|
| **Work** | Field Service Management (FSM), Environment Health and Safety (EHS), Asset Investment Planning (AIP) | "Higher weightage" at the top, "Pre-requisites?" |
| **Asset** | Asset Performance Management (APM) | |
| **Inventory** | Inventory Optimization (MIO) | Red "Information gap" |

- **Top of a column** is core and fundamental. It gets higher weightage.
- **Bottom of a column** is advanced. It gets "bonus scores, less weightage".

## 2. Capability classification: three tiers

Each question is already tied to a milestone through `milestoneId` in `data/assessment.js`. The classification adds two attributes to each milestone: a **column** and a **tier**.

### 2.1 Tier rule

The milestone `level` in the register already carries the maturity ordering, so the tier can be derived from it. Nothing needs to be authored by hand.

| Tier | Rule | Meaning | Weight (proposal) |
|---|---|---|---|
| **Core and fundamental** | level 1 | Without these, nothing else works. These are hygiene, not opportunities. | 50% |
| **Good asset management practice** | level 2–3 | What a well-run EAM operation does. | 35% |
| **Advanced practice** | level 4+ | Predictive, optimised and automated practice. These are bonus items. | 15% |

### 2.2 Column rule

| Column | Register pillars | Milestones asked today |
|---|---|---|
| **Work** | Work Management, Inspections, Scheduling, Assignment & Dispatch, Workforce Availability | 15 |
| **Asset** | Asset Data, Reliability Practices, Condition Monitoring | 16 |
| **Inventory** | Supply Chain & Inventory | 4 |

Reliability and Condition Monitoring sit under Asset because that is where APM begins. Failure codes (`RP-1-FC`) could arguably sit under Work, since they are captured on work orders. That is a judgment call.

### 2.3 Resulting classification

| Column | Core and fundamental | Good practice | Advanced |
|---|---|---|---|
| **Work** | WM-1-JPBASIC, IC-1-PROG, SCH-1-DATES, AS-1-OWN, WA-1-BAS | WM-2-JPNEEDS, WM-3-JPAR, IC-2-INSB, IC-3-METB, SCH-2-FWD, SCH-3-CONS, AS-2-CENT, AS-3-BEST, WA-2-ACT, WA-3-EFF | **none asked** |
| **Asset** | AD-1-REG, AD-1-CRIT, CM-1-LF, RP-1-FC | AD-2-CLAS, AD-2-HIER, CM-2-HLTH, CM-2-TRIG, CM-3-IOT, CM-3-MVAR, RP-2-RS, RP-3-FMEA | CM-4-PRED, CM-5-RCBF, CM-6-LCFDBK, RP-5-FGOV |
| **Inventory** | SC-1-REG | SC-2-BASICS, SC-3-PLAN | SC-4-OPT |

**Finding: Work has no advanced tier.** The questionnaire stops at level 3 for Work. The register already holds level 4+ Work milestones that are never asked:
- `SCH-4-OPT`, `SCH-5-AUTO`
- `AS-4-AUTO`, `AS-5-FULL`
- `WM-4-DASH`, `WM-4-JPAIP`, `WM-5-GENAI`
- `WE-5-BKIN` through `WE-8-AI`

This is probably the "information gap" the whiteboard flags. Until those questions exist, the Work score has to be renormalised (see 3.1).

## 3. Maturity scoring

### 3.1 Formula

```
tier score     = milestones MET in tier / milestones asked in tier
column score   = (0.50 × core + 0.35 × good + 0.15 × advanced) / sum of weights for tiers that have questions
overall score  = 0.45 × Work + 0.45 × Asset + 0.10 × Inventory
```

- **Renormalise when a tier has no questions.** Without this, Work could never score above 85. This is why Work is divided by 0.85 in the example.
- **The column weights of 45 / 45 / 10 are not new.** They are the current dimension weights regrouped. Work is WM 15 + IC 10 + SCH 10 + AS 10. Asset is AD 15 + RP 15 + CM 15. Inventory is SC 10.
- **UNKNOWN counts as not met.** This is the same as today. Pass 1 already handles it.

### 3.2 Visualisation

The whiteboard calls for "gratification plus a visualisation of the current profile". I recommend a **tiered stack per column**, not a single radar:
- Three columns: Work, Asset, Inventory.
- Within each column, three bands (core, good, advanced), filled according to the proportion MET.
- A headline number sits above the stack.

This is more accessible than a radar because it shows where the customer is in each column and what is missing. It also mirrors the column layout on the whiteboard.

Lead the report with what is **already done** (the gratification), then what is open.

I haven't seen the marketecture or the other ALM expert models you want to align with. The column and tier labels here would need checking against them.

## 4. Worked example

A customer with a decent EAM base but little beyond it.

### 4.1 Inputs

| Question | Answer |
|---|---|
| `Q-OBJ` | Reduce unplanned downtime; Improve MRO inventory efficiency |
| `Q-OBS` | Too much work is reactive; Inventory shortages delay work |
| `grp-asset` | Registry yes, criticality yes, classification no, hierarchy no |
| `grp-wm` | Job plan basics yes; needs and asset relationships no |
| `Q-IC-MULTI` | Inspection programme, digital inspections |
| `Q-SC-MULTI` | Parts tracked, Maximo storerooms and reorder points |
| `Q-FSM-SCH` / `-AS` / `-WA` | Level 1 on all three |
| `grp-rp` | Failure codes yes; strategy, FMEA, governance no |
| `Q-CM-CORE` | Low-frequency capture only |
| `Q-CM-ADV` | None of the above |

### 4.2 Capability classification and scoring

| Column | Core | Good | Advanced | Column score |
|---|---|---|---|---|
| **Work** | 5/5 | 1/10 | none asked | **63** (53.5 ÷ 0.85) |
| **Asset** | 4/4 | 0/8 | 0/4 | **50** |
| **Inventory** | 1/1 | 1/2 | 0/1 | **68** |

**Overall (proposed): 58**

The current engine gives the same customer **36** ("Core operations established"). Both numbers come from the same answers. The new model is more generous because core items carry half the weight.

This is a calibration decision (see section 7). If the score is meant to give gratification, 58 reads better. If it is meant to be strict, the core weight should come down.

### 4.3 "You are here" (growth paths)

The stage gating is unchanged. It is the highest stage where every assessed milestone is MET.

| Track | Current | Target (from `Q-OBJ`) | Next stage |
|---|---|---|---|
| APM | Stage 1 | Stage 4 | Stage 2 |
| FSM | Stage 1 | Stage 4 | Stage 2 |

Both tracks have attained Stage 1, because every assessed Stage 1 milestone is MET. Stage 2 is the next gate.

### 4.4 Recommended opportunities

The current engine's top 3 for this customer:

| # | Milestone | Why it ranks |
|---|---|---|
| 1 | `AD-2-CLAS` Asset classification | Gates APM stage 2, prerequisites met |
| 2 | `AS-2-CENT` Centrally managed dispatch | Gates FSM stage 2, prerequisites met |
| 3 | `CM-2-HLTH` Foundational health scoring | Gates APM stage 2, prerequisites met |

Two observations from this run:
- **The customer's stated obstacles didn't change the ranking.** "Reactive work" maps to `RP-1-FC`, which is already met. "Inventory shortages" maps to `SC-2-BASICS` (met) and `SC-3-PLAN` (secondary). `SC-3-PLAN` doesn't gate the next stage, so it doesn't make the top 3. The sort ranks gating first and obstacles fourth.
- **`CM-2-HLTH` has all its prerequisites met.** It needs `AD-1-REG`, `AD-1-CRIT` and `IC-2-INSB`, and the customer has all three. They are ready to try Maximo Health today, but the current report shows it only as the third milestone in a list.

## 5. Opportunities versus requirements

This answers "what do we highlight versus what is basic, and how do we populate requirements".

| | Basic requirement | Key opportunity |
|---|---|---|
| What it is | A **core** tier milestone | A good or advanced milestone **attached to a Maximo module** |
| How it appears | A checklist line in "where you are" | A headline card in the report |
| Why | The foundation is missing | There is value to capture, with a reason to act |

### 5.1 Populating requirements

An opportunity is a milestone with a module. **Its requirements are its prerequisite chain**, taken from the `prerequisites` field already in the register. The report shows which are met and which are open.

Example, **Maximo Health** (`CM-2-HLTH`) for the sample customer:

| Requirement | Status |
|---|---|
| Standardised asset registry (`AD-1-REG`) | Met |
| Equipment criticality scored (`AD-1-CRIT`) | Met |
| Digital inspections (`IC-2-INSB`) | Met |
| **Readiness** | **3 of 3: ready to try** |

For a customer missing requirements, the same card shows what to close first. A customer with core items unmet sees those as basic requirements, not as opportunities.

### 5.2 Opportunity state: Discover → Try → Buy → Adoption

The whiteboard uses this progression. The state can combine two inputs the questionnaire already collects:

| Input | Source |
|---|---|
| **Requirement readiness** (% of the prerequisite chain MET) | Pass 1 states and the `prerequisites` field |
| **Current usage of the module** | `grp-usage` (Don't use / Interested but haven't tried / Exploring, and the use options above them) |

| Readiness | Usage | State shown |
|---|---|---|
| Incomplete | any | Foundations needed |
| 100% | Don't use / not tried | **Discover** |
| 100% | Exploring | **Try (set-up)** |
| 100% | Not licensed or not owned | **Buy** |
| 100% | In use, practice not yet MET | **Adoption** |

`grp-usage` is not scored today, so this would be its first use. The "Buy" state needs licence data that the questionnaire doesn't collect.

### 5.3 Why we recommend it

Each opportunity card gets a reason, built from data we already hold:
1. **Value statement** from the register (`valueStatement`).
2. **Objective match** from `Q-OBJ`, if the opportunity moves the customer's target stage.
3. **Obstacle match** from `Q-OBS`, if it is a primary or secondary mapping.
4. **Gating**, if it unlocks the next APM or FSM stage.

## 6. Growth paths with EHS, AIP and MIO

Today the engine has two tracks. `attainedStage()` in `js/scoring.js` is hard-coded to the `apmStage` and `fsmStage` fields (`track === "APM" ? m.apmStage : m.fsmStage`).

To add tracks:

| Track | Register status today | What's missing |
|---|---|---|
| **EHS** | `HS-2-JPS`, `HS-2-INC` exist, flagged "incomplete milestone set" | Stage field, more milestones, questions |
| **AIP** | Register pillar exists (`AIP-#-##`) | Stage field, milestones, questions |
| **MIO** | `SC-4-OPT` and `SC-5-STRAT` already carry APM and FSM stages | A dedicated stage field and questions |

Changes needed:
1. Add `ehsStage`, `aipStage` and `mioStage` to each milestone in the register.
2. Change `attainedStage()` to take the field name from a track list instead of an if/else.
3. Show each track as a stepper in "you are here". Tracks with no questions yet stay hidden, so the report doesn't show empty tracks.

On the whiteboard, EHS and AIP sit at the foot of the **Work** column, and MIO at the foot of **Inventory**. That suggests each add-on track belongs to a column. That fits: FSM and EHS to Work, APM to Asset, MIO to Inventory.

## 7. Open decisions

| # | Decision | Why it matters |
|---|---|---|
| 1 | **Tier weights (50 / 35 / 15)** | The sample customer moves from 36 to 58. |
| 2 | **Tier rule (level-based)** | A level-based rule is simple but may put a milestone in the wrong tier. Overrides can be added. |
| 3 | **Work advanced tier** | Needs new questions on SCH-4, AS-4, WM-4 and WE-5+. Without them, renormalisation applies. |
| 4 | **Whether `WA-*` counts in the score** | It is unscored today. In this model it contributes to Work. |
| 5 | **Where `RP-1-FC` sits** | Asset (this proposal) or Work. |
| 6 | **How "Buy" is detected** | Needs licence information. |
| 7 | **Marketecture alignment** | I haven't seen it. Column and tier names need checking. |
| 8 | **Should obstacles outrank gating?** | The example shows obstacles never reach the top 3. |

## 8. Known quirks that affect this model

These exist in the current engine and carry over unless fixed (taken from reading `js/scoring.js` and `data/report_data.js`):

1. **`SC-4-OPT` is asked twice** (in `Q-SC-MULTI` and `Q-CM-ADV`). Pass 1 keeps the first answer, so a blank first answer blocks the second.
2. **Some prerequisites can never be met.** `RP-4-RCBF` and `CM-2-MON` are not asked, so they stay UNKNOWN. That blocks `RP-5-FGOV`, `CM-3-IOT` and `CM-6-LCFDBK` from ever counting as "unlocked", and so from reaching a readiness of 100%.
3. **`Q-RP4` is labelled FMEA governance but maps to `RP-5-FGOV`** (level 5, APM stage 5).
4. **FSM stage 5 has no assessed milestones**, so the practical FSM ceiling is 4.

Quirk 2 matters for section 5. An opportunity whose prerequisite chain includes an unasked milestone can never show full readiness.

## 9. Implementation sketch (if approved)

| Step | File | Change |
|---|---|---|
| 1 | `scripts/build_report_data.py` (referenced in the `scoring.js` header) | Add `column` and `tier` to each milestone |
| 2 | `js/scoring.js` | Add a Pass 2b for column and tier scores, and generalise `attainedStage()` over a track list |
| 3 | `js/scoring.js` | Add an opportunity builder: prerequisite closure, readiness, state |
| 4 | `js/report.js` | Render the tiered stack, "you are here" steppers and opportunity cards |
| 5 | Questionnaire | Add Work advanced-tier questions |

Run the new scoring alongside the current score first, to compare the two across real submissions before switching.

---

## 10. Worked example: one opportunity end to end (`CM-2-HLTH`, Maximo Health)

This traces a single milestone through every layer of the model. Each field is tagged with its source:
**[Q]** questionnaire (`data/assessment.js`), **[R]** milestone register (`data/report_data.js`), **[A]** actions (`data/milestone-actions.js`), **[J]** journey (`data/journey.js`), **[P]** Maximo product documentation (IBM public docs and community pages).

### 10.1 Capture: the question

| Field | Value | Source |
|---|---|---|
| Question | `Q-CM-CORE` (multiselect, "Which condition monitoring and health scoring capabilities are active?") | [Q] |
| Option | "Foundational Health Scoring — health scores configured in Maximo Health for at least one critical asset class, drawing from at least 3 data sources" | [Q] |
| Maps to | `CM-2-HLTH` | [Q] |
| Usage question | `grp-usage` row `Q-USE-4` "Health" ("Maximo Health for asset health scoring and fleet condition dashboards") | [Q] |

Pass 1 sets `CM-2-HLTH` to MET if ticked, UNMET if not ticked while other options are, and UNKNOWN if nothing is selected.

**Mismatch to fix:** the questionnaire option says "at least **3** data sources", but the register says "a minimum of **1** of 12 available factors". A customer who has one factor live would answer "no" to the question and be recorded as UNMET even though the register would count them as met.

### 10.2 Classification

| Attribute | Value | Source |
|---|---|---|
| Name | Foundational Health Scores | [R] |
| Pillar | Condition Monitoring & Prediction | [R] |
| Proposed **column** | Asset | rule in 2.2 |
| Level 2 → proposed **tier** | Good asset management practice | rule in 2.1 |
| Stage | APM Stage 2; no FSM stage | [R] |
| Scored dimension today | `DIM-CM` (15%) | `js/scoring.js` |

### 10.3 Requirements: the prerequisite chain

| Requirement | Milestone | Type | Sample customer |
|---|---|---|---|
| Standardised asset registry | `AD-1-REG` | Soft functional | MET |
| Equipment criticality scored | `AD-1-CRIT` | Soft functional | MET |
| Digital inspections | `IC-2-INSB` | Soft functional | MET |
| **Readiness** | | | **3 of 3** |

**Why the prerequisites matter, from Maximo itself [P]:** a Health score is a 0–100 value calculated as a weighted average of the factors you choose. The common factors are effective age against expected life, condition readings, corrective work order counts and maintenance cost. If an asset has no installation date, the age factor cannot be calculated. If a class has no expected life, there is nothing to compare against. A score built on those gaps gives a confident-looking number nobody should rely on. This is the reason the register gates Health behind asset data, criticality and inspections.

### 10.4 Opportunity card (what the report would show)

| Card element | Content | Source |
|---|---|---|
| **Title** | Switch on foundational health scoring | [R] `imperative` |
| **What it is** | Out-of-box health scoring activated in Maximo Health for at least one critical asset class | [R] `description` |
| **Maximo product** | Maximo Health. Touchpoints: Health Score Configuration, Data Source Mapping, Asset Health Dashboard; Maximo Manage asset records and work order history as data input | [R] `touchpoints` |
| **Why it matters** | "Replaces gut-feel asset condition judgment with a scored, data-backed view — giving maintainers a single number that reflects real asset health." | [R] `valueStatement` |
| **If you don't** | Maintainers assess condition by checking each data source separately, so prioritisation depends on individual judgment | [R] `respUnmet` (consequence) |
| **Effort** | Start with one critical asset class where data quality is already good, draw from at least one factor, and build the team's confidence before expanding | [R] `respUnmet` (effort) |
| **How you'd know it's done** | Health switched on; score drawing from at least one factor for one critical asset class; team has foundational knowledge of building scores | [R] `signals` |
| **Who does it** | Reliability Engineer, Asset Manager, Administrator | [R] `personas` |
| **Steps** | 1. Activate foundational health scoring for at least one critical asset class (Reliability Engineer, System Administrator). 2. Map basic score drivers such as age, PM backlog and inspection results to scoring equations (Reliability Engineer) | [A] |
| **Readiness** | 3 of 3 prerequisites met | 10.3 |

### 10.5 Product knowledge check [P]

| Claim in our content | What IBM's documentation says | Verdict |
|---|---|---|
| Health scoring is activated out of the box | The IBM Maximo Health "getting started" page lists "Activate default scores for health, criticality, and risk calculations" and creating scores from pre-configured out-of-the-box scoring models | Consistent |
| Drivers such as age, PM backlog, inspection results [A] | Community guidance names overdue PMs, work order backlog, equipment age and inspection results as contributors, and notes Maximo Health ships with out-of-the-box contributors | Consistent |
| Scoring is per asset class | Scores can be configured as scoring groups, each with its own formula and contributors, so a transformer is not scored like a pump | Consistent |
| "A minimum of **1 of 12** available factors" [R] | I could not find a published count of 12 factors | **Not verified**, so check with the product team before using the number in a report |
| Health feeds planning | IBM's overview says Health can integrate with Asset Investment Planning (AIP), supplying health, criticality and risk data | Consistent, and relevant to the AIP track in section 6 |

IBM sources: the Maximo Health overview and "Getting started for users" pages on ibm.com/docs, and the IBM Community post "Maximo Application Suite is a maturity path, not a product list". The product-knowledge search tool returned an error, so I did not use it.

### 10.6 Where it sits in the opportunity states (section 5.2)

| Customer situation | Readiness | `Q-USE-4` Health usage | State shown |
|---|---|---|---|
| Missing `AD-1-CRIT` | 2 of 3 | any | Foundations needed: close criticality first |
| All three met | 3 of 3 | Don't use, or Interested but haven't tried | **Discover** |
| All three met | 3 of 3 | Exploring | **Try (set-up)** |
| All three met, `CM-2-HLTH` not yet MET | 3 of 3 | Actively using | **Adoption** (using the product, practice not yet complete) |

### 10.7 Recommendation: immediate unlock, then target outcome

The whiteboard asks for an "immediate value unlock" followed by a "target outcome". This milestone gives both from the register:

| Step | Content | Source |
|---|---|---|
| **Immediate unlock** | `CM-2-HLTH`: switch on foundational health scores for one critical class | 10.4 |
| **What it unlocks next** | `CM-3-MVAR` (advanced multivariable health scoring) is **hard sequential** after `CM-2-HLTH`. `WM-3-PMLC` (PM lifecycle) also links from it | [R] `links` |
| **Target outcome** | APM Stage 2 "APM Foundation": a single objective health score view across critical asset classes. Stage-level outcomes also cite a 15–20% reduction in unplanned downtime for critical pilot assets | [J] |

The 15–20% figure belongs to the whole of Stage 2, not to this milestone, and I have not checked its source. Say "Stage 2" next to it, or leave it out until it has a citation.

### 10.8 Why this one gets recommended (the "why" line)

For the sample customer in section 4, it ranked third because it gates APM Stage 2 and its prerequisites are met. Two other triggers from the model would raise it:

| Trigger | Condition | Source |
|---|---|---|
| Objective | They chose "Improve operational visibility" (APM 2) or "Reduce unplanned downtime" (APM 2/3/4) | [Q] `Q-OBJ` |
| Obstacle | They chose "We lack visibility into asset health", which has `CM-2-HLTH` as its **primary** match | [Q] `Q-OBS` |

The sample customer chose neither obstacle for this milestone, so that path did not fire. A customer who did would see the card with the reason "Addresses the obstacle you selected: We lack visibility into asset health".

### 10.9 What this example shows about the model

1. **The register already holds most of what the opportunity card needs.** Title, description, value, effort, signals, personas, touchpoints, steps and prerequisites are all there. The missing pieces are the column, the tier, and the Maximo module name as a field of its own. The module is currently buried inside the `touchpoints` text.
2. **There is no "Buy" data.** Nothing here says whether the customer owns Maximo Health.
3. **The question and the register disagree** on what "met" means (3 data sources versus 1 factor). This kind of mismatch is worth auditing across all milestones before the model goes live.
4. **The "Discover / Try / Buy / Adoption" labels have no home in the data yet.** They would be computed from readiness and `Q-USE-4`, as in 10.6.
