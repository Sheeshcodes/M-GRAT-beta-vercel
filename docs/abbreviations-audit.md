# M-GRAT abbreviations audit

Scope: user-facing text in `data/assessment.js`, `data/report_data.js`, `data/journey.js`, `data/milestone-actions.js`, `report.html`, `index.html`, `js/app.js` and `js/report.js`.
Excluded: SVG path codes (`M16`, `M26`…), code tokens (`JS`, `CSS`, `JSON`, `DOM`, `SEP`) and HTML comments (`ACT`, `CTA`).

**Basis column:** `Tool` = taken from how the tool itself defines it. `Product` = filled from product / industry knowledge. `Confirm` = best understanding, SME should verify. Blank = unknown, needs an SME.

**Where it appears:** `Questionnaire: <page>` = question or answer text during the assessment; `Report: …` = the named report section; `Not shown in the report` = present in the data files but never rendered.

## 1. Never expanded anywhere in the tool

| Abbreviation | Expanded form | Basis | Where it appears | Uses |
|---|---|---|---|---|
| AI | Artificial Intelligence | Product | Report: Verified value drivers; Report: Highest-value next step; Report: Next step, remediation steps | 7 |
| API / APIs | Application Programming Interface | Product | Report: Highest-value next step; Report: Next step, remediation steps; Not shown in the report (data layer only) | 7 |
| BI | Business Intelligence (as in "Power BI") | Product | Report: Highest-value next step | 1 |
| BOM / BOMs | Bill of Materials | Product | Report: Verified value drivers | 1 |
| CMMS | Computerized Maintenance Management System | Product | Questionnaire: Your maintenance operations; Report: Verified value drivers; Report: Highest-value next step; Not shown in the report (data layer only) | 4 |
| CSV | Comma-Separated Values | Product | Questionnaire: Your asset performance practice; Report: Verified value drivers; Report: Highest-value next step; Report: Next step, remediation steps; Not shown in the report (data layer only) | 5 |
| EAM | Enterprise Asset Management | Product | Questionnaire: Your Maximo capabilities | 1 |
| EDC | Edge Data Collector (Maximo Monitor) | Confirm | Report: Next step, remediation steps; Not shown in the report (data layer only) | 3 |
| ERP | Enterprise Resource Planning | Product | Questionnaire: Your maintenance operations; Report: Verified value drivers; Report: Highest-value next step; Not shown in the report (data layer only) | 3 |
| FNLT | Finish No Later Than (scheduling constraint) | Confirm | Report: Verified value drivers | 1 |
| GenAI | Generative AI | Product | Report: Verified value drivers; Report: Paths to greater value; Report: Highest-value next step; Not shown in the report (data layer only) | 21 |
| GIS | Geographic Information System | Product | Report: Verified value drivers | 1 |
| GPS | Global Positioning System | Product | Report: Verified value drivers; Report: Highest-value next step; Report: Next step, remediation steps; Not shown in the report (data layer only) | 9 |
| GWW |  |  | Report: Paths to greater value | 2 |
| HCM | Human Capital Management (as in "Oracle HCM") | Product | Report: Next step, remediation steps | 2 |
| HR | Human Resources | Product | Report: Verified value drivers; Report: Next step, remediation steps; Not shown in the report (data layer only) | 9 |
| HSE | Health, Safety and Environment (as in "Maximo HSE") | Product | Report: Verified value drivers; Report: Paths to greater value; Report: Highest-value next step; Report: Next step, remediation steps; Not shown in the report (data layer only) | 13 |
| IoT | Internet of Things | Product | Questionnaire: Your asset performance practice; Questionnaire: Your Maximo capabilities; Report: Verified value drivers; Report: Paths to greater value; Report: Paths to greater value (compare view); Report: Highest-value next step; Not shown in the report (data layer only) | 27 |
| ISO | International Organization for Standardization (ISO 14224: reliability and maintenance data for equipment) | Product | Report: Paths to greater value | 4 |
| IT | Information Technology | Product | Report: Verified value drivers; Report: Next step, remediation steps | 8 |
| KPI / KPIs | Key Performance Indicator | Product | Report: Verified value drivers; Report: Paths to greater value (compare view); Report: Next step, remediation steps; Not shown in the report (data layer only) | 11 |
| MAS | Maximo Application Suite (product name appears in full only in the page title and logo alt text, never as "(MAS)") | Tool | Report: Verified value drivers; Report: Paths to greater value; Report: Highest-value next step; Report: sidebar and download menus; Report: PDF export and seller email | 26 |
| MQTT | Message Queuing Telemetry Transport | Product | Report: Next step, remediation steps; Not shown in the report (data layer only) | 3 |
| MRO | Maintenance, Repair and Operations | Product | Questionnaire: Your goals and priorities; Report: Verified value drivers; Report: Paths to greater value; Report: Highest-value next step | 5 |
| OEM | Original Equipment Manufacturer | Product | Questionnaire: Your asset performance practice; Report: Verified value drivers; Report: Paths to greater value; Report: Highest-value next step; Not shown in the report (data layer only) | 8 |
| OOB | Out-of-the-box | Product | Report: Verified value drivers | 1 |
| PDF | Portable Document Format | Product | Report: sidebar and download menus; Report: PDF export and seller email; Report: footer menu and stage compare view | 11 |
| PI (in "OSIsoft PI/AVEVA") | Vendor product name (OSIsoft PI, now AVEVA PI System), not an expansion | Product | Questionnaire: Your asset performance practice | 1 |
| PLC / PLCs | Programmable Logic Controller | Product | Questionnaire: Your asset performance practice; Report: Next step, remediation steps | 2 |
| PTO | Paid Time Off | Product | Report: Next step, remediation steps | 2 |
| REST | Representational State Transfer (as in "REST API") | Product | Report: Next step, remediation steps; Not shown in the report (data layer only) | 6 |
| ROI | Return on Investment | Product | Report: Highest-value next step (Accelerate card) | 2 |
| RS | Reliability Strategies (milestone `RP-2-RS`) | Tool | Report: Verified value drivers | 4 |
| SAP | Vendor name, not an expansion (SAP SE) | Product | Report: Verified value drivers; Report: Next step, remediation steps | 3 |
| SCADA | Supervisory Control and Data Acquisition | Product | Questionnaire: Your asset performance practice; Report: Next step, remediation steps | 3 |
| SNLT | Start No Later Than (scheduling constraint) | Confirm | Report: Verified value drivers; Report: Highest-value next step | 2 |
| SPOG | Single Pane of Glass (Maximo Health) | Confirm | Report: Verified value drivers; Report: Highest-value next step | 2 |
| WO / WOs | Work Order(s) | Product | Questionnaire: Your asset performance practice; Report: Verified value drivers; Report: Highest-value next step | 8 |

## 2. Expanded at least once, but used bare elsewhere

Consider expanding at first use on each page or in a hover tip.

| Abbreviation | Expanded form (as defined in the tool) | Where it appears | Uses |
|---|---|---|---|
| APM | Asset Performance Management | Report: Verified value drivers; Report: Paths to greater value; Report: Highest-value next step; Report: footer menu and stage compare view | 44 |
| FSM | Field Service Management | Report: Paths to greater value; Report: Highest-value next step; Report: footer menu and stage compare view; Not shown in the report (data layer only) | 35 |
| FMEA | Failure Modes and Effects Analysis | Questionnaire: Your asset performance practice; Questionnaire: Your Maximo capabilities; Report: Verified value drivers; Report: Paths to greater value; Report: Paths to greater value (compare view); Report: Highest-value next step; Report: Next step, remediation steps; Not shown in the report (data layer only) | 95 |
| PM / PMs | Preventive Maintenance | Questionnaire: Your maintenance operations; Questionnaire: Your asset performance practice; Report: Verified value drivers; Report: Paths to greater value; Report: Paths to greater value (compare view); Report: Highest-value next step; Report: Next step, remediation steps; Not shown in the report (data layer only) | 82 |
| AIP | Asset Investment Planning | Report: Verified value drivers; Report: Paths to greater value; Report: Paths to greater value (compare view); Report: Highest-value next step; Report: Next step, remediation steps; Not shown in the report (data layer only) | 53 |
| OT | Operational Technology | Report: Verified value drivers; Report: Paths to greater value; Report: Paths to greater value (compare view); Report: Highest-value next step; Report: Next step, remediation steps; Not shown in the report (data layer only) | 30 |
| RCBF | Root-cause-before-failure | Report: Verified value drivers; Report: Paths to greater value; Report: Paths to greater value (compare view); Report: Highest-value next step; Report: Next step, remediation steps; Not shown in the report (data layer only) | 25 |
| RSE | Risk Scenario Engine | Report: Paths to greater value; Report: Paths to greater value (compare view) | 14 |
| MVI | Maximo Visual Inspection | Report: Verified value drivers; Report: Next step, remediation steps; Not shown in the report (data layer only) | 5 |
| CBM / CBM+ | Condition-Based Maintenance | Report: Verified value drivers; Report: Paths to greater value; Not shown in the report (data layer only) | 4 |
| GAMP | Good Asset Management Practices | Report: Paths to greater value | 2 |
| FTFR | First-Time Fix Rate | Report: Paths to greater value | 2 |
| MTTR | Mean time to repair | Report: Verified value drivers; Report: Next step, remediation steps | 3 |
| MTTD | Mean time to diagnose | Report: Verified value drivers | 1 |
| RUL | Remaining useful life | Report: Verified value drivers; Report: Next step, remediation steps | 3 |
| LOTO | Lock-out/tag-out | Report: Next step, remediation steps | 2 |
| LABTRANS | Labor Actuals (Maximo labor transactions) | Report: Verified value drivers; Report: Highest-value next step; Not shown in the report (data layer only) | 7 |
| DOCLINKS | Attached documents (Maximo object name) | Report: Verified value drivers | 1 |

Stage codes `APM1`–`APM5` and `FSM1`–`FSM5` are shorthand for stage numbers on each track; they appear in the data layer only.

## 3. Needs an SME

- **GWW** appears only as "MAS Scheduler (GWW)" on the Paths to greater value stage cards.
- Items marked `Confirm` above: EDC, FNLT, SNLT, SPOG.
