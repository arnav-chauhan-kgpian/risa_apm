'use client';

import React, { useState } from 'react';
import { useAppState } from './AppContext';
import { 
  LayoutDashboard, 
  Megaphone, 
  Users, 
  FlaskConical, 
  CheckSquare, 
  Sparkles, 
  Database,
  Calendar,
  Sparkle,
  ArrowRight,
  ShieldCheck,
  TrendingUp,
  RotateCcw
} from 'lucide-react';

const NAV_ITEMS = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'campaigns', label: 'Campaigns', icon: Megaphone },
  { id: 'funnel', label: 'Audience & Funnel', icon: Users },
  { id: 'experiments', label: 'Experiments', icon: FlaskConical },
  { id: 'tasks', label: 'Tasks', icon: CheckSquare },
  { id: 'analyst', label: 'AI Growth Analyst', icon: Sparkles, badge: 'Grounded' },
  { id: 'methodology', label: 'Data & Methodology', icon: Database },
];

export function Sidebar() {
  const { currentContext, setContext, activeTab, setActiveTab, restoreBaseline } = useAppState();
  const [confirmReset, setConfirmReset] = useState(false);
  const [resetting, setResetting] = useState(false);

  return (
    <aside className="w-64 bg-[#0B132B] text-slate-300 flex flex-col border-r border-slate-800/80 min-h-screen select-none shrink-0">
      {/* Brand & App Title */}
      <div className="px-5 py-5 border-b border-slate-800/80 flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <div className="w-9 h-9 rounded-lg bg-blue-600 flex items-center justify-center text-white shadow-md shadow-blue-500/20 font-bold">
            <span className="text-lg tracking-tighter">FP</span>
          </div>
          <div>
            <h1 className="font-bold text-white text-base tracking-tight leading-tight">FestPulse</h1>
            <p className="text-[11px] text-slate-400 font-medium">Growth Command Center</p>
          </div>
        </div>
        <div className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" title="System Operational" />
      </div>

      {/* Context Switcher Banner */}
      <div className="p-3 mx-3 mt-4 rounded-xl bg-[#111C3D] border border-blue-900/40">
        <div className="text-[10px] font-semibold uppercase tracking-wider text-blue-400 mb-1.5 flex items-center justify-between">
          <span>Active Context</span>
          <span className="text-[9px] px-1.5 py-0.5 rounded bg-blue-950 text-blue-300 border border-blue-800/50">
            {currentContext === 'historical_2025' ? 'Actuals' : 'Simulation'}
          </span>
        </div>
        <div className="grid grid-cols-2 gap-1 p-0.5 bg-slate-900/60 rounded-lg border border-slate-800">
          <button
            onClick={() => setContext('historical_2025')}
            className={`text-[11px] py-1.5 px-2 rounded-md font-medium transition-all text-center leading-tight ${
              currentContext === 'historical_2025'
                ? 'bg-blue-600 text-white shadow font-semibold'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
            }`}
          >
            2025 Actuals
          </button>
          <button
            onClick={() => setContext('delhi_ncr_2026')}
            className={`text-[11px] py-1.5 px-2 rounded-md font-medium transition-all text-center leading-tight ${
              currentContext === 'delhi_ncr_2026'
                ? 'bg-blue-600 text-white shadow font-semibold'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
            }`}
          >
            2026 Plan (NCR)
          </button>
        </div>
        <p className="text-[10px] text-slate-400 mt-2 leading-tight">
          {currentContext === 'historical_2025'
            ? 'CampusFest 2025 Historical Benchmark (Snapshot: 20 Apr 2025).'
            : 'Hypothetical Delhi NCR 2026 expansion model & budget.'}
        </p>
      </div>

      {/* Navigation Links */}
      <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
        <div className="px-3 pb-1 text-[10px] font-semibold tracking-wider text-slate-400 uppercase">
          Navigation
        </div>
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                isActive
                  ? 'bg-blue-600/15 text-blue-400 border border-blue-500/30 font-semibold'
                  : 'text-slate-300 hover:bg-slate-800/60 hover:text-white'
              }`}
            >
              <div className="flex items-center space-x-2.5">
                <Icon className={`w-4 h-4 ${isActive ? 'text-blue-400' : 'text-slate-400'}`} />
                <span>{item.label}</span>
              </div>
              {item.badge && (
                <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded bg-blue-500/20 text-blue-300 border border-blue-500/30">
                  {item.badge}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      {/* Footer System Info */}
      <div className="p-3 border-t border-slate-800/80 bg-[#070D1E] text-xs">
        <div className="flex items-center justify-between text-slate-400 text-[11px] mb-1">
          <span className="flex items-center gap-1 font-medium text-slate-300">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
            Rule Engine Active
          </span>
          <span className="text-[10px] text-slate-400">v1.2.0</span>
        </div>
        <p className="text-[10px] text-slate-400 leading-normal mb-2">
          Deduplicated • Zero Leakage • Stable Keys
        </p>
        {!confirmReset ? (
          <button
            onClick={() => setConfirmReset(true)}
            className="w-full flex items-center justify-center gap-1.5 py-1.5 px-2 rounded-md bg-slate-800/70 hover:bg-slate-800 text-slate-300 text-[11px] font-medium transition border border-slate-700/60"
          >
            <RotateCcw className="w-3 h-3" />
            <span>Restore Demo Baseline</span>
          </button>
        ) : (
          <div className="flex gap-1.5">
            <button
              disabled={resetting}
              onClick={async () => {
                setResetting(true);
                await restoreBaseline();
                setResetting(false);
                setConfirmReset(false);
              }}
              className="flex-1 py-1 px-2 rounded bg-amber-600 hover:bg-amber-500 text-white text-[10px] font-semibold"
            >
              {resetting ? 'Restoring...' : 'Confirm Reset'}
            </button>
            <button
              onClick={() => setConfirmReset(false)}
              className="py-1 px-2 rounded bg-slate-800 hover:bg-slate-700 text-slate-300 text-[10px]"
            >
              Cancel
            </button>
          </div>
        )}
      </div>
    </aside>
  );
}
