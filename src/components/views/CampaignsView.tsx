'use client';

import React, { useState } from 'react';
import { useAppState } from '@/components/AppContext';
import { 
  Megaphone, 
  ArrowUpDown, 
  Flame, 
  AlertTriangle, 
  CheckCircle, 
  TrendingUp, 
  Sliders, 
  Save, 
  RotateCcw,
  Sparkles,
  Info
} from 'lucide-react';

export function CampaignsView() {
  const { currentContext, historicalData, nextEditionData, addDecision } = useAppState();
  const isHistorical = currentContext === 'historical_2025';

  const [sortField, setSortField] = useState<string>('verified_attendees');
  const [sortAsc, setSortAsc] = useState<boolean>(false);
  const [filterStatus, setFilterStatus] = useState<string>('all');

  // Delhi NCR Scenario Interactive Budget Sliders State
  const initialBudgets = {
    ambassadors: 65000,
    mous: 60000,
    referrals: 35000,
    shuttles: 40000,
    communities: 30000,
    seo: 15000,
    creators: 25000,
    paid_social: 20000,
    buffer: 60000
  };

  const [budgets, setBudgets] = useState(initialBudgets);
  const [saveSuccess, setSaveSuccess] = useState(false);

  // Calculate live scenario projection
  const totalAllocated = Object.values(budgets).reduce((a, b) => a + b, 0);
  const projectedAttendees = Math.round(
    (budgets.ambassadors / 144.44) +
    (budgets.mous / 109.09) +
    (budgets.referrals / 87.50) +
    (budgets.shuttles / 114.28) +
    (budgets.communities / 120.00) +
    (budgets.seo / 75.00) +
    (budgets.creators / 138.89) +
    (budgets.paid_social / 166.67) +
    (budgets.buffer / 171.43) +
    200 // organic walk-ins
  );
  const projectedBlendedCAC = totalAllocated > 0 && projectedAttendees > 0 
    ? (totalAllocated / projectedAttendees).toFixed(2) 
    : '0';

  const handleSaveScenario = () => {
    addDecision({
      category: 'budget_reallocation',
      action: `Adjusted Delhi NCR 2026 Budget Allocation: ₹${totalAllocated.toLocaleString()} allocated`,
      rationale: `Interactive simulation projecting ${projectedAttendees.toLocaleString()} verified attendees at ₹${projectedBlendedCAC} blended CAC.`,
      expected_impact: `Target achievement: ${Math.round((projectedAttendees / 3500) * 100)}% of 3,500 stretch target.`,
      actor: 'growth_apm',
      details: budgets
    });
    setSaveSuccess(true);
    setTimeout(() => setSaveSuccess(false), 3000);
  };

  // Sort and filter historical campaigns
  const sortedCampaigns = [...historicalData.campaigns]
    .filter(c => filterStatus === 'all' || c.status === filterStatus)
    .sort((a, b) => {
      const valA = a[sortField] ?? 0;
      const valB = b[sortField] ?? 0;
      return sortAsc ? (valA > valB ? 1 : -1) : (valA < valB ? 1 : -1);
    });

  const toggleSort = (field: string) => {
    if (sortField === field) {
      setSortAsc(!sortAsc);
    } else {
      setSortField(field);
      setSortAsc(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header title */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold text-slate-900 tracking-tight">
            {isHistorical ? 'Historical Campaign Performance Matrix' : 'Delhi NCR Campaign Budget Reallocation'}
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            {isHistorical 
              ? 'Complete attribution breakdown anchored to People.first_campaign_id with true attendee CAC' 
              : 'Interactive growth scenario model: adjust budgets to simulate projected attendee volume'}
          </p>
        </div>

        {isHistorical && (
          <div className="flex items-center space-x-2">
            <span className="text-xs text-slate-500 font-medium">Filter:</span>
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="text-xs font-medium bg-white border border-slate-200 rounded-lg px-2.5 py-1.5 text-slate-700"
            >
              <option value="all">All Channels (8)</option>
              <option value="scale">Scale Recommended</option>
              <option value="deprioritize">Deprioritize / Cut</option>
              <option value="optimize">Optimize</option>
            </select>
          </div>
        )}
      </div>

      {isHistorical ? (
        <>
          {/* Channel Comparison Callout Box */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="p-4 rounded-xl bg-emerald-50/70 border border-emerald-200/80">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-bold text-emerald-900 uppercase tracking-wide flex items-center gap-1.5">
                  <Flame className="w-4 h-4 text-emerald-600" />
                  Efficiency Star: C04 College Partnerships
                </span>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-200/80 text-emerald-800">
                  Scale Immediately
                </span>
              </div>
              <p className="text-xs text-emerald-950 leading-relaxed">
                Generated <strong>385 verified attendees</strong> on an approved spend of only <strong>₹31,000</strong>. Achieved the festival’s lowest commercial CAC (<strong>₹80.52</strong>) and the highest show-up rate (<strong>91.67%</strong>).
              </p>
            </div>

            <div className="p-4 rounded-xl bg-amber-50/70 border border-amber-200/80">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-bold text-amber-900 uppercase tracking-wide flex items-center gap-1.5">
                  <AlertTriangle className="w-4 h-4 text-amber-600" />
                  Budget Drain: C02 Paid Social
                </span>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-200/80 text-amber-800">
                  Cut by 75%
                </span>
              </div>
              <p className="text-xs text-amber-950 leading-relaxed">
                Consumed <strong>₹93,000</strong> (34% of total budget) to deliver only <strong>340 attendees</strong>. Suffered an alarming <strong>41.38% no-show rate</strong> and an unsustainable CAC of <strong>₹273.53</strong>.
              </p>
            </div>
          </div>

          {/* Campaigns Data Table */}
          <div className="bg-white rounded-xl border border-slate-200/80 overflow-hidden shadow-xs">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 border-b border-slate-200/80 text-slate-500 uppercase font-semibold">
                  <tr>
                    <th className="py-3 px-4">Channel & ID</th>
                    <th className="py-3 px-4">Owner</th>
                    <th 
                      onClick={() => toggleSort('marketing_spend_inr')} 
                      className="py-3 px-4 cursor-pointer hover:text-slate-900 select-none"
                    >
                      <div className="flex items-center gap-1">
                        <span>Spend (INR)</span>
                        <ArrowUpDown className="w-3 h-3" />
                      </div>
                    </th>
                    <th 
                      onClick={() => toggleSort('confirmed_registrations')} 
                      className="py-3 px-4 cursor-pointer hover:text-slate-900 select-none"
                    >
                      <div className="flex items-center gap-1">
                        <span>Confirmed Reg</span>
                        <ArrowUpDown className="w-3 h-3" />
                      </div>
                    </th>
                    <th 
                      onClick={() => toggleSort('verified_attendees')} 
                      className="py-3 px-4 cursor-pointer hover:text-slate-900 select-none text-blue-700"
                    >
                      <div className="flex items-center gap-1">
                        <span>Attendees</span>
                        <ArrowUpDown className="w-3 h-3 text-blue-700" />
                      </div>
                    </th>
                    <th 
                      onClick={() => toggleSort('cac_attendee')} 
                      className="py-3 px-4 cursor-pointer hover:text-slate-900 select-none"
                    >
                      <div className="flex items-center gap-1">
                        <span>Attendee CAC</span>
                        <ArrowUpDown className="w-3 h-3" />
                      </div>
                    </th>
                    <th 
                      onClick={() => toggleSort('show_up_rate')} 
                      className="py-3 px-4 cursor-pointer hover:text-slate-900 select-none"
                    >
                      <div className="flex items-center gap-1">
                        <span>Show-Up %</span>
                        <ArrowUpDown className="w-3 h-3" />
                      </div>
                    </th>
                    <th className="py-3 px-4">Status / Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-slate-700 font-medium">
                  {sortedCampaigns.map((c: any) => (
                    <tr key={c.id} className="hover:bg-slate-50/80 transition-colors">
                      <td className="py-3 px-4">
                        <div className="font-semibold text-slate-900">{c.name}</div>
                        <div className="text-[11px] text-slate-400 font-mono">{c.id} • {c.channel}</div>
                      </td>
                      <td className="py-3 px-4 text-slate-600">{c.owner_name}</td>
                      <td className="py-3 px-4 font-semibold text-slate-900">
                        ₹{c.marketing_spend_inr.toLocaleString()}
                      </td>
                      <td className="py-3 px-4">{c.confirmed_registrations.toLocaleString()}</td>
                      <td className="py-3 px-4 font-bold text-blue-700">{c.verified_attendees.toLocaleString()}</td>
                      <td className="py-3 px-4">
                        {c.cac_attendee > 0 ? `₹${c.cac_attendee}` : '₹0.00'}
                      </td>
                      <td className="py-3 px-4">
                        <span className={`inline-block font-semibold px-2 py-0.5 rounded ${
                          c.show_up_rate >= 85 
                            ? 'bg-emerald-50 text-emerald-700' 
                            : c.show_up_rate <= 65 
                            ? 'bg-amber-50 text-amber-700' 
                            : 'bg-slate-100 text-slate-700'
                        }`}>
                          {c.show_up_rate}%
                        </span>
                      </td>
                      <td className="py-3 px-4">
                        <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider ${
                          c.status === 'scale'
                            ? 'bg-emerald-100 text-emerald-800'
                            : c.status === 'deprioritize'
                            ? 'bg-red-100 text-red-800'
                            : c.status === 'organic'
                            ? 'bg-blue-100 text-blue-800'
                            : 'bg-slate-100 text-slate-700'
                        }`}>
                          {c.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="bg-slate-50 px-4 py-3 border-t border-slate-200/80 flex items-center justify-between text-xs text-slate-500">
              <span>Total Marketing Spend: <strong>₹274,000</strong></span>
              <span>Total External Attendees: <strong>2,050</strong> (1,925 Campaign + 125 Walk-in)</span>
              <span>Blended True CAC: <strong>₹133.66</strong></span>
            </div>
          </div>
        </>
      ) : (
        /* Delhi NCR Simulation Mode */
        <div className="space-y-6">
          {/* Scenario Overview Metrics */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="p-4 rounded-xl bg-white border border-slate-200/80">
              <div className="text-xs text-slate-500 font-medium uppercase tracking-wider">Projected Verified Attendees</div>
              <div className="text-2xl font-bold text-slate-900 mt-1">{projectedAttendees.toLocaleString()}</div>
              <div className="text-xs text-emerald-600 font-medium mt-1">
                {projectedAttendees >= 3500 ? '✅ Target Met (Stretch 3,500)' : `${3500 - projectedAttendees} below stretch target`}
              </div>
            </div>

            <div className="p-4 rounded-xl bg-white border border-slate-200/80">
              <div className="text-xs text-slate-500 font-medium uppercase tracking-wider">Total Allocated Budget</div>
              <div className="text-2xl font-bold text-slate-900 mt-1">₹{totalAllocated.toLocaleString()}</div>
              <div className="text-xs text-slate-500 mt-1">
                Cap: ₹350,000 ({350000 - totalAllocated >= 0 ? `₹${(350000 - totalAllocated).toLocaleString()} unallocated` : 'Over budget!'})
              </div>
            </div>

            <div className="p-4 rounded-xl bg-white border border-slate-200/80">
              <div className="text-xs text-slate-500 font-medium uppercase tracking-wider">Projected Blended CAC</div>
              <div className="text-2xl font-bold text-blue-700 mt-1">₹{projectedBlendedCAC}</div>
              <div className="text-xs text-emerald-600 font-medium mt-1">-25% vs 2025 actuals (₹133.66)</div>
            </div>
          </div>

          {/* Interactive Sliders Panel */}
          <div className="bg-white rounded-xl border border-slate-200/80 p-6 shadow-xs space-y-5">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center space-x-2">
                <Sliders className="w-5 h-5 text-blue-600" />
                <h3 className="text-sm font-bold text-slate-900">Dynamic Channel Allocation Simulator</h3>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setBudgets(initialBudgets)}
                  className="px-3 py-1.5 rounded-lg text-xs font-medium text-slate-600 bg-slate-100 hover:bg-slate-200 flex items-center gap-1"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Reset Model</span>
                </button>
                <button
                  onClick={handleSaveScenario}
                  className="px-3 py-1.5 rounded-lg text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 shadow flex items-center gap-1"
                >
                  <Save className="w-3.5 h-3.5" />
                  <span>Save Plan</span>
                </button>
              </div>
            </div>

            {saveSuccess && (
              <div className="p-3 rounded-lg bg-emerald-50 border border-emerald-200 text-xs font-medium text-emerald-800 flex items-center gap-2">
                <CheckCircle className="w-4 h-4 text-emerald-600" />
                Plan saved to Decision Log and local persistent scenario state!
              </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Pillar 1: College Society Bilateral MoUs */}
              <div className="space-y-2 p-3 rounded-lg bg-slate-50 border border-slate-100">
                <div className="flex justify-between items-center text-xs">
                  <span className="font-semibold text-slate-900">College Society Bilateral MoUs (DTU, DU)</span>
                  <span className="font-bold text-blue-700">₹{budgets.mous.toLocaleString()}</span>
                </div>
                <input
                  type="range"
                  min="20000"
                  max="100000"
                  step="5000"
                  value={budgets.mous}
                  onChange={(e) => setBudgets({ ...budgets, mous: Number(e.target.value) })}
                  className="w-full accent-blue-600 h-1.5 bg-slate-200 rounded-lg cursor-pointer"
                />
                <div className="flex justify-between text-[10px] text-slate-400">
                  <span>₹20k (Min)</span>
                  <span className="text-emerald-600 font-semibold">~{Math.round(budgets.mous / 109.09)} attendees</span>
                  <span>₹100k (Max)</span>
                </div>
              </div>

              {/* Pillar 2: Campus Ambassador League */}
              <div className="space-y-2 p-3 rounded-lg bg-slate-50 border border-slate-100">
                <div className="flex justify-between items-center text-xs">
                  <span className="font-semibold text-slate-900">Campus Ambassador League (50 Colleges)</span>
                  <span className="font-bold text-blue-700">₹{budgets.ambassadors.toLocaleString()}</span>
                </div>
                <input
                  type="range"
                  min="30000"
                  max="90000"
                  step="5000"
                  value={budgets.ambassadors}
                  onChange={(e) => setBudgets({ ...budgets, ambassadors: Number(e.target.value) })}
                  className="w-full accent-blue-600 h-1.5 bg-slate-200 rounded-lg cursor-pointer"
                />
                <div className="flex justify-between text-[10px] text-slate-400">
                  <span>₹30k (Min)</span>
                  <span className="text-emerald-600 font-semibold">~{Math.round(budgets.ambassadors / 144.44)} attendees</span>
                  <span>₹90k (Max)</span>
                </div>
              </div>

              {/* Pillar 3: Squad Pass Viral Referrals */}
              <div className="space-y-2 p-3 rounded-lg bg-slate-50 border border-slate-100">
                <div className="flex justify-between items-center text-xs">
                  <span className="font-semibold text-slate-900">Squad Pass WhatsApp Referrals (Squad of 4)</span>
                  <span className="font-bold text-blue-700">₹{budgets.referrals.toLocaleString()}</span>
                </div>
                <input
                  type="range"
                  min="15000"
                  max="60000"
                  step="5000"
                  value={budgets.referrals}
                  onChange={(e) => setBudgets({ ...budgets, referrals: Number(e.target.value) })}
                  className="w-full accent-blue-600 h-1.5 bg-slate-200 rounded-lg cursor-pointer"
                />
                <div className="flex justify-between text-[10px] text-slate-400">
                  <span>₹15k (Min)</span>
                  <span className="text-emerald-600 font-semibold">~{Math.round(budgets.referrals / 87.50)} attendees</span>
                  <span>₹60k (Max)</span>
                </div>
              </div>

              {/* Pillar 4: Metro Shuttles & Last-Mile Transit */}
              <div className="space-y-2 p-3 rounded-lg bg-slate-50 border border-slate-100">
                <div className="flex justify-between items-center text-xs">
                  <span className="font-semibold text-slate-900">Metro Station Shuttles (Pragati Maidan)</span>
                  <span className="font-bold text-blue-700">₹{budgets.shuttles.toLocaleString()}</span>
                </div>
                <input
                  type="range"
                  min="20000"
                  max="60000"
                  step="5000"
                  value={budgets.shuttles}
                  onChange={(e) => setBudgets({ ...budgets, shuttles: Number(e.target.value) })}
                  className="w-full accent-blue-600 h-1.5 bg-slate-200 rounded-lg cursor-pointer"
                />
                <div className="flex justify-between text-[10px] text-slate-400">
                  <span>₹20k (Min)</span>
                  <span className="text-emerald-600 font-semibold">~{Math.round(budgets.shuttles / 114.28)} attendees</span>
                  <span>₹60k (Max)</span>
                </div>
              </div>

              {/* Pillar 5: Paid Social Retargeting Only */}
              <div className="space-y-2 p-3 rounded-lg bg-slate-50 border border-slate-100">
                <div className="flex justify-between items-center text-xs">
                  <span className="font-semibold text-slate-900">Paid Social (Strict 72h Retargeting)</span>
                  <span className="font-bold text-blue-700">₹{budgets.paid_social.toLocaleString()}</span>
                </div>
                <input
                  type="range"
                  min="10000"
                  max="50000"
                  step="5000"
                  value={budgets.paid_social}
                  onChange={(e) => setBudgets({ ...budgets, paid_social: Number(e.target.value) })}
                  className="w-full accent-blue-600 h-1.5 bg-slate-200 rounded-lg cursor-pointer"
                />
                <div className="flex justify-between text-[10px] text-slate-400">
                  <span>₹10k (Min)</span>
                  <span className="text-amber-600 font-semibold">~{Math.round(budgets.paid_social / 166.67)} attendees</span>
                  <span>₹50k (Max)</span>
                </div>
              </div>

              {/* Pillar 6: Performance-Linked Micro-Creators */}
              <div className="space-y-2 p-3 rounded-lg bg-slate-50 border border-slate-100">
                <div className="flex justify-between items-center text-xs">
                  <span className="font-semibold text-slate-900">Micro-Creators (₹50/Check-in Payout)</span>
                  <span className="font-bold text-blue-700">₹{budgets.creators.toLocaleString()}</span>
                </div>
                <input
                  type="range"
                  min="10000"
                  max="50000"
                  step="5000"
                  value={budgets.creators}
                  onChange={(e) => setBudgets({ ...budgets, creators: Number(e.target.value) })}
                  className="w-full accent-blue-600 h-1.5 bg-slate-200 rounded-lg cursor-pointer"
                />
                <div className="flex justify-between text-[10px] text-slate-400">
                  <span>₹10k (Min)</span>
                  <span className="text-emerald-600 font-semibold">~{Math.round(budgets.creators / 138.89)} attendees</span>
                  <span>₹50k (Max)</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
