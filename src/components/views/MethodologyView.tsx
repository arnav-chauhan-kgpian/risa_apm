'use client';

import React from 'react';
import { 
  Database, 
  ShieldCheck, 
  AlertTriangle, 
  FileText, 
  CheckCircle2, 
  Layers, 
  Terminal, 
  Code2,
  Lock,
  DollarSign
} from 'lucide-react';

export function MethodologyView() {
  const DATA_RULES = [
    {
      num: 1,
      rule: 'Stable ID Joins Only',
      desc: 'Never join on person_name or brand_name as display labels repeat. Always join on person_id, campaign_id, registration_id, etc.',
      status: 'Enforced'
    },
    {
      num: 2,
      rule: 'Idempotent Deduplication',
      desc: 'Deduplicate repeated source IDs prior to aggregation (2 duplicated Daily Marketing activity_ids, 4 Registration History history_ids, 20 Check-in event_ids).',
      status: 'Enforced'
    },
    {
      num: 3,
      rule: 'Point-in-Time History State Resolution',
      desc: 'For historical registration status, take the latest eligible record per registration_id at or before the selected end-of-day cutoff.',
      status: 'Enforced'
    },
    {
      num: 4,
      rule: 'Strict Admitted + Verified Gate',
      desc: 'Only check-in records with result == "admitted" AND verification == "verified" establish actual physical attendance (50 denied, 30 pending excluded).',
      status: 'Enforced'
    },
    {
      num: 5,
      rule: 'External Population Filtering',
      desc: 'Always filter person_type == "external" for attendee targets (excludes 40 internal, 10 staff, 10 test records).',
      status: 'Enforced'
    },
    {
      num: 6,
      rule: 'Count Unique Humans, Not Check-in Events',
      desc: 'COUNT(DISTINCT person_id), never COUNT(event_id). 2,050 unique visitors generated 3,250 admission scans. Counting events would overstate attendance by 58.5%.',
      status: 'Enforced'
    },
    {
      num: 7,
      rule: 'First-Touch Attribution Anchor',
      desc: 'Anchor campaign attribution to People.first_campaign_id. Null first_campaign_id corresponds to external walk-ins (125).',
      status: 'Enforced'
    },
    {
      num: 8,
      rule: 'Never Aggregate Daily Reach',
      desc: 'Daily Marketing reported_reach is an anonymous daily platform metric with heavy cross-day user duplication. Summing reach (~1.1M) is an antipattern.',
      status: 'Enforced'
    },
    {
      num: 9,
      rule: 'Asia/Kolkata End-of-Day Cutoff',
      desc: 'Apply the +05:30 EOD timestamp (23:59:59.999) for all date-based snapshot calculations.',
      status: 'Enforced'
    },
    {
      num: 10,
      rule: 'Zero Temporal Outcome Leakage',
      desc: 'Never leak an event, registration status, or outcome occurring after date T into an earlier snapshot at date T.',
      status: 'Enforced'
    }
  ];

  return (
    <div className="space-y-6">
      {/* Title */}
      <div>
        <h2 className="text-lg font-bold text-slate-900 tracking-tight">Data Governance, Rules & Technical Architecture</h2>
        <p className="text-xs text-slate-500 mt-0.5">
          Mathematical definitions, Supabase schema configuration, and source dataset limitations
        </p>
      </div>

      {/* Ten Data Rules Section */}
      <div className="bg-white rounded-xl border border-slate-200/80 p-5 shadow-xs space-y-4">
        <div className="flex items-center justify-between pb-3 border-b border-slate-100">
          <div className="flex items-center space-x-2">
            <ShieldCheck className="w-5 h-5 text-blue-600" />
            <h3 className="text-sm font-bold text-slate-900">Ten Critical Architectural Data Rules</h3>
          </div>
          <span className="text-[11px] font-semibold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-full border border-emerald-200">
            100% Invariant Compliant
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {DATA_RULES.map((r) => (
            <div key={r.num} className="p-3.5 rounded-lg bg-slate-50 border border-slate-100 space-y-1">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-900">
                  {r.num}. {r.rule}
                </span>
                <span className="text-[10px] font-mono font-bold text-emerald-600 bg-emerald-50 px-1.5 py-0.5 rounded">
                  {r.status}
                </span>
              </div>
              <p className="text-[11px] text-slate-600 leading-relaxed">
                {r.desc}
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* Sponsor Cash vs Contract Analysis */}
      <div className="bg-white rounded-xl border border-slate-200/80 p-5 shadow-xs space-y-3">
        <div className="flex items-center space-x-2 pb-2 border-b border-slate-100">
          <DollarSign className="w-5 h-5 text-amber-600" />
          <h3 className="text-sm font-bold text-slate-900">Sponsor Dataset Audit: Contracted Value $\neq$ Realized Cash</h3>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs mb-2">
          <div className="p-3 rounded-lg bg-slate-50 border border-slate-200">
            <span className="text-slate-500 block text-[10px] uppercase font-semibold">Total Confirmed Value</span>
            <strong className="text-sm font-bold text-slate-900">₹2,240,000</strong>
            <span className="text-[10px] text-slate-400 block mt-0.5">24 confirmed opportunities</span>
          </div>
          <div className="p-3 rounded-lg bg-emerald-50 border border-emerald-200">
            <span className="text-emerald-700 block text-[10px] uppercase font-semibold">Contracted Cash Pledges</span>
            <strong className="text-sm font-bold text-emerald-900">₹2,000,000</strong>
            <span className="text-[10px] text-emerald-600 block mt-0.5">20 cash agreements</span>
          </div>
          <div className="p-3 rounded-lg bg-amber-50 border border-amber-200">
            <span className="text-amber-700 block text-[10px] uppercase font-semibold">Non-Cash In-Kind Pledges</span>
            <strong className="text-sm font-bold text-amber-900">₹240,000</strong>
            <span className="text-[10px] text-amber-600 block mt-0.5">4 in-kind agreements (kits, shuttles)</span>
          </div>
        </div>

        <div className="space-y-2 text-xs text-slate-600 leading-relaxed">
          <p>
            <strong>1. In-Kind Considerations Provide Zero Liquidity:</strong> Exactly ₹240,000 across 4 partners (Beardo, Mosaic Mobility, Maple Devices, etc.) represents goods, EV shuttles, and hardware loans. These offset operations but cannot pay ad networks or artists.
          </p>
          <p>
            <strong>2. Absence of Bank Clearing Records:</strong> In <code>opportunity_history.csv</code>, <code>effective_at</code> logs when the sales pipeline advanced to <code>partner_confirmed</code>, not when a bank deposit cleared. No transaction hashes or settlement dates exist.
          </p>
          <p>
            <strong>3. Milestone-Based Disbursement Terms:</strong> Enterprise sponsors pay in tranches (20-30% on signing, 50% on festival eve upon proof of branding, 20-30% net 30/45 post-event after verified footfall audit). Assuming ₹2.24M cash was in the bank by January 15 would lead to working capital insolvency.
          </p>
        </div>
      </div>

      {/* Supabase Architecture & Setup Guide */}
      <div className="bg-slate-950 text-slate-200 rounded-xl p-5 border border-slate-800 space-y-4">
        <div className="flex items-center justify-between pb-3 border-b border-slate-800">
          <div className="flex items-center space-x-2">
            <Database className="w-5 h-5 text-blue-400" />
            <h3 className="text-sm font-bold text-white">Supabase PostgreSQL Configuration & Migration</h3>
          </div>
          <span className="text-[10px] font-mono text-blue-400 bg-blue-950 px-2 py-0.5 rounded border border-blue-900">
            server-side-only
          </span>
        </div>

        <div className="text-xs text-slate-300 space-y-2 leading-relaxed">
          <p>
            FestPulse includes a complete migration script at <code>supabase/migrations/20250101000000_create_festpulse_schema.sql</code> defining tables for:
          </p>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 font-mono text-[11px] text-blue-300">
            <span className="p-1.5 rounded bg-slate-900 border border-slate-800">source_records</span>
            <span className="p-1.5 rounded bg-slate-900 border border-slate-800">campaigns</span>
            <span className="p-1.5 rounded bg-slate-900 border border-slate-800">campaign_plans</span>
            <span className="p-1.5 rounded bg-slate-900 border border-slate-800">experiments</span>
            <span className="p-1.5 rounded bg-slate-900 border border-slate-800">tasks</span>
            <span className="p-1.5 rounded bg-slate-900 border border-slate-800">scenario_settings</span>
            <span className="p-1.5 rounded bg-slate-900 border border-slate-800">decision_log</span>
            <span className="p-1.5 rounded bg-slate-900 border border-slate-800">rls_policies</span>
          </div>
        </div>

        <div className="p-3 rounded-lg bg-slate-900 border border-slate-800 text-xs font-mono text-slate-300 space-y-1">
          <div className="text-slate-500 font-sans text-[11px] font-semibold">Environment Variables (.env.local)</div>
          <div>NEXT_PUBLIC_SUPABASE_URL=https://your-ref.supabase.co</div>
          <div>NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key</div>
          <div>SUPABASE_SERVICE_ROLE_KEY=your-service-role-key</div>
          <div>GEMINI_API_KEY=your-google-ai-studio-key</div>
        </div>

        <p className="text-[11px] text-slate-400">
          <strong>Zero-Latency Local Fallback:</strong> If Supabase credentials are not supplied, FestPulse seamlessly persists mutations to localStorage and in-memory repositories without crashing or disabling functionality.
        </p>
      </div>
    </div>
  );
}
