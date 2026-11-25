# Growth Strategy & Technical Implementation Plan: CampusFest 2025
**Role:** Senior Growth Product Manager, Data Analyst & Software Architect  
**Track:** Challenge A — Attendee Growth  
**Selected Event:** CampusFest 2025 (Tier-1 City: **Bengaluru**)  
**Document Status:** Architectural Specification & Strategic Roadmap  

---

## 1. Executive Strategy & City Selection

### 1.1 City Selection & Justification: Bengaluru
For CampusFest 2025, **Bengaluru** is selected as the host Tier-1 city.
* **Dense Collegiate Ecosystem:** Over 65 top-tier engineering, management, design, and arts institutions (IISc, IIM-B, RVCE, PES University, BMSCE, Christ University, Mount Carmel, NIFT, Srishti) within a 25 km urban radius, representing an addressable undergraduate and postgraduate student population exceeding 320,000.
* **High Affinity for Cross-Disciplinary Festivals:** Strong student appetite for tech hackathons, startup showcases, music battles, and cultural competitions.
* **Micro-Influencer & Community Density:** Epicenter of India's student developer clubs (Google Developer Student Clubs, ACM chapters) and creator ecosystems, enabling high organic word-of-mouth leverage.
* **Transit Accessibility:** Namma Metro Green and Purple line interconnectivity allows affordable, rapid transit to major festival venues (e.g., Palace Grounds or KTPO Whitefield).

---

## 2. Growth Strategy (The 3-Slide Framework)

### 2.1 Slide 1: How High Can You Aim? (Quantitative Growth Funnel)

#### Addressable Audience Segmentation & Potential Size
1. **Host Campus & Intra-City Engineering & Tech Hubs (Core Tier 1):** 45,000 students across top 15 Bengaluru colleges. Highest conversion propensity, driven by college partnerships and campus ambassadors.
2. **Design, Media, Arts & Commerce Communities (Cultural Tier 2):** 35,000 students across Christ, Mount Carmel, NIFT, St. Joseph's. High viral engagement on Instagram and peer referrals.
3. **Student Developers, Hackers & Startup Enthusiasts (Specialized Tier 3):** 20,000 active club members across GDSC, e-cells, and coding societies.
4. **General Youth & Inter-City Visitors (Tertiary Tier 4):** 50,000 students in peripheral Karnataka colleges (Mysuru, Manipal, Tumakuru).

#### The Quantitative Funnel Model (Historical Actuals vs. 2026 Optimization Targets)

$$\begin{aligned}
\text{Total Addressable Reach} &\longrightarrow \text{Identified Leads} \longrightarrow \text{Registrations Created} \\
&\longrightarrow \text{Confirmed Registrations} \longrightarrow \text{Verified Physical Attendees}
\end{aligned}$$

| Funnel Stage | CampusFest 2025 Historical Actuals | 2026 Base Case Model (Optimized Allocation) | 2026 Ambitious Stretch Target | Model Rationale & Growth Lever |
| :--- | :---: | :---: | :---: | :--- |
| **Approved Marketing Budget** | ₹274,000 (spent) / ₹300,000 | ₹300,000 | ₹350,000 | Reallocate 70% of wasteful paid ads into college partnerships & ambassador incentives. |
| **Total Tracked Digital Impressions** | 1,029,015 | 1,200,000 | 1,500,000 | Shift from broad paid ads to targeted hyper-local creator collabs and campus WhatsApp networks. |
| **Unique Identified External Leads** | 3,625 | 4,500 | 5,500 | Interactive lead magnets: Inter-college band showdown voting and early-bird artist drops. |
| **External Registrations Created** | 2,800 (77.2% of leads) | 3,800 (84.4% of leads) | 4,800 (87.2% of leads) | Streamline 1-click WhatsApp/Google SSO registration; eliminate drop-off from form friction. |
| **Confirmed Registrations** | 2,500 (89.3% of reg) | 3,500 (92.1% of reg) | 4,500 (93.7% of reg) | Instant QR-code ticket delivery, automated WhatsApp confirmation, and calendar push notifications. |
| **Verified Physical Attendees** | **2,050** | **2,800** | **3,500** | Increase show-up rate from 77.0% to 80.0% (Base) and 82.0% (Stretch) + 300 walk-ins. |
| **↳ Campaign-Attributed** | 1,925 | 2,550 | 3,200 | Sourced through high-intent ambassador networks, partner colleges, and referral flywheels. |
| **↳ Organic Walk-ins** | 125 | 250 | 300 | Venue-adjacent activations, metro-shuttle branding, and open-gate evening food/indie zones. |
| **Blended Show-Up Rate** | **77.00%** | **80.00%** | **82.00%** | Active multi-touch SMS/WhatsApp nurture, gamified group check-ins, and free shuttle transit passes. |
| **Blended True CAC (per Attendee)**| **₹133.66** | **₹107.14** | **₹100.00** | 25% reduction in CAC via aggressive budget shifting away from low-intent channels (Paid Social/C02). |

#### Capacity Constraints & Risk Governance
* **Venue Capacity:** Selected venue hall supports 4,000 peak concurrent visitors; daily cumulative capacity is 6,000.
* **Gate Throughput:** 12 barcode scanner lanes operating at 10 scans/minute = 7,200 scans/hour, comfortably handling the peak 10:00 AM – 1:00 PM admission rush.

---

### 2.2 Slide 2: Where Will You Place Your Bets? (Strategy Ranking & Tradeoffs)

Based on our empirical audit of the 2025 dataset, **C04 (College Partnerships)** and **C05 (Student Referrals)** were massive winners with CACs under ₹81 and show-up rates $\ge 86\%$, while **C02 (Paid Social)** and **C03 (Creator Partners)** burned ₹152,000 (55.5% of spend) with an unacceptable ~40% no-show rate and CACs exceeding ₹273–₹337.

#### Strategic Prioritization Framework (RICE Scoring)
* **Reach:** Number of student leads touched within budget.
* **Impact:** Direct contribution to physical, verified attendance.
* **Confidence:** Historical empirical backing from CampusFest 2025 audit.
* **Ease:** Operational feasibility, lead time, and execution friction.
$$\text{RICE Score} = \frac{\text{Reach} \times \text{Impact} \times \text{Confidence}}{\text{Effort (1-5)}}$$

| Rank | Strategic Initiative | Historical Anchor | RICE Score | Expected Incremental Attendees | Budget Allocation | Key Mechanism & Execution |
| :---: | :--- | :---: | :---: | :---: | :---: | :--- |
| **#1** | **Inter-College Ambassador League & Contingent Incentives** | `C01` (Campus Ambassadors) | **420** | **+450** | ₹65,000 | Expand from 20 to 50 college ambassadors. Introduce contingent rewards: college societies get free bus transport and VIP backstage passes if $\ge 50$ students attend. |
| **#2** | **Formal College Club Bilateral Partnerships** | `C04` (College Partnerships) | **384** | **+350** | ₹60,000 | Official MoU with 25 college cultural/tech societies. Co-host zonal prelims on partner campuses, converting competitor contingents into committed attendees. |
| **#3** | **Gamified "Squad Pass" Viral Referral Engine** | `C05` (Student Referrals) | **360** | **+280** | ₹35,000 | "Squad of 4": When 3 friends register via a student's unique link and check in, the entire group unlocks fast-track gate entry and exclusive festival merch. |
| **#4** | **Metro Station Shuttles & Last-Mile Walk-in Hubs** | `Walk-in` & Sponsor `O004` | **280** | **+180** | ₹40,000 | Partner with EV mobility sponsors (Mosaic Mobility) for free 5-minute shuttles connecting nearby metro stations to the campus entrance. Drives high walk-ins. |
| **#5** | **Hyper-Targeted Niche Community & Club Takeovers** | `C07` (Community Groups) | **240** | **+150** | ₹30,000 | Target Bangalore's anime clubs, gaming societies, dance crews, and indie music discords with bespoke micro-competitions. |
| **DEPR**| **Broad Meta/Instagram Paid Social Campaigns** | `C02` (Paid Social) | **KILL** | — | **Cut from ₹93k to ₹20k** | Deprioritize top-of-funnel broad traffic. Retain only ₹20,000 for strict retargeting of unconfirmed registrants 72 hours before the festival. |
| **RE-ST**| **Generic Celebrity Influencers** | `C03` (Creator Partners) | **RE-STRUCT** | — | **Cut from ₹59k to ₹25k** | Stop paying upfront fixed fees to generic influencers. Switch to performance-based college micro-creators with verified student trackable links. |

---

### 2.3 Slide 3: How Will You Know What's Working? (Instrumentation & Adaptive Playbook)

```
┌───────────────────────────────────────────────────────────────────────────────────┐
│                    EARLY WARNING & ADAPTIVE DECISION MATRIX                       │
├────────────────────┬───────────────────────┬───────────────────┬──────────────────┤
│ Critical Variable  │ Leading Indicator     │ Metric Threshold  │ Automated Action │
├────────────────────┼───────────────────────┼───────────────────┼──────────────────┤
│ Registration Pacing│ Weekly Confirmed Reg. │ < 75% of target   │ Trigger referral │
│ (Days T-60 to T-14)│ Net Velocity per day  │ trajectory        │ "Squad Pass" bump│
├────────────────────┼───────────────────────┼───────────────────┼──────────────────┤
│ Lead Commitment /  │ Nurture Email Open &  │ Open Rate < 40%   │ Pivot messaging  │
│ Intent Decay       │ Brochure Download %   │ CTR < 15%         │ to WhatsApp push │
├────────────────────┼───────────────────────┼───────────────────┼──────────────────┤
│ Acquisition Unit   │ Cost per Confirmed    │ Blended CAC       │ Pause C02/C03 ad │
│ Economics          │ Registration (CAC)    │ > ₹150            │ spend immediately│
├────────────────────┼───────────────────────┼───────────────────┼──────────────────┤
│ Pre-Event No-Show  │ T-3 Day WhatsApp      │ Re-confirmation   │ Release waitlist │
│ Probability        │ Seat Re-Confirmation  │ < 70%             │ to backup cohorts│
├────────────────────┼───────────────────────┼───────────────────┼──────────────────┤
│ Gate Congestion &  │ Live Scans / Minute   │ Queue Wait Time   │ Deploy manual desk│
│ Entry Bottlenecks  │ at Entry Checkpoints  │ > 8 minutes       │ overflow scanners│
└────────────────────┴───────────────────────┴───────────────────┴──────────────────┘
```

#### The Scale / Pivot / Kill Playbook
* **Scale Condition:** If College Partnerships (`C04`) achieves $\text{CAC} < \text{₹90}$ and $>85\%$ show-up rate by T-20 days, immediately transfer unallocated contingency funds (+₹25,000) into ambassador bus rental subsidies.
* **Pivot Condition:** If Paid Social (`C02`) registration start-to-completion drops below 40%, cease web traffic ads and redirect budget to WhatsApp conversational registration flows.
* **Kill Condition:** If Creator Partners (`C03`) yields less than 50 confirmed registrations by T-15 days, terminate contract milestones and claw back remaining promoter fees.

---

## 3. Growth Command Center Application Architecture

The growth center is a production-grade web application serving as the command center for the festival organizers.

### 3.1 Technology Stack & Architectural Decisions

```
┌─────────────────────────────────────────────────────────────────────────────────┐
│                        GROWTH CENTER SYSTEM ARCHITECTURE                        │
├─────────────────────────────────────────────────────────────────────────────────┤
│                                                                                 │
│   CLIENT TIER (Next.js 14+ / React / Tailwind CSS / Lucide / Recharts)          │
│   ┌────────────────────┬─────────────────────┬──────────────────────────────┐   │
│   │ Funnel & KPI       │ Campaign Management │ Embedded AI Copilot          │   │
│   │ Analytics Dashboard│ & Task Kanban Board │ (Gemini 2.5 + Grounded Tools)│   │
│   └─────────┬──────────┴──────────┬──────────┴──────────────┬───────────────┘   │
│             │                     │                         │                   │
│   DATA & APPLICATION TIER (Next.js API Routes / Server Actions)                 │
│   ┌─────────────────────────────────────────────────────────────────────────┐   │
│   │ Deterministic Analytical Engine & Snapshot Processor                    │   │
│   │ - Idempotent Deduplication Layer (activity_id, history_id, event_id)    │   │
│   │ - Point-in-Time Temporal State Resolver (Asia/Kolkata EOD Cutoff)       │   │
│   │ - Strict Admitted + Verified Filter (Person-Level Identity Joins)       │   │
│   └───────────────────────────────────┬─────────────────────────────────────┘   │
│                                       │                                         │
│   PERSISTENCE & REPOSITORY TIER       │                                         │
│   ┌───────────────────────────────────┴─────────────────────────────────────┐   │
│   │ Persistent Storage (Supabase PostgreSQL / Embedded Typed In-Memory DB)  │   │
│   │ - Master People & Identifiers     - Marketing Spend & Platform Ledger   │   │
│   │ - SCD Type 2 Registration State   - Admission Scans & Verification Log  │   │
│   │ - Task & Campaign Workflow State  - Audit & Conversation History        │   │
│   └─────────────────────────────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────────────────────────┘
```

#### Stack Specifications
1. **Frontend UI/UX:**
   * **Framework:** Next.js 14 (App Router) with TypeScript.
   * **Styling & Design System:** Tailwind CSS with Radix UI / Shadcn UI primitives. Clean, executive-level dark/light mode dashboard.
   * **Visualizations:** Recharts for interactive funnel sankey/bar charts, daily spend burndown lines, show-up conversion donut charts, and cohort heatmaps.
2. **State Management & Local Persistence:**
   * Zustand with local storage persistence for live task editing, campaign budget updates, and user session state.
3. **Data Processing & Analytical Engine:**
   * Fast, typed in-memory analytical query engine implementing strict SQL-like filters.
   * Enforces all 10 critical data rules natively before passing aggregated vectors to the UI or LLM.
4. **Embedded AI Growth Copilot:**
   * **Model:** Google Gemini 2.5 Flash / Gemini 2.5 Pro via Google AI Studio API.
   * **Function Calling / Tool-Use Architecture:** The LLM does **not** perform mental math on raw rows. It invokes structured analytical tools (e.g., `get_funnel_metrics()`, `get_campaign_performance()`, `run_channel_diagnosis()`, `create_campaign_task()`).
   * **Grounding & Guardrails:** System prompts instruct the model to report sourced facts, distinguish assumptions, provide formulas, and explicitly declare when the dataset cannot answer an out-of-scope question.

---

## 4. Growth Command Center Core Feature Modules

### Module 1: Measure Performance (The Executive Cockpit)
* **Full-Funnel Overview Card:** Platform Impressions $\rightarrow$ Landing Page Sessions $\rightarrow$ Identified External People $\rightarrow$ Registrations $\rightarrow$ Confirmed Registrations $\rightarrow$ Verified Attendees.
* **Targets vs. Actuals Progress Bars:** Real-time variance tracking against the Launch Plan (15 Jan) and Revised Plan (15 Mar).
* **Budget Burndown & Unit Economics:** Daily cumulative spend vs. ₹300,000 budget ceiling, Blended CAC, True Attendee CAC, and CAC by Channel.
* **Interactive Temporal Time-Travel Slider:** Allows the user to select any date between 2025-01-15 and 2025-04-20 to inspect point-in-time metrics without future leakage.

### Module 2: Diagnose Performance (Deep-Dive Analytics)
* **Channel Efficiency Matrix:** Quadrant plot of CAC vs. Show-Up Rate. Automatically categorizes channels into:
  * *Scale Stars:* High Show-up, Low CAC (`C04`, `C05`, `C06`).
  * *Volume Anchors:* Moderate Show-up, Moderate CAC (`C01`, `C07`).
  * *Drain Traps:* High CAC, Low Show-up (`C02`, `C03`).
* **No-Show & Churn Diagnostics:** Drop-off analysis between registration creation, confirmation, and physical attendance (575 no-shows).
* **Gate Check-In Heatmap:** Scanner vs. Manual scans, Day 1 vs. Day 2 attendance distribution (725 multi-day attendees).

### Module 3: Support Decisions (Actionable Growth Intelligence)
* **What-If Scenario Simulator:** Allows team members to drag budget sliders across channels and instantly predict incremental verified attendees based on historical channel elasticity curves.
* **Auto-Generated Growth Alerts:** Heuristic alerts flagging underperforming channels, lead velocity drops, or budget overruns.
* **Scale / Pause / Reallocate Recommender:** One-click recommendation cards with data-backed justification.

### Module 4: Manage Execution (Campaign & Task Workflow)
* **Campaign Management Table:** Edit planned budgets, change owners, adjust flight dates, and update channel objectives.
* **Interactive Task Kanban Board:** Organizes tasks across *Backlog*, *In Progress*, *Review*, and *Done*.
* **Persisted Updates:** Changes to tasks or campaign configurations immediately persist and dynamically refresh dashboard analytical projections.

### Module 5: Embedded AI Growth Copilot
* **Natural Language Data Querying:** Answers complex multi-table queries (e.g., *"Why did C02 have a lower show-up rate than C04?"* or *"What was our confirmed registration count on March 15 before the revised targets took effect?"*).
* **Actionable Execution Bridge:** Can convert conversational insights directly into trackable tasks on the Kanban board with user confirmation.
* **Honest Uncertainty Boundary:** If asked about ticket revenue, student sentiment, or post-event feedback, explicitly responds: *"The CampusFest 2025 dataset does not track ticket sales or qualitative exit surveys. All registrations in this source were free admissions."*

---

## 5. Comprehensive Test Suite Specification

To ensure analytical integrity, the application codebase must include automated unit and integration tests designed to catch the most dangerous data discrepancies.

```
┌─────────────────────────────────────────────────────────────────────────────────────┐
│                          COMPREHENSIVE TEST SUITE MATRIX                            │
├────┬─────────────────────────────┬─────────────────────────────────────────────────┤
│ ID │ Test Case Name              │ Assertion & Failure Condition Caught            │
├────┼─────────────────────────────┼─────────────────────────────────────────────────┤
│ T1 │ Reach Summation Trap        │ Assert sum(reported_reach) is NEVER displayed   │
│    │                             │ as unique humans. Must throw lint/type error.   │
├────┼─────────────────────────────┼─────────────────────────────────────────────────┤
│ T2 │ Daily Marketing Deduplication│ Assert raw row count (483) != clean count (481).│
│    │                             │ Verify duplicate IDs AD-C03-0213 & AD-C01-0228. │
├────┼─────────────────────────────┼─────────────────────────────────────────────────┤
│ T3 │ Registration History Dedup  │ Assert raw row count (5,911) != clean (5,907).  │
│    │                             │ Verify exactly 4 duplicate history IDs dropped. │
├────┼─────────────────────────────┼─────────────────────────────────────────────────┤
│ T4 │ Point-in-Time Temporal Leak │ Query status at 2025-02-15. Assert 0 records    │
│    │                             │ with effective_at > 2025-02-15 are evaluated.   │
├────┼─────────────────────────────┼─────────────────────────────────────────────────┤
│ T5 │ Admitted + Verified Filter  │ Assert 50 denied and 30 pending check-ins are   │
│    │                             │ strictly excluded from verified attendance.     │
├────┼─────────────────────────────┼─────────────────────────────────────────────────┤
│ T6 │ External Person Filter      │ Assert 40 internal, 10 staff, 10 test records   │
│    │                             │ are excluded from external attendee counts.     │
├────┼─────────────────────────────┼─────────────────────────────────────────────────┤
│ T7 │ Check-in Inflation Guard    │ Assert verified attendance is 2,050 unique      │
│    │                             │ person_ids, NOT 3,250 check-in scan events.     │
├────┼─────────────────────────────┼─────────────────────────────────────────────────┤
│ T8 │ First-Touch Attribution     │ Assert 1,925 campaign-attributed and 125 walk-in│
│    │                             │ attendees based on People.first_campaign_id.    │
├────┼─────────────────────────────┼─────────────────────────────────────────────────┤
│ T9 │ Sponsor Cash Fallacy        │ Assert confirmed sponsor cash is ₹2,000,000,    │
│    │                             │ NOT ₹2,240,000 (excluding ₹240,000 in-kind).    │
├────┼─────────────────────────────┼─────────────────────────────────────────────────┤
│ T10│ Marketing Spend Ledger Sum  │ Assert deduplicated spend equals ₹274,000.      │
│    │                             │ Verify budget variance is exactly ₹26,000.      │
└────┴─────────────────────────────┴─────────────────────────────────────────────────┘
```

### 5.1 Concrete Automated Test Code (Jest / Vitest Implementation)

```typescript
// tests/analytical_rules.test.ts
import { 
  deduplicateRecords, 
  getPointInTimeRegistrationStatus, 
  calculateVerifiedAttendance, 
  calculateCampaignCAC 
} from '../lib/analytics';

describe('Analytical Integrity & Data Rules Test Suite', () => {
  
  test('T1: Reported reach must never be summed as globally unique people', () => {
    const rawDailyMarketing = getRawDailyMarketing();
    const summedReach = rawDailyMarketing.reduce((sum, r) => sum + r.reported_reach, 0);
    expect(summedReach).toBe(1108138); // Over 1.1 million!
    
    // In our analytical engine, unique reached people cannot equal summed reach
    const identifiedPeopleCount = getIdentifiedPeopleCount();
    expect(identifiedPeopleCount).toBe(3625);
    expect(summedReach).not.toBe(identifiedPeopleCount);
  });

  test('T2: Deduplicate exact repeated activity_id in Daily Marketing', () => {
    const rawRows = getRawDailyMarketing();
    expect(rawRows.length).toBe(483);
    
    const dedupedRows = deduplicateRecords(rawRows, 'activity_id');
    expect(dedupedRows.length).toBe(481);
    
    const duplicateIds = ['AD-C03-0213', 'AD-C01-0228'];
    duplicateIds.forEach(id => {
      const occurrences = dedupedRows.filter(r => r.activity_id === id);
      expect(occurrences.length).toBe(1);
    });
  });

  test('T3: Deduplicate registration history records', () => {
    const rawHistory = getRawRegistrationHistory();
    expect(rawHistory.length).toBe(5911);
    
    const dedupedHistory = deduplicateRecords(rawHistory, 'history_id');
    expect(dedupedHistory.length).toBe(5907);
  });

  test('T4: Strict point-in-time evaluation without future leakage', () => {
    const cutoffDate = new Date('2025-02-15T23:59:59.999+05:30');
    const statusAtFeb15 = getPointInTimeRegistrationStatus(cutoffDate);
    
    // Any registration created after Feb 15 must NOT exist
    const futureRegistrations = statusAtFeb15.filter(r => new Date(r.registered_at) > cutoffDate);
    expect(futureRegistrations.length).toBe(0);
    
    // Status effective after Feb 15 must NOT be reflected
    const leakedStates = statusAtFeb15.filter(r => new Date(r.effective_at) > cutoffDate);
    expect(leakedStates.length).toBe(0);
  });

  test('T5 & T6 & T7: Verified External Attendance Calculation', () => {
    const rawCheckins = getRawCheckins();
    expect(rawCheckins.length).toBe(3390);
    
    const attendanceResult = calculateVerifiedAttendance({
      requireAdmitted: true,
      requireVerified: true,
      filterExternalOnly: true,
      deduplicateEvents: true
    });
    
    // Must match the exact 2,050 unique human count
    expect(attendanceResult.uniqueAttendees).toBe(2050);
    expect(attendanceResult.totalAdmittedVerifiedEvents).toBe(3250);
    
    // Check-in events must NOT be reported as attendees
    expect(attendanceResult.uniqueAttendees).not.toBe(attendanceResult.totalAdmittedVerifiedEvents);
    
    // Denied (50) and pending (30) must be excluded
    expect(attendanceResult.deniedEventsExcluded).toBe(50);
    expect(attendanceResult.pendingEventsExcluded).toBe(30);
  });

  test('T8: First-touch attribution verification', () => {
    const attribution = getVerifiedAttendeeAttribution();
    expect(attribution.campaignAttributed).toBe(1925);
    expect(attribution.walkIns).toBe(125);
    expect(attribution.campaignAttributed + attribution.walkIns).toBe(2050);
  });

  test('T9: Sponsor signed value is NOT cash received', () => {
    const sponsorOpps = getConfirmedSponsorOpportunities();
    const totalConfirmedValue = sponsorOpps.reduce((sum, o) => sum + o.confirmed_value_inr, 0);
    expect(totalConfirmedValue).toBe(2240000);
    
    const cashValue = sponsorOpps.filter(o => o.support_type === 'cash')
                                 .reduce((sum, o) => sum + o.confirmed_value_inr, 0);
    const inKindValue = sponsorOpps.filter(o => o.support_type === 'in_kind')
                                   .reduce((sum, o) => sum + o.confirmed_value_inr, 0);
    
    expect(cashValue).toBe(2000000);
    expect(inKindValue).toBe(240000);
    expect(cashValue + inKindValue).toBe(2240000);
    
    // In-kind cannot be treated as liquid cash
    expect(cashValue).not.toBe(totalConfirmedValue);
  });

  test('T10: Historical marketing spend reconciliation', () => {
    const totalSpend = calculateTotalSpend();
    expect(totalSpend).toBe(274000);
    const revisedBudget = 300000;
    const variance = revisedBudget - totalSpend;
    expect(variance).toBe(26000); // ₹26,000 under budget
  });
});
```

---

## 6. Implementation Roadmap & Development Milestones

```mermaid
gantt
    title CampusFest 2025 Growth Command Center Roadmap
    dateFormat  YYYY-MM-DD
    section Phase 1: Data Engine
    Data Ingestion & Deduplication Pipeline :done, 2026-11-26, 2d
    SCD Type 2 Point-in-Time Resolver      :done, 2026-11-28, 2d
    Automated Testing Suite (T1 - T10)      :active, 2026-11-30, 2d
    section Phase 2: Analytics UI
    Funnel & KPI Executive Dashboard        :2026-12-02, 3d
    Channel Diagnostics & Unit Economics    :2026-12-05, 2d
    Time-Travel Historical Slider           :2026-12-07, 2d
    section Phase 3: Workflow & Copilot
    Campaign & Task Kanban Management       :2026-12-09, 3d
    Gemini 2.5 AI Copilot with Function Calling :2026-12-12, 3d
    Grounding & Hallucination Guardrails    :2026-12-15, 2d
    section Phase 4: Verification & Deploy
    End-to-End Simulation & Verification   :2026-12-17, 2d
    Production Deployment on Vercel         :2026-12-19, 1d
```

### Deliverable Artifacts Produced
1. `DATA_AUDIT.md`: Complete forensic audit, validation matrix, data dictionary, entity-relationship diagram, sponsor cash analysis, and rule definitions.
2. `IMPLEMENTATION_PLAN.md`: Strategic growth model for Bengaluru, 3-slide framework, system architecture, feature specifications, testing suite, and implementation roadmap.
