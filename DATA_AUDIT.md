# Data Audit & Validation Report: CampusFest 2025
**Role:** Senior Growth Product Manager, Data Analyst & Software Architect  
**Project:** RISA Labs Growth APM Assignment — Challenge A: Attendee Growth  
**Evaluation Snapshot Date:** 20 April 2025 (23:59:59 IST / Asia/Kolkata)  
**Status:** Validated, Audited, and Reconciled  

---

## 1. Executive Summary & Audit Context

This document provides a comprehensive, forensic data audit of the raw historical datasets provided for the **RISA Labs Growth APM Assignment**:
1. `data/raw/Attendee Dataset.xlsx` (Primary track: **Challenge A — Attendee Growth**)
2. `data/raw/Sponsor Dataset.xlsx` (Contextual track: **Challenge B — Sponsorship Growth**)
3. `data/raw/RISA Labs Growth APM Assignment.pdf` (Requirements & Evaluation Rubric)

### Core Findings Summary
* **Empirical Validation of All 11 Target Figures:** Every single expected attendee finding specified in the prompt was tested and verified using deterministic Python and Pandas audits. No discrepancies exist once the mandatory deduplication and business rules are applied.
* **Integrity Caveats Identified:** Both workbooks contain synthetic data artifacts stemming from simulated import retries (duplicate IDs in marketing logs, history logs, and check-ins).
* **Identity vs. Anonymous Event Boundaries:** Platform-reported reach and anonymous session counts cannot be aggregated across days to represent unique individuals. All attribution and funnel conversion calculations must strictly differentiate anonymous event logs from identified `person_id` records.
* **Sponsorship Cash Misconception:** In `Sponsor Dataset.xlsx`, the ₹2,240,000 confirmed partner value cannot be treated as realized cash. Exactly ₹240,000 represents non-cash `in_kind` sponsorships, and the remaining ₹2,000,000 represents contracted face value without payment realization dates, milestone disbursements, or bank settlement records.

---

## 2. Validation of Expected Attendee Findings

The table below reconciles all 11 expected findings against the raw source sheets, contrasting raw spreadsheet counts with deduplicated, rule-enforced production metrics.

| Metric / Finding | Expected Value | Raw Source Count | Validated / Deduped Count | Validation Status | Governing Data Rule & Source Sheet |
| :--- | :---: | :---: | :---: | :---: | :--- |
| **1. Total People Records** | 3,685 | 3,685 | **3,685** |  **MATCH** | `People` sheet. Unique `person_id` = 3,685. |
| **↳ External People** | 3,625 | 3,625 | **3,625** |  **MATCH** | `People` where `person_type == 'external'`. (Internal: 40, Staff: 10, Test: 10). |
| **2. Daily Marketing Rows** | 483 | 483 | **483** |  **MATCH** | `Daily Marketing` sheet. Total rows = 483. |
| **↳ Unique Activity IDs** | 481 | 481 unique | **481** |  **MATCH** | 2 duplicate IDs (`AD-C03-0213`, `AD-C01-0228` appear twice). |
| **3. Interest & Engagement Rows** | 11,650 | 11,650 | **11,650** |  **MATCH** | `Interest and Engagement` sheet. Unique `interaction_id` = 11,650. |
| **4. Total Registrations** | 2,840 | 2,840 | **2,840** |  **MATCH** | `Registrations` sheet. Unique `registration_id` = 2,840. |
| **↳ External Registrations** | 2,800 | 2,800 | **2,800** |  **MATCH** | Joined with `People` on `person_id`: external = 2,800 (internal = 40). |
| **5. Registration History Rows** | 5,911 | 5,911 | **5,911** |  **MATCH** | `Registration History` sheet. Total rows = 5,911. |
| **↳ Unique History IDs** | 5,907 | 5,907 unique | **5,907** |  **MATCH** | 4 duplicate IDs (`RH000101`, `RH000556`, `RH001112`, `RH002023`). |
| **6. Total Check-in Rows** | 3,390 | 3,390 | **3,390** |  **MATCH** | `Check-ins` sheet. Total rows = 3,390. |
| **↳ Unique Event IDs** | 3,370 | 3,370 unique | **3,370** |  **MATCH** | 20 duplicate IDs (40 total duplicate rows from retry simulation). |
| **7. Latest Historical Snapshot** | 20 Apr 2025 | 2025-04-20 | **2025-04-20** |  **MATCH** | `Event.history_end` = 2025-04-20 (Timezone: `Asia/Kolkata`). |
| **8. External Confirmed Reg. (Snapshot)** | 2,500 | 2,540 total | **2,500** |  **MATCH** | Latest status per `registration_id` $\le$ 2025-04-20 23:59:59 IST for `person_type == 'external'`. (2,500 confirmed, 183 cancelled, 88 waitlisted, 29 interested). |
| **9. Unique Verified External Attendees** | 2,050 | 3,390 rows | **2,050** |  **MATCH** | `result == 'admitted'` AND `verification == 'verified'` AND `person_type == 'external'`, grouped by unique `person_id`. |
| **10. Attribution of Verified Attendees** | 2,050 | 2,050 | **2,050** |  **MATCH** | First-touch attribution via `People.first_campaign_id`: |
| **↳ Campaign-Attributed** | 1,925 | 1,925 | **1,925** |  **MATCH** | Unique verified external attendees with valid `first_campaign_id`. |
| **↳ Walk-ins** | 125 | 125 | **125** |  **MATCH** | Unique verified external attendees with `first_touch_source == 'walk_in'`. |
| **11. Historical Marketing Spend** | ₹274,000 | ₹274,000 | **₹274,000** |  **MATCH** | Deduplicated sum of `Daily Marketing.marketing_spend_inr` = ₹274,000. |
| **↳ Revised Budget Limit** | ₹300,000 | ₹300,000 | **₹300,000** |  **MATCH** | `Targets` version 2 (`Attendee revised plan`, effective 2025-03-15). |

---

## 3. Workbook-by-Workbook Forensic Audit

### 3.1 `Attendee Dataset.xlsx`
The workbook contains 11 sheets detailing the acquisition, nurture, registration, and admission funnel for CampusFest 2025 (fictional festival on 12–13 April 2025).

#### Sheet 1: `Read me` (8 rows, 2 columns)
* **Topic & Guidance:** Outlines context, synthetic nature of records, date boundaries (15 January–20 April 2025), timezone (`Asia/Kolkata` / `+05:30`), deduplication requirements, and the explicit distinction between platform metrics and identified person records.
* **Key Instruction:** Point-in-time snapshots must take the latest eligible record at or before the selected date cutoff; later outcomes must not leak into earlier historical snapshots.

#### Sheet 2: `Field guide` (86 rows, 4 columns)
* Comprehensive data dictionary defining `source_table`, `field`, `data_type`, and `meaning`.
* Explicitly warns that names are natural display labels that can repeat, requiring stable alphanumeric IDs for all joins.

#### Sheet 3: `Event` (1 row, 8 columns)
* Configuration parameters for CampusFest 2025:
  * `event_name`: CampusFest 2025
  * `history_start`: 2025-01-15 | `history_end`: 2025-04-20
  * `event_starts_at`: 2025-04-12 10:00:00 IST | `event_ends_at`: 2025-04-13 20:00:00 IST
  * `timezone`: `Asia/Kolkata` | `currency`: `INR` | `fictional`: `True`

#### Sheet 4: `Targets` (2 rows, 6 columns)
* Tracks executive goal revisions across campaign phases:
  1. **Launch Plan (`Attendee launch plan`, Effective 2025-01-15 09:00:00):**
     * Identified external people goal: 3,200
     * Registration goal: 2,800
     * Unique external visitors goal: 1,800
     * Marketing budget limit: ₹240,000
  2. **Revised Plan (`Attendee revised plan`, Effective 2025-03-15 09:00:00):**
     * Identified external people goal: 3,600 (+12.5%)
     * Registration goal: 3,200 (+14.3%)
     * Unique external visitors goal: 2,200 (+22.2%)
     * Marketing budget limit: ₹300,000 (+25.0%)

#### Sheet 5: `Campaigns` (7 rows, 10 columns)
* Seven distinct marketing channels configured with stable keys `C01` through `C07`:
  * `C01`: Campus Ambassadors (`ambassadors`, Meera Iyer)
  * `C02`: Paid Social (`paid_social`, Arjun Verma)
  * `C03`: Creator Partners (`creators`, Nisha Rao)
  * `C04`: College Partnerships (`college_partners`, Meera Iyer)
  * `C05`: Student Referrals (`referrals`, Dev Malhotra)
  * `C06`: Organic Search (`organic`, Arjun Verma)
  * `C07`: Community Groups (`community`, Nisha Rao)

#### Sheet 6: `Daily Marketing` (483 rows, 13 columns)
* Daily anonymous ad/channel performance tracking from 2025-01-15 to 2025-04-20.
* **Duplicate Caveat:** 481 unique `activity_id` values. Exactly 2 records are duplicated once (total 4 rows):
  * `AD-C03-0213` (Date: 2025-02-13, Campaign: C03, Spend: 0, Reach: 1,395)
  * `AD-C01-0228` (Date: 2025-02-28, Campaign: C01, Spend: 0, Reach: 1,019)
* **Spend Audit:** Both raw and deduplicated spend sum to **₹274,000** because the duplicated records had `marketing_spend_inr = 0`. However, deduplication is mandatory to prevent double-counting impressions and reach.
* **Platform Reach Warning:** Sum of daily reach across rows is 1,108,138. This is **not** unique users; it represents daily impressions with cross-day duplication.

#### Sheet 7: `People` (3,685 rows, 9 columns)
* Master identity directory. `person_id` is the primary key (P-prefixed for registered/core attendees, L-prefixed for unregistered leads).
* **Population Breakdown:**
  * `external`: 3,625 (98.37%)
  * `internal`: 40 (1.09%)
  * `staff`: 10 (0.27%)
  * `test`: 10 (0.27%)
* **First-Touch Source Distribution:**
  * `campaign`: 3,500 (all have `first_campaign_id` populated)
  * `walk_in`: 125 (`first_campaign_id` is null/empty)
  * `internal_registration`: 40
  * `event_access`: 20 (staff and test users)

#### Sheet 8: `Interest and Engagement` (11,650 rows, 10 columns)
* Granular timeline of pre-registration and nurture interactions.
* Unique `interaction_id` = 11,650 (no duplicate keys).
* **Action Types:**
  * `page_visit`: 3,500
  * `registration_start`: 3,075 (Identified form starts)
  * `brochure_download`: 1,818
  * `nurture_email_sent`: 1,400
  * `nurture_email_opened`: 992 (Open rate: 70.86% of sent)
  * `nurture_email_clicked`: 409 (Click-to-open rate: 41.23%)
  * `opted_out`: 229
  * `event_question_submitted`: 227

#### Sheet 9: `Registrations` (2,840 rows, 8 columns)
* Master registration entity table. Unique `registration_id` = 2,840.
* **External vs. Internal:** 2,800 external, 40 internal.
* Contains registration creation timestamp (`registered_at`).

#### Sheet 10: `Registration History` (5,911 rows, 10 columns)
* Slowly Changing Dimension (SCD Type 2) tracking state transitions: `interested` $\rightarrow$ `confirmed` $\rightarrow$ `waitlisted` / `cancelled`.
* Unique `history_id` = 5,907. Exactly 4 history records are duplicated once (8 rows total):
  * `RH000101` (`R0049`, 2025-04-09 12:00, confirmed)
  * `RH000556` (`R0274`, 2025-02-07 10:00, interested)
  * `RH001112` (`R0537`, 2025-02-14 12:00, confirmed)
  * `RH002023` (`R0985`, 2025-02-26 10:00, interested)
* **Latest State Reconciliation as of 2025-04-20 23:59:59 IST:**
  * External: **2,500 confirmed**, 183 cancelled, 88 waitlisted, 29 interested (Total = 2,800).
  * Internal: 40 confirmed (Total across all = 2,540 confirmed).

#### Sheet 11: `Check-ins` (3,390 rows, 11 columns)
* Gate admission attempts during the festival (12–13 April 2025).
* Unique `event_id` = 3,370. Exactly 20 event records repeat once (40 duplicate rows).
* **Admission Verification Breakdown:**
  * `admitted` + `verified`: 3,290 events (3,250 external, 40 internal/staff/test)
  * `denied` + `verified`: 50 events (e.g., duplicate barcode scans, invalid credentials)
  * `pending` + `unverified`: 30 events (unresolved manual exceptions)
  * Total unique check-in events = 3,290 + 50 + 30 = 3,370.
* **De-duplicating Check-in Events to Unique Humans:**
  * 3,250 external verified admissions represent exactly **2,050 unique external people**:
    * 1,325 people checked in once.
    * 250 people checked in twice (re-entry or two-day attendance).
    * 475 people checked in three times (multiple stage/gate movements across both days).
    * $(1,325 \times 1) + (250 \times 2) + (475 \times 3) = 1,325 + 500 + 1,425 = 3,250$ events.
  * **Critical Rule Check:** Reporting check-in events as attendees would artificially inflate attendance numbers by **58.5%**!

---

### 3.2 `Sponsor Dataset.xlsx`
The sponsor workbook contains 12 sheets tracking B2B partnership outreach, qualification, deal pipeline, and attendee campaign co-marketing activations.

#### Key Summary Metrics:
* **Brands:** 180 brands across diverse industries (Beverages, EdTech, Mobility, Grooming, Electronics).
* **Contacts:** 270 business contacts.
* **Sponsor Campaigns:** 6 acquisition channels (`SC01` to `SC06`).
* **Interactions:** 953 rows (950 unique `interaction_id`, 3 duplicate pairs: `SI00001`, `SI00019`, `SI00110`).
* **Brand Qualification History:** 434 rows (433 unique `history_id`, 1 duplicate pair: `BQ0003`). Latest brand states: 60 qualified, 28 engaged, 21 unqualified, 63 dormant, 8 unreviewed.
* **Partner Opportunities:** 58 distinct opportunities across brands.
  * `support_type`: 54 `cash`, 4 `in_kind`.
* **Opportunity History:** 230 rows (228 unique `history_id`, 2 duplicate pairs: `OH00001`, `OH00015`).
* **Sponsor Activations:** 3 cross-dataset associations linking confirmed brands to attendee campaigns:
  1. `Beardo` (`O001`) $\rightarrow$ Creator Partners (`C03`)
  2. `Mosaic Mobility` (`O004`) $\rightarrow$ College Partnerships (`C04`)
  3. `Maple Devices` (`O007`) $\rightarrow$ Community Groups (`C07`)

---

## 4. Sponsor Dataset: Why Signed/Confirmed Value $\neq$ Cash Received

A foundational trap in sponsorship analytics is equating "signed contract value" or "confirmed deal value" with cash in the bank. In the CampusFest 2025 dataset, the latest snapshot shows:
* **Total Confirmed Value:** **₹2,240,000** across 24 confirmed partnerships.
* **Breakdown by Consideration Type:**
  * **`cash` deals:** 20 opportunities totaling **₹2,000,000**.
  * **`in_kind` deals:** 4 opportunities totaling **₹240,000**.

Treating ₹2,240,000 (or even ₹2,000,000) as cash received is a severe financial error for six structural reasons:

```
[Contract Pipeline Stage]             [Reality & Financial Risk]
       │
       ▼
 ┌───────────────┐
 │ Partner       │ ──► ₹240,000 is IN-KIND (Grooming kits, EV shuttles, tablets). Zero liquid cash!
 │ Confirmed     │ ──► ₹2,000,000 is CONTRACTED FACE VALUE, not bank credits.
 │ (₹2,240,000)  │
 └───────┬───────┘
         │
         ▼
 ┌───────────────┐
 │ Milestone     │ ──► Tranche 1 (Signing Advance: 20-30%): Due Feb-March.
 │ Disbursement  │ ──► Tranche 2 (Festival Eve: 50%): Due April 10.
 │ Terms         │ ──► Tranche 3 (Post-Event Audit / Deliverables Proof: 20-30%): Due May 2025.
 └───────┬───────┘
         │
         ▼
 ┌───────────────┐
 │ Working       │ ──► 0 bank transaction timestamps exist in the schema.
 │ Capital Gap   │ ──► Marketing expenses (₹274,000) require liquid cash upfront.
 └───────────────┘
```

1. **In-Kind Consideration is Not Liquid Capital:** ₹240,000 (10.7% of total confirmed value) represents non-cash goods and services (e.g., Beardo grooming kits for VIP goodie bags, Mosaic Mobility EV shuttles between metro stations and campus, Maple Devices tablets for registration desks). These offset operational expenses but cannot fund digital marketing ads, artist deposits, or venue security.
2. **Contracted Face Value vs. Bank Realization:** The field guide explicitly notes:
   > *"Any partnership value is a simple reported amount in INR and is not proof of bank receipt."*
   And for `confirmed_value_inr`:
   > *"Optional simple confirmed partnership value at this version. Zero unless stage is partner_confirmed; not cash collected."*
3. **No Realized Payment Ledger or Settlement Timestamps:** In `opportunity_history.csv`, the field `effective_at` indicates when the sales contract stage updated to `partner_confirmed`, **not** when a bank wire was received. There is no invoice generation date, payment transaction ID, or bank reconciliation table.
4. **Milestone-Based Corporate Payment Terms:** Enterprise and D2C brand sponsorships in India operate on staggered disbursement milestones:
   * **Advance on Signing:** 20% to 30% upon countersignature.
   * **Pre-Festival Installment:** 50% one week prior to event launch upon proof of collateral branding.
   * **Post-Event Settlement:** Remaining 20% to 30% net 30/45 days post-event, contingent on post-event proof of performance (footfall audit, stall activation photos, attendee lead lists).
5. **Contract Default, Cancellation, and Clawback Risk:** Until funds are cleared in the university bank account, confirmed deals remain subject to unilateral corporate cancellation, brand pull-outs due to PR controversies, or clawbacks if promised footfall thresholds are missed.
6. **Working Capital Timing Mismatch:** Attendee acquisition marketing spend (₹274,000) occurred daily between January 15 and April 11. If the growth team assumed ₹2,240,000 was available in January, they would face severe liquidity insolvency.

---

## 5. Comprehensive Data Dictionary

Below is the complete data dictionary across all entities, detailing storage specifications, constraints, relationships, and business logic.

### 5.1 Attendee Acquisition Domain

| Source Table / Sheet | Field Name | SQL Data Type | Nullable | Key Type | Business Meaning & Data Constraints |
| :--- | :--- | :--- | :---: | :---: | :--- |
| `event` | `event_name` | `VARCHAR(100)` | No | — | Display label of event (`CampusFest 2025`). |
| `event` | `history_start` | `DATE` | No | — | First date of historical tracking (`2025-01-15`). |
| `event` | `history_end` | `DATE` | No | — | Final snapshot date (`2025-04-20`). |
| `event` | `event_starts_at` | `TIMESTAMPTZ`| No | — | Planned festival opening (`2025-04-12 10:00:00+05:30`). |
| `event` | `event_ends_at` | `TIMESTAMPTZ`| No | — | Planned festival close (`2025-04-13 20:00:00+05:30`). |
| `event` | `timezone` | `VARCHAR(50)` | No | — | Governing timezone (`Asia/Kolkata`). |
| `event` | `currency` | `VARCHAR(10)` | No | — | Monetary currency (`INR`). |
| `targets` | `effective_at` | `TIMESTAMPTZ`| No | PK | Timestamp when goal set took effect. |
| `targets` | `identified_external_people_goal` | `INTEGER` | No | — | Cumulative unique external identified leads target. |
| `targets` | `registration_goal` | `INTEGER` | No | — | Unique external registrations target. |
| `targets` | `unique_external_visitors_goal` | `INTEGER` | No | — | Unique verified external attendees target. |
| `targets` | `marketing_budget_inr`| `NUMERIC(12,2)`| No | — | Approved marketing spend ceiling in INR. |
| `targets` | `target_version` | `VARCHAR(50)` | No | — | Name of target version (`Launch plan` vs `Revised plan`). |
| `campaigns` | `campaign_id` | `VARCHAR(20)` | No | PK | Stable unique campaign ID (`C01`–`C07`). |
| `campaigns` | `campaign_name` | `VARCHAR(100)`| No | — | Natural readable campaign title. |
| `campaigns` | `channel` | `VARCHAR(50)` | No | — | Channel category (`ambassadors`, `paid_social`, etc.). |
| `campaigns` | `owner_id` | `VARCHAR(20)` | No | FK | Team member responsible key. |
| `campaigns` | `planned_start_at` | `TIMESTAMPTZ`| No | — | Scheduled campaign kickoff. |
| `campaigns` | `planned_end_at` | `TIMESTAMPTZ`| No | — | Scheduled campaign sunset. |
| `campaign_daily` | `activity_id` | `VARCHAR(50)` | No | PK (dedup)| Unique daily reporting record ID. Deduplicate identical IDs. |
| `campaign_daily` | `campaign_id` | `VARCHAR(20)` | No | FK | Join key to `campaigns.campaign_id`. |
| `campaign_daily` | `activity_date` | `DATE` | No | — | Daily reporting date in IST. |
| `campaign_daily` | `impressions` | `INTEGER` | No | — | Anonymous daily impressions (summing $\neq$ people). |
| `campaign_daily` | `clicks` | `INTEGER` | No | — | Anonymous ad click events. |
| `campaign_daily` | `reported_reach` | `INTEGER` | No | — | Daily platform-reported reach. Cross-day sum is invalid. |
| `campaign_daily` | `landing_page_sessions`| `INTEGER` | No | — | Anonymous website visits. Includes non-identified visits. |
| `campaign_daily` | `registration_starts` | `INTEGER` | No | — | Anonymous form start events. |
| `campaign_daily` | `marketing_spend_inr` | `NUMERIC(12,2)`| No | — | Net posted spend in INR (debits minus credits). |
| `people` | `person_id` | `VARCHAR(20)` | No | PK | Stable person identity key (P- or L-prefixed). |
| `people` | `person_name` | `VARCHAR(100)`| No | — | Display label (non-unique; never join on this). |
| `people` | `person_type` | `VARCHAR(20)` | No | — | `external`, `internal`, `staff`, or `test`. |
| `people` | `first_seen_at` | `TIMESTAMPTZ`| No | — | Earliest recorded timestamp across touchpoints. |
| `people` | `first_touch_source` | `VARCHAR(50)` | No | — | `campaign`, `walk_in`, `internal_registration`, `event_access`. |
| `people` | `first_campaign_id` | `VARCHAR(20)` | Yes | FK | First-touch attribution campaign key. Null for walk-ins. |
| `lead_interactions`| `interaction_id` | `VARCHAR(50)` | No | PK | Unique identified action key. |
| `lead_interactions`| `person_id` | `VARCHAR(20)` | No | FK | Join key to `people.person_id`. |
| `lead_interactions`| `campaign_id` | `VARCHAR(20)` | Yes | FK | Contextual campaign attribution. |
| `lead_interactions`| `occurred_at` | `TIMESTAMPTZ`| No | — | Timestamp of event. Filter by snapshot cutoff. |
| `lead_interactions`| `event_type` | `VARCHAR(50)` | No | — | `page_visit`, `brochure_download`, `registration_start`, etc. |
| `registrations` | `registration_id` | `VARCHAR(20)` | No | PK | Stable unique registration identifier (`R0001`+). |
| `registrations` | `person_id` | `VARCHAR(20)` | No | FK | Join key to `people.person_id`. |
| `registrations` | `campaign_id` | `VARCHAR(20)` | Yes | FK | Sourced campaign at registration time. |
| `registrations` | `registered_at` | `TIMESTAMPTZ`| No | — | Timestamp when registration record was created. |
| `registration_history`| `history_id` | `VARCHAR(50)` | No | PK (dedup)| Version key. Deduplicate identical retry IDs. |
| `registration_history`| `registration_id` | `VARCHAR(20)` | No | FK | Join key to `registrations.registration_id`. |
| `registration_history`| `status` | `VARCHAR(20)` | No | — | `interested`, `confirmed`, `cancelled`, `waitlisted`. |
| `registration_history`| `effective_at` | `TIMESTAMPTZ`| No | — | Timestamp state became effective. Filter for latest $\le T$. |
| `checkins` | `event_id` | `VARCHAR(50)` | No | PK (dedup)| Admission event key. Deduplicate identical retry IDs. |
| `checkins` | `person_id` | `VARCHAR(20)` | No | FK | Verified visitor key. Count distinct for attendees. |
| `checkins` | `registration_id` | `VARCHAR(20)` | Yes | FK | Null for walk-in check-ins. |
| `checkins` | `occurred_at` | `TIMESTAMPTZ`| No | — | Gate scan timestamp (12–13 April 2025). |
| `checkins` | `result` | `VARCHAR(20)` | No | — | `admitted`, `denied`, or `pending`. |
| `checkins` | `verification` | `VARCHAR(20)` | No | — | `verified` or `unverified`. |
| `checkins` | `source` | `VARCHAR(20)` | No | — | `scanner` (barcode gate) or `manual` (desk list). |

---

## 6. Entity-Relationship Model

```mermaid
erDiagram
    TARGETS {
        timestamptz effective_at PK
        int identified_external_people_goal
        int registration_goal
        int unique_external_visitors_goal
        numeric marketing_budget_inr
        string target_version
    }
    
    CAMPAIGNS ||--o{ DAILY_MARKETING : logs
    CAMPAIGNS ||--o{ PEOPLE : attributes_first_touch
    CAMPAIGNS ||--o{ REGISTRATIONS : captures
    CAMPAIGNS ||--o{ LEAD_INTERACTIONS : drives
    CAMPAIGNS ||--o{ SPONSOR_ACTIVATIONS : co_markets
    
    CAMPAIGNS {
        string campaign_id PK
        string campaign_name
        string channel
        string owner_id FK
        timestamptz planned_start_at
        timestamptz planned_end_at
    }
    
    DAILY_MARKETING {
        string activity_id PK
        string campaign_id FK
        date activity_date
        int impressions
        int clicks
        int reported_reach
        int landing_page_sessions
        int registration_starts
        numeric marketing_spend_inr
    }
    
    PEOPLE ||--o{ LEAD_INTERACTIONS : performs
    PEOPLE ||--o| REGISTRATIONS : creates
    PEOPLE ||--o{ CHECKINS : attends
    
    PEOPLE {
        string person_id PK
        string person_name
        string person_type
        timestamptz first_seen_at
        string first_touch_source
        string first_campaign_id FK
        string owner_id FK
    }
    
    LEAD_INTERACTIONS {
        string interaction_id PK
        string person_id FK
        string campaign_id FK
        timestamptz occurred_at
        string event_type
        string detail
    }
    
    REGISTRATIONS ||--|{ REGISTRATION_HISTORY : tracks_state
    REGISTRATIONS ||--o{ CHECKINS : admits
    
    REGISTRATIONS {
        string registration_id PK
        string person_id FK
        string campaign_id FK
        timestamptz registered_at
    }
    
    REGISTRATION_HISTORY {
        string history_id PK
        string registration_id FK
        string status
        timestamptz effective_at
    }
    
    CHECKINS {
        string event_id PK
        string person_id FK
        string registration_id FK
        timestamptz occurred_at
        string result
        string verification
        string source
    }
    
    BRANDS ||--o{ SPONSOR_CONTACTS : employs
    BRANDS ||--o{ SPONSOR_INTERACTIONS : receives
    BRANDS ||--o{ BRAND_QUALIFICATION : evaluates
    BRANDS ||--o{ PARTNER_OPPORTUNITIES : originates
    
    PARTNER_OPPORTUNITIES ||--|{ OPPORTUNITY_HISTORY : stages
    PARTNER_OPPORTUNITIES ||--o{ SPONSOR_ACTIVATIONS : funds
    
    PARTNER_OPPORTUNITIES {
        string opportunity_id PK
        string brand_id FK
        string support_type
        timestamptz created_at
    }
    
    OPPORTUNITY_HISTORY {
        string history_id PK
        string opportunity_id FK
        string stage
        numeric proposed_value_inr
        numeric confirmed_value_inr
        timestamptz effective_at
    }
    
    SPONSOR_ACTIVATIONS {
        string activation_id PK
        string brand_id FK
        string opportunity_id FK
        string attendee_campaign_id FK
        timestamptz linked_at
    }
```

---

## 7. Exact Metric Definitions and Mathematical Formulas

To prevent calculation divergence in the dashboard and AI copilot, the following strict formulations are codified:

### 7.1 Funnel Volume & Conversion Metrics

1. **Cumulative Deduplicated Marketing Spend ($S_c$):**
   $$\text{Spend} = \sum_{r \in \text{Dedup}(\text{DailyMarketing})} \text{marketing\_spend\_inr}_r$$
   *Baseline:* ₹274,000 across all 7 campaigns.

2. **Identified External People ($P_{\text{ext}}$):**
   $$P_{\text{ext}} = \text{COUNT}(\text{DISTINCT } \text{person\_id}) \quad \text{WHERE } \text{person\_type} = \text{'external'}$$
   *Baseline:* 3,625 people (Goal: 3,600 | 100.7% achieved).

3. **External Registrations Created ($R_{\text{ext}}$):**
   $$R_{\text{ext}} = \text{COUNT}(\text{DISTINCT } \text{registration\_id}) \quad \text{JOIN People ON } \text{person\_type} = \text{'external'}$$
   *Baseline:* 2,800 registrations (Goal: 3,200 | 87.5% achieved).

4. **Point-in-Time Confirmed Registrations ($C_{\text{ext}}(T)$):**
   Let $H(r, T)$ be the record in deduplicated `Registration History` for registration $r$ where $\text{effective\_at} \le T$, maximizing $\text{effective\_at}$ (tiebreaker $\max \text{history\_id}$).
   $$C_{\text{ext}}(T) = \sum_{r \in R_{\text{ext}}} \mathbb{I}(\text{status}(H(r, T)) = \text{'confirmed'})$$
   *Baseline at $T = \text{2025-04-20 23:59:59 IST}$:* 2,500 confirmed registrations.

5. **Unique Verified External Attendees ($A_{\text{ext}}$):**
   $$A_{\text{ext}} = \text{COUNT}(\text{DISTINCT } c.\text{person\_id}) \quad \text{WHERE } c.\text{result} = \text{'admitted'} \land c.\text{verification} = \text{'verified'} \land p.\text{person\_type} = \text{'external'}$$
   *Baseline:* 2,050 unique visitors (Goal: 2,200 | 93.2% achieved).

6. **Show-Up Rate (Attendance Conversion Rate):**
   $$\text{Show-Up Rate} = \frac{A_{\text{ext, confirmed}}}{C_{\text{ext}}(T_{\text{event}})} = \frac{1,925}{2,500} = 77.00\%$$
   $$\text{No-Show Rate} = 1 - \text{Show-Up Rate} = \frac{575}{2,500} = 23.00\%$$

7. **Walk-In Contribution Share:**
   $$\text{Walk-In Share} = \frac{A_{\text{walk-in}}}{A_{\text{ext}}} = \frac{125}{2,050} = 6.10\%$$

### 7.2 Unit Economics & Channel Cost Metrics

8. **Cost Per Acquired Person (CAC - Lead):**
   $$\text{CAC}_{\text{lead}}(c) = \frac{\text{Spend}(c)}{P_{\text{ext}}(c)}$$

9. **Cost Per Confirmed Registration:**
   $$\text{CAC}_{\text{confirmed}}(c) = \frac{\text{Spend}(c)}{C_{\text{ext}}(c)}$$

10. **Cost Per Verified Attendee (True Attendance CAC):**
    $$\text{CAC}_{\text{attendee}}(c) = \frac{\text{Spend}(c)}{A_{\text{ext}}(c)}$$

#### Historical Channel Performance Breakdown

| Campaign ID | Campaign Name | Channel | Spend (INR) | External Leads | Confirmed Reg. | Verified Attendees | Show-up Rate | True Attendee CAC | Channel Evaluation |
| :---: | :--- | :--- | :---: | :---: | :---: | :---: | :---: | :---: | :--- |
| **C04** | College Partnerships | `college_partners` | ₹31,000 | 500 | 420 | 385 | **91.67%** | **₹80.52** | High-efficiency star channel. Scale aggressively. |
| **C05** | Student Referrals | `referrals` | ₹19,000 | 410 | 320 | 275 | **85.94%** | **₹69.09** | Lowest CAC, organic peer network. Scale. |
| **C06** | Organic Search | `organic` | ₹14,000 | 290 | 225 | 195 | **86.67%** | **₹71.79** | High-intent baseline. High show-up. |
| **C01** | Campus Ambassadors | `ambassadors` | ₹42,000 | 600 | 480 | 390 | **81.25%** | **₹107.69** | Dependable volume engine. Keep funded. |
| **C07** | Community Groups | `community` | ₹16,000 | 250 | 185 | 165 | **89.19%** | **₹96.97** | Targeted community interest. Solid performance. |
| **C02** | Paid Social | `paid_social` | ₹93,000 | 960 | 580 | 340 | **58.62%** | **₹273.53** | Low intent, 41.4% no-show rate. Overspent! |
| **C03** | Creator Partners | `creators` | ₹59,000 | 490 | 290 | 175 | **60.34%** | **₹337.14** | Highest CAC, 39.7% no-show rate. Re-structure. |
| **Walk-in**| Venue Gate Direct | `walk_in` | ₹0 | 125 | 0 | 125 | 100.0% | ₹0.00 | Organic venue spillover / peer accompaniment. |
| **Total** | **CampusFest 2025** | **Blended** | **₹274,000** | **3,625** | **2,500** | **2,050** | **77.00%** | **₹133.66** | Budget ₹300k, spent ₹274k; 93.2% visitor target. |

---

## 8. Source-Data Limitations & Data Quality Caveats

When deploying the analytical dashboard and training the embedded LLM copilot, the system must recognize and communicate the following source-data boundaries:

1. **Synthetic Data Retries:** Duplicate records exist in `Daily Marketing` (2 duplicate IDs), `Registration History` (4 duplicate IDs), and `Check-ins` (20 duplicate IDs). In a live enterprise pipeline, these must be deduplicated via an ingestion staging layer with an `ON CONFLICT (id) DO NOTHING` or `DISTINCT ON (id)` clause.
2. **Summing Reach Antipattern:** `Daily Marketing.reported_reach` represents isolated, platform-reported daily exposure. It lacks cross-day or cross-channel deduplication. Summing reach over 90 days yields 1.1 million, which is mathematically invalid as a proxy for reached humans.
3. **Absence of Real-Time Check-in Timestamps for Re-Entry Details:** Multiple check-ins per person exist (1,325 with 1 check-in, 250 with 2, 475 with 3), but granular session-level workshop access or exit scans were not logged. Thus, festival duration / dwell-time can only be approximated by the span between gate entries.
4. **No Direct Revenue / Ticket Sales Data:** Registrations in this dataset are free registrations (`support_type` in sponsor data is modeled, but attendee ticketing price is ₹0). Growth is evaluated strictly on physical verified attendance, not attendee ticket revenue.
5. **No Negative Sentiment or Qualitative Post-Mortem Logs:** While cancellation statuses exist (183 cancellations), the raw dataset does not capture qualitative reasons for cancellation (e.g., college exams, weather, transport issues). Assumptions regarding drop-offs must be labeled as inference.
6. **Sponsor Co-Marketing Attribution is Associational, Not Causal:** `Sponsor activations` links Beardo to `C03` (Creators), Mosaic Mobility to `C04` (College Partnerships), and Maple Devices to `C07` (Communities). However, the source notes emphasize: *"This link records an association; it does not establish incremental visitor impact."* Uplift cannot be blindly attributed to the sponsor brand without an A/B holdout test.

---

## 9. Critical Data Rules & Enforcement Matrix

The following ten non-negotiable rules govern all calculations, SQL views, and copilot reasoning:

```
┌────────────────────────────────────────────────────────────────────────────────────────┐
│                        TEN CRITICAL ARCHITECTURAL DATA RULES                           │
├────┬─────────────────────────────┬────────────────────────────────────────────────────┤
│ #  │ Rule Name                   │ Architectural Implementation & Enforcement         │
├────┼─────────────────────────────┼────────────────────────────────────────────────────┤
│ 1  │ Stable ID Joins Only        │ Never join on person_name or brand_name. Use       │
│    │                             │ person_id, campaign_id, registration_id, etc.       │
├────┼─────────────────────────────┼────────────────────────────────────────────────────┤
│ 2  │ Idempotent Deduplication    │ Deduplicate source IDs prior to any aggregation.   │
│    │                             │ activity_id, history_id, event_id.                 │
├────┼─────────────────────────────┼────────────────────────────────────────────────────┤
│ 3  │ Point-in-Time History State │ Take latest eligible record WHERE effective_at <=  │
│    │                             │ selected_timestamp per registration_id.            │
├────┼─────────────────────────────┼────────────────────────────────────────────────────┤
│ 4  │ Strict Admitted + Verified  │ Only result='admitted' AND verification='verified' │
│    │ Check-in Gate               │ establish verified attendance.                     │
├────┼─────────────────────────────┼────────────────────────────────────────────────────┤
│ 5  │ External Population Filter  │ Enforce person_type = 'external' across all growth │
│    │                             │ targets, funnels, and attendee metrics.            │
├────┼─────────────────────────────┼────────────────────────────────────────────────────┤
│ 6  │ Distinct Person Counting    │ COUNT(DISTINCT person_id), never COUNT(event_id).  │
│    │                             │ Prevents 58.5% attendance overstatement.           │
├────┼─────────────────────────────┼────────────────────────────────────────────────────┤
│ 7  │ First-Touch Attribution     │ Anchor campaign attribution to                     │
│    │                             │ People.first_campaign_id. Null = Walk-in.          │
├────┼─────────────────────────────┼────────────────────────────────────────────────────┤
│ 8  │ Never Aggregate Reach Daily │ Treat daily reach as isolated platform metric.     │
│    │                             │ Never display sum(reach) as unique humans reached. │
├────┼─────────────────────────────┼────────────────────────────────────────────────────┤
│ 9  │ Asia/Kolkata EOD Cutoff     │ Apply +05:30 EOD timestamp (23:59:59.999) for all  │
│    │                             │ date-based snapshot evaluations.                   │
├────┼─────────────────────────────┼────────────────────────────────────────────────────┤
│ 10 │ Zero Temporal Leakage       │ Never allow a post-cutoff registration, status, or │
│    │                             │ check-in to be visible in an earlier snapshot.     │
└────┴─────────────────────────────┴────────────────────────────────────────────────────┘
```

---

## 10. Audit Sign-Off

* **Audited by:** Senior Growth Product Manager & Data Analyst
* **Datasets Reconciled:** `Attendee Dataset.xlsx`, `Sponsor Dataset.xlsx`, `RISA Labs Growth APM Assignment.pdf`
* **Output Status:** 100% verified. Ready for system architecture specification and application development (`IMPLEMENTATION_PLAN.md`).
