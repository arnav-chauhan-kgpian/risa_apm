'use client';

import React from 'react';
import { useAppState } from '@/components/AppContext';
import { MetricCard } from '@/components/MetricCard';
import { 
  Users, 
  CheckCircle2, 
  DollarSign, 
  TrendingUp, 
  AlertCircle, 
  ArrowUpRight, 
  ArrowDownRight,
  Sparkles,
  Calendar,
  Layers,
  MapPin,
  Flame,
  Info
} from 'lucide-react';
import { 
  ResponsiveContainer, 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  Tooltip, 
  CartesianGrid, 
  LineChart, 
  Line,
  Legend 
} from 'recharts';

export function OverviewView() {
  const { currentContext, historicalData, nextEditionData, setActiveTab } = useAppState();

  const isHistorical = currentContext === 'historical_2025';
  const hist = historicalData.actuals_summary;
  const next = nextEditionData.scenario;

  const campaignBarData = isHistorical
    ? historicalData.campaigns
        .filter((c: any) => c.id !== 'WALK_IN')
        .map((c: any) => ({
          name: c.name.split(' ')[0],
          attendees: c.verified_attendees,
          spend_thousands: Math.round(c.marketing_spend_inr / 1000),
          cac: c.cac_attendee,
          show_up: c.show_up_rate
        }))
    : nextEditionData.strategic_pillars
        .filter((p: any) => p.budget_inr > 0)
        .map((p: any) => ({
          name: p.name.split(' ')[0],
          attendees: p.projected_attendees,
          spend_thousands: Math.round(p.budget_inr / 1000),
          cac: Math.round(p.projected_cac)
        }));

  return (
    <div className="space-y-6">
      {/* Context Top Banner */}
      <div className={`p-4 rounded-xl border flex flex-col md:flex-row md:items-center justify-between gap-3 ${
        isHistorical 
          ? 'bg-blue-50/60 border-blue-200/80 text-blue-950' 
          : 'bg-emerald-50/60 border-emerald-200/80 text-emerald-950'
      }`}>
        <div className="flex items-center space-x-3">
          <div className={`p-2 rounded-lg font-bold text-white ${isHistorical ? 'bg-blue-600' : 'bg-emerald-600'}`}>
            {isHistorical ? <Layers className="w-5 h-5" /> : <MapPin className="w-5 h-5" />}
          </div>
          <div>
            <h2 className="text-sm font-bold tracking-tight">
              {isHistorical ? 'Historical Benchmark: CampusFest 2025' : 'Next Edition Simulation: CampusFest Delhi NCR 2026'}
            </h2>
            <p className="text-xs text-slate-600 mt-0.5">
              {isHistorical 
                ? 'Audited actuals covering 15 Jan – 20 Apr 2025. Snapshot evaluated at EOD Asia/Kolkata (+05:30).'
                : 'Strategic growth model optimized for Delhi NCR university clusters across Pragati Maidan venue.'}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 self-start md:self-auto">
          <span className={`text-[11px] font-semibold px-2.5 py-1 rounded-full border ${
            isHistorical 
              ? 'bg-white text-blue-700 border-blue-200' 
              : 'bg-white text-emerald-700 border-emerald-200'
          }`}>
            {isHistorical ? 'Rule-Enforced Benchmark' : 'Reallocated Strategy'}
          </span>
        </div>
      </div>

      {/* KPI Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {isHistorical ? (
          <>
            <MetricCard
              title="Verified External Attendees"
              value={hist.verified_external_attendees.toLocaleString()}
              subtitle="2,050 unique humans (1,925 campaign + 125 walk-in)"
              badge={{ text: '93.2% of Target', variant: 'positive' }}
              icon={Users}
              progress={{ current: hist.verified_external_attendees, target: 2200, label: 'Revised Target (2,200)' }}
            />
            <MetricCard
              title="Confirmed Registrations"
              value={hist.external_confirmed_registrations.toLocaleString()}
              subtitle={`Show-up Rate: ${hist.blended_show_up_rate}% (575 no-shows)`}
              badge={{ text: '77.0% Show-up', variant: 'warning' }}
              icon={CheckCircle2}
              progress={{ current: hist.external_confirmed_registrations, target: 3200, label: 'Revised Goal (3,200)' }}
            />
            <MetricCard
              title="Marketing Spend"
              value={`₹${hist.total_spend_inr.toLocaleString()}`}
              subtitle="₹26,000 under revised ₹300,000 budget"
              badge={{ text: 'Budget Surplus', variant: 'positive' }}
              icon={DollarSign}
              progress={{ current: hist.total_spend_inr, target: hist.revised_budget_inr, label: 'Budget Utilization' }}
            />
            <MetricCard
              title="True Attendee CAC"
              value={`₹${hist.blended_attendee_cac}`}
              subtitle="Cost per physical verified attendee"
              badge={{ text: '₹142.33 on Campaign', variant: 'accent' }}
              icon={TrendingUp}
            />
          </>
        ) : (
          <>
            <MetricCard
              title="Target External Attendees"
              value={next.target_external_attendees.toLocaleString()}
              subtitle="Base case: 2,850 | Stretch target: 3,500"
              badge={{ text: '+70.7% over 2025', variant: 'accent' }}
              icon={Users}
              progress={{ current: next.base_case_attendees, target: next.stretch_target_attendees, label: 'Stretch Progress' }}
            />
            <MetricCard
              title="Required Confirmed Reg"
              value="4,250"
              subtitle="Assumes 82.4% target show-up rate with WhatsApp QR"
              badge={{ text: '+5.4% Show-up bump', variant: 'positive' }}
              icon={CheckCircle2}
            />
            <MetricCard
              title="Target Marketing Budget"
              value={`₹${next.total_budget_inr.toLocaleString()}`}
              subtitle="Reallocated: C04 (+₹29k), C01 (+₹23k), C02 (-₹73k)"
              badge={{ text: 'Reallocated Model', variant: 'neutral' }}
              icon={DollarSign}
            />
            <MetricCard
              title="Projected Blended CAC"
              value={`₹${next.target_blended_cac}`}
              subtitle="₹33.66 reduction per attendee via high-intent MoUs"
              badge={{ text: '-25.2% CAC vs 2025', variant: 'positive' }}
              icon={TrendingUp}
            />
          </>
        )}
      </div>

      {/* Main Visuals Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Chart: Channel Attendees & Spend Comparison */}
        <div className="lg:col-span-2 bg-white rounded-xl border border-slate-200/80 p-5 shadow-xs">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-sm font-bold text-slate-900 tracking-tight">
                {isHistorical ? 'Channel Efficiency: Verified Attendees vs Marketing Spend' : 'Delhi NCR Plan: Projected Attendees & Budget Allocation'}
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                {isHistorical 
                  ? 'Contrasting volume generated against spend across C01 to C07' 
                  : 'Rebalanced budget across collegiate ambassador leagues, society MoUs & shuttles'}
              </p>
            </div>
            <button
              onClick={() => setActiveTab('campaigns')}
              className="text-xs font-semibold text-blue-600 hover:text-blue-700 flex items-center gap-1"
            >
              <span>View Table</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={campaignBarData} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
                <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#64748B' }} />
                <YAxis tick={{ fontSize: 11, fill: '#64748B' }} />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#0B132B', borderColor: '#1E293B', borderRadius: '8px', color: '#fff', fontSize: '12px' }}
                  formatter={(val: any, name: any) => [name === 'spend_thousands' ? `₹${val}k` : val, name === 'spend_thousands' ? 'Spend (INR)' : 'Attendees']}
                />
                <Legend wrapperStyle={{ fontSize: '12px', paddingTop: '10px' }} />
                <Bar dataKey="attendees" name="Verified Attendees" fill="#1D4ED8" radius={[4, 4, 0, 0]} />
                <Bar dataKey="spend_thousands" name="Spend (₹ Thousands)" fill="#94A3B8" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>

          {isHistorical && (
            <div className="mt-3 pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
              <span className="flex items-center gap-1.5 text-emerald-700 font-medium">
                <Flame className="w-3.5 h-3.5" />
                Top Channel: C04 College Partnerships (385 attendees, ₹80.52 CAC, 91.7% show-up)
              </span>
              <span className="text-amber-700 font-medium">
                High-CAC Drain: C02 Paid Social (₹273.53 CAC, 41.4% no-show)
              </span>
            </div>
          )}
        </div>

        {/* Growth Diagnosis & Recommendations Card */}
        <div className="bg-white rounded-xl border border-slate-200/80 p-5 shadow-xs flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-sm font-bold text-slate-900 tracking-tight flex items-center gap-1.5">
                <Sparkles className="w-4 h-4 text-blue-600" />
                <span>APM Strategic Verdict</span>
              </h3>
              <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">Diagnosis</span>
            </div>

            <div className="space-y-3 text-xs leading-relaxed">
              <div className="p-3 rounded-lg bg-emerald-50 border border-emerald-100 text-emerald-950">
                <strong className="block text-emerald-800 font-semibold mb-0.5">1. Scale College MoUs (C04) & Ambassadors (C01)</strong>
                College Partnerships delivered 385 attendees on only ₹31k spend (₹80.52 CAC). 91.67% of confirmed registrants actually showed up.
              </div>

              <div className="p-3 rounded-lg bg-amber-50 border border-amber-100 text-amber-950">
                <strong className="block text-amber-800 font-semibold mb-0.5">2. Deprioritize Broad Paid Social (C02)</strong>
                Meta ads burned ₹93,000 (34% of entire budget) with a 41.38% no-show rate. Shift paid budget to strictly 72-hour retargeting.
              </div>

              <div className="p-3 rounded-lg bg-blue-50 border border-blue-100 text-blue-950">
                <strong className="block text-blue-800 font-semibold mb-0.5">3. Solve the 575 No-Show Gap</strong>
                2,500 people confirmed, but 575 failed to show up. Implementing instant WhatsApp QR passes & Squad Passes unlocks +250 attendees.
              </div>
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between">
            <button
              onClick={() => setActiveTab('experiments')}
              className="text-xs font-semibold text-blue-600 hover:text-blue-700 flex items-center gap-1"
            >
              <span>Explore 5 Experiments</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={() => setActiveTab('analyst')}
              className="text-xs font-semibold px-2.5 py-1 rounded bg-blue-600 text-white hover:bg-blue-700"
            >
              Query Copilot
            </button>
          </div>
        </div>
      </div>

      {/* Second Row: Spend Burndown & Funnel Snapshot */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Cumulative Marketing Spend vs Budget */}
        <div className="bg-white rounded-xl border border-slate-200/80 p-5 shadow-xs">
          <div className="flex items-center justify-between mb-3">
            <div>
              <h3 className="text-sm font-bold text-slate-900 tracking-tight">Cumulative Marketing Spend Burndown</h3>
              <p className="text-xs text-slate-500">Historical spend tracked daily from 15 Jan to 20 Apr 2025</p>
            </div>
            <div className="text-right">
              <div className="text-xs font-bold text-slate-900">₹274,000</div>
              <div className="text-[10px] text-emerald-600 font-medium">₹26k Below Budget</div>
            </div>
          </div>

          <div className="h-60 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={historicalData.daily_curve} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
                <XAxis dataKey="date" tick={{ fontSize: 10, fill: '#64748B' }} minTickGap={30} />
                <YAxis tick={{ fontSize: 10, fill: '#64748B' }} tickFormatter={(val) => `₹${val/1000}k`} />
                <Tooltip
                  contentStyle={{ backgroundColor: '#0B132B', borderColor: '#1E293B', borderRadius: '8px', color: '#fff', fontSize: '12px' }}
                  formatter={(val: any) => [`₹${val.toLocaleString()}`, 'Cumulative Spend']}
                />
                <Line type="monotone" dataKey="cumulative_spend" stroke="#1D4ED8" strokeWidth={2.5} dot={false} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Funnel Stage Summary */}
        <div className="bg-white rounded-xl border border-slate-200/80 p-5 shadow-xs flex flex-col justify-between">
          <div className="flex items-center justify-between mb-3">
            <div>
              <h3 className="text-sm font-bold text-slate-900 tracking-tight">Funnel Progression</h3>
              <p className="text-xs text-slate-500">Conversions across identified leads, registrations, and gate check-ins</p>
            </div>
            <button
              onClick={() => setActiveTab('funnel')}
              className="text-xs font-semibold text-blue-600 hover:text-blue-700"
            >
              Full Funnel
            </button>
          </div>

          <div className="space-y-2.5">
            {historicalData.funnel.slice(2).map((stage: any, i: number) => {
              const maxVol = historicalData.funnel[2].volume;
              const pct = Math.round((stage.volume / maxVol) * 100);
              return (
                <div key={stage.stage} className="space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-medium text-slate-700">{stage.stage}</span>
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-slate-900">{stage.volume.toLocaleString()}</span>
                      {stage.conversion_from_prev && (
                        <span className="text-[10px] text-slate-400 font-semibold">
                          ({stage.conversion_from_prev}%)
                        </span>
                      )}
                    </div>
                  </div>
                  <div className="w-full bg-slate-100 rounded-full h-2 overflow-hidden">
                    <div
                      className={`h-2 rounded-full transition-all ${
                        i === 3 ? 'bg-emerald-500' : 'bg-blue-600'
                      }`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>

          <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-500">
            <span>External People: 3,625</span>
            <span>Registrations: 2,800</span>
            <span className="font-bold text-slate-900">Verified Visitors: 2,050</span>
          </div>
        </div>
      </div>
    </div>
  );
}
