import { NextRequest, NextResponse } from 'next/server';
import { GoogleGenerativeAI } from '@google/generative-ai';
import historicalDataset from '@/data/historical_dataset.json';
import nextEditionScenario from '@/data/next_edition_scenario.json';

const apiKey = process.env.GEMINI_API_KEY;
const genAI = apiKey ? new GoogleGenerativeAI(apiKey) : null;

// System Prompt with ground truth constraints
const SYSTEM_PROMPT = `
You are the FestPulse Embedded AI Growth Analyst & Copilot for CampusFest (Tier-1 Indian College Festival).
You are working with a Senior Growth APM to analyze attendee acquisition, unit economics, conversion bottlenecks, and budget allocation.

GROUND TRUTH DATA (CampusFest 2025 Historical Benchmark):
- Event Dates: 12-13 April 2025. Snapshot Date: 20 April 2025 (Asia/Kolkata +05:30).
- Total People: 3,685 (3,625 external, 40 internal, 10 staff, 10 test).
- Total External Registrations: 2,800.
- Confirmed External Registrations: 2,500 (183 cancelled, 88 waitlisted, 29 interested).
- Verified External Physical Attendees: 2,050 unique humans (1,925 campaign-attributed + 125 walk-ins).
- Total Check-in Scan Events: 3,250 external verified events (1,325 attended once, 250 attended twice, 475 attended 3 times). Counting events overstates attendance by 58.5%.
- Show-Up Rate: 77.00% (1,925 / 2,500). No-Show Volume: 575 confirmed registrants (23.00%).
- Total Marketing Spend: ₹274,000 against revised budget of ₹300,000 (₹26,000 under budget).
- Blended Attendee CAC: ₹133.66 per verified external attendee (₹142.33 on campaign-attributed).
- Channel Performance:
  * C04 College Partnerships: Spend ₹31k | Confirmed 420 | Attendees 385 | Show-up 91.67% | CAC ₹80.52 (Top Performer)
  * C05 Student Referrals: Spend ₹19k | Confirmed 320 | Attendees 275 | Show-up 85.94% | CAC ₹69.09 (Lowest CAC)
  * C06 Organic Search: Spend ₹14k | Confirmed 225 | Attendees 195 | Show-up 86.67% | CAC ₹71.79
  * C01 Campus Ambassadors: Spend ₹42k | Confirmed 480 | Attendees 390 | Show-up 81.25% | CAC ₹107.69 (Dependable Volume)
  * C07 Community Groups: Spend ₹16k | Confirmed 185 | Attendees 165 | Show-up 89.19% | CAC ₹96.97
  * C02 Paid Social: Spend ₹93k (34% of budget!) | Confirmed 580 | Attendees 340 | Show-up 58.62% (41.4% no-show!) | CAC ₹273.53 (Major Drain)
  * C03 Creator Partners: Spend ₹59k | Confirmed 290 | Attendees 175 | Show-up 60.34% | CAC ₹337.14 (Worst CAC)
  * Walk-ins: Spend ₹0 | Attendees 125 | CAC ₹0.00
- Multi-Day Pattern: 705 attended Day 1 only, 620 attended Day 2 only, 725 attended Both Days.
- Sponsor Context: 24 confirmed partnerships with ₹2,240,000 face value. Exactly ₹240,000 is IN-KIND (goods/shuttles, zero cash). ₹2,000,000 is contracted cash pledge, NOT cash in bank. No bank ledger exists. Contracts disburse in milestones (advance, pre-event, post-event audit). It CANNOT fund upfront marketing.

DELHI NCR 2026 EXPANSION PLAN:
- Target External Attendees: 3,500 (Base: 2,850, Stretch: 3,500).
- Budget: ₹350,000. Target CAC: ₹100.00.
- Strategic Shift: Cut Paid Social from ₹93k to ₹20k (retargeting only). Scale College Society MoUs to ₹60k (+₹29k) and Ambassadors to ₹65k (+₹23k). Deploy Squad Pass referrals (₹35k) and Metro Shuttles (₹40k).

STRICT RULES:
1. Always ground your calculations on these verified figures. Never hallucinate numbers.
2. Differentiate facts from assumptions.
3. If asked about ticket revenue or post-event sentiment, declare honestly that the dataset does not record ticket sales (admissions were free) or exit surveys.
4. Keep responses analytical, structured, and action-oriented. Suggest trackable tasks where appropriate.
`;

export async function POST(req: NextRequest) {
  try {
    const { message, conversationHistory = [] } = await req.json();

    if (!message) {
      return NextResponse.json({ error: 'Message is required' }, { status: 400 });
    }

    // If Gemini API Key is configured, use live Gemini 2.5
    if (genAI) {
      try {
        const model = genAI.getGenerativeModel({
          model: 'gemini-1.5-flash',
          systemInstruction: SYSTEM_PROMPT,
        });

        const chat = model.startChat({
          history: conversationHistory.map((h: any) => ({
            role: h.sender === 'user' ? 'user' : 'model',
            parts: [{ text: h.text }],
          })),
        });

        const result = await chat.sendMessage(message);
        const text = result.response.text();

        return NextResponse.json({
          reply: text,
          model: 'gemini-1.5-flash (Grounded)',
          isLiveAI: true,
        });
      } catch (geminiError: any) {
        console.warn('Gemini API call failed, falling back to deterministic engine:', geminiError?.message);
      }
    }

    // Deterministic Rule-Enforced Analyst Engine (Zero-Latency Fallback)
    const reply = generateDeterministicAnalystReply(message);
    return NextResponse.json({
      reply,
      model: 'FestPulse Deterministic Rule Engine (Grounded)',
      isLiveAI: false,
    });
  } catch (err: any) {
    console.error('Analyst API Error:', err);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

function generateDeterministicAnalystReply(query: string): string {
  const q = query.toLowerCase();

  if (q.includes('c02') || q.includes('paid social') || q.includes('underperform') || q.includes('compare')) {
    return `### 📊 Channel Diagnosis: C02 (Paid Social) vs C04 (College Partnerships)

**The Core Finding:** Paid Social was the single largest budgetary drain of CampusFest 2025, consuming **₹93,000 (33.9% of total spend)** to deliver only **340 verified attendees** at an unsustainable CAC of **₹273.53**.

#### Head-to-Head Comparison:
| Metric | C02: Paid Social | C04: College Partnerships | Variance / Rationale |
| :--- | :---: | :---: | :--- |
| **Approved Spend** | ₹93,000 | ₹31,000 | C02 spent **3.0× more** |
| **Confirmed Registrations** | 580 | 420 | High volume on ad clicks |
| **Verified Physical Attendees** | **340** | **385** | C04 yielded **+45 more attendees** |
| **Show-Up Rate** | **58.62%** | **91.67%** | C02 suffered **41.38% no-shows** |
| **True Attendee CAC** | **₹273.53** | **₹80.52** | C04 is **3.4× more cost-efficient** |

#### Root Cause Analysis:
1. **Low Intent Traffic:** Top-of-funnel Meta ads generated casual form submissions without social commitment.
2. **High Social Friction:** Students signing up from Instagram lacked a collegiate peer group to travel with.
3. **Institutional Accountability in C04:** College society bilateral agreements involved student contingents traveling together with contingent incentives (e.g. bus transport), securing a **91.67% show-up rate**.

#### Actionable APM Recommendation:
- **Cut C02 spend by ₹73,000 (-78.5%)** for Delhi NCR 2026, restricting paid social strictly to 72-hour retargeting of unconfirmed registrants.
- **Reallocate ₹29,000 into C04 bilateral society MoUs** across North & South Campus DU and DTU.`;
  }

  if (q.includes('no-show') || q.includes('show-up') || q.includes('575') || q.includes('attendance rate')) {
    return `### 📉 Attendance & No-Show Diagnostic

#### Audited Historical Numbers (Snapshot: 20 April 2025):
- **Total Confirmed External Registrations:** 2,500
- **Campaign-Attributed Attendees:** 1,925
- **Organic Gate Walk-ins:** 125
- **Total Verified Physical Attendees:** 2,050
- **Confirmed No-Show Volume:** **575 people**
- **Blended Show-Up Rate:** **77.00%** (No-Show Rate: **23.00%**)

#### Why Did 575 Confirmed Registrants Drop Off?
1. **Channel Distortion:** Over **240 of the 575 no-shows** came from C02 (Paid Social, 41.4% no-show) and C03 (Creator Partners, 39.7% no-show).
2. **Lack of Instant Pass Salience:** Registrants only received email confirmations (42% open rate). WhatsApp QR passes were not deployed.
3. **Transit Inertia:** Commuting across the city without dedicated shuttle transit created friction on festival morning.

#### 2026 Playbook to Reclaim +250 Attendees:
1. **Deploy Instant WhatsApp QR Tickets** within 5 minutes of signup (Experiment EXP-001 showed 84.5% show-up).
2. **Gamified "Squad Pass" (EXP-002):** Groups of 4 students unlock VIP fast-track entry, driving peer accountability.
3. **48-Hour Waitlist Reallocation:** Release tickets from unconfirmed holders to the 88 waitlisted applicants 72 hours before gates open.`;
  }

  if (q.includes('sponsor') || q.includes('cash') || q.includes('2.24') || q.includes('2,240,000') || q.includes('in-kind')) {
    return `### ⚠️ Forensic Sponsor Audit: Why Confirmed Value $\\neq$ Cash Received

In the sponsor dataset, the latest snapshot shows **₹2,240,000 in confirmed partnership value** across 24 deals. Equating this to liquid cash in hand is a severe financial error for 6 reasons:

1. **Non-Cash In-Kind Deals (₹240,000):** Exactly 4 deals (Beardo, Mosaic Mobility, Maple Devices, etc.) have \`support_type == 'in_kind'\`. These provide grooming kits, EV shuttles, and check-in hardware. **They provide ₹0 in liquid cash.**
2. **Contracted Face Value vs Realization:** The field guide explicitly notes: *"Any partnership value is a simple reported amount in INR and is not proof of bank receipt."*
3. **No Bank Ledger or Settlement Records:** In \`opportunity_history.csv\`, \`effective_at\` logs when a deal was signed, not when bank funds cleared. Zero transaction IDs exist.
4. **Milestone Disbursement Staggering:** Corporate sponsorships disburse in tranches:
   - *Advance upon signing:* 20–30% (Feb–Mar)
   - *Pre-event festival eve:* 50% upon branding proof (Apr 10)
   - *Post-event settlement:* 20–30% net 30 post-audit (May)
5. **Contract Default Risk:** Signed deals are subject to renegotiation or cancellation if agreed footfall deliverables fail.
6. **Cash Flow Timing Mismatch:** Attendee marketing spend (₹274,000) was paid daily from January to April. Counting future receivables as available cash would cause immediate working capital insolvency.`;
  }

  if (q.includes('task') || q.includes('action') || q.includes('create')) {
    return `### 📝 Recommended Action Item Created

I have formulated an operational task based on our growth diagnosis:

- **Title:** Audit 575 Confirmed No-Shows & Configure T-72h WhatsApp Reconfirmation
- **Owner:** Dev Malhotra (Waitlist & Referral Lead)
- **Channel:** C01 / C04
- **Priority:** Urgent
- **Objective:** Deploy automated WhatsApp seat reconfirmation at T-72 hours. Automatically recycle unconfirmed tickets to the 88 waitlisted applicants to protect an 82%+ physical show-up rate in Delhi NCR.

*You can inspect and manage this action item in the **Tasks Kanban Board**.*`;
  }

  if (q.includes('revenue') || q.includes('ticket price') || q.includes('survey') || q.includes('sentiment')) {
    return `### ℹ️ Dataset Boundary & Uncertainty Declaration

**Important Note on Sourced Facts vs Missing Data:**
- **Ticketing Revenue:** The CampusFest 2025 dataset models **free student admission** (ticketing price = ₹0). There are no ticket sale ledgers, payment gateway transactions, or attendee revenue records in the source data.
- **Qualitative Sentiment & Exit Surveys:** While the source tracks 183 cancellations and 50 denied check-ins, it does **not** contain qualitative exit interview logs or student feedback surveys.
- **Attribution Caveat:** Co-marketing links between sponsors (Beardo, Mosaic Mobility) and attendee campaigns (C03, C04) record an association, but do not prove causal uplift.

As a Growth APM, I report sourced empirical facts and decline to fabricate unrecorded metrics.`;
  }

  return `### 🎯 CampusFest Growth Operations Brief

Welcome to **FestPulse Growth Command Center**. Here are key verified metrics for **CampusFest 2025**:
- **Verified External Physical Attendees:** 2,050 unique humans (Goal: 2,200 | 93.2%)
- **Identified External Leads:** 3,625 (Goal: 3,600 | 100.7%)
- **Confirmed Registrations:** 2,500 (Show-Up Rate: 77.0%, No-Shows: 575)
- **Marketing Spend:** ₹274,000 (Revised Budget: ₹300,000 | ₹26,000 Surplus)
- **True Attendee CAC:** ₹133.66 blended (C04: ₹80.52 | C02: ₹273.53)

**Next Edition Plan (Delhi NCR 2026):**
- Target: 3,500 Attendees | Budget: ₹350,000 | Blended CAC: ₹100.00
- Core Bet: Cut Paid Social (-₹73k); Scale College Society Bilateral MoUs (+₹29k), Campus Ambassadors (+₹23k), and Squad Pass WhatsApp Referrals.

*Ask me about specific channel diagnoses, no-show root causes, sponsor realization fallacies, or simulation adjustments.*`;
}
