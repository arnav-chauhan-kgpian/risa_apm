'use client';

import React from 'react';
import { useAppState } from './AppContext';
import { 
  Calendar, 
  MapPin, 
  Sparkles, 
  Plus, 
  Info, 
  CheckCircle2, 
  Clock,
  Layers
} from 'lucide-react';

export function Header() {
  const { currentContext, snapshotDate, setSnapshotDate, setActiveTab } = useAppState();

  return (
    <header className="h-16 bg-white border-b border-slate-200/80 px-6 flex items-center justify-between sticky top-0 z-30 select-none">
      {/* Context Information & Title */}
      <div className="flex items-center space-x-4">
        {currentContext === 'historical_2025' ? (
          <div className="flex items-center space-x-3">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-blue-50 text-blue-700 border border-blue-200/60">
              <span className="w-1.5 h-1.5 rounded-full bg-blue-600" />
              Historical Benchmark
            </span>
            <div className="h-4 w-px bg-slate-200" />
            <div className="flex items-center text-xs text-slate-600 font-medium">
              <Calendar className="w-3.5 h-3.5 mr-1.5 text-slate-400" />
              <span>Snapshot:</span>
              <span className="ml-1 font-semibold text-slate-900 bg-slate-100 px-2 py-0.5 rounded border border-slate-200">
                20 April 2025 (23:59:59 IST)
              </span>
            </div>
          </div>
        ) : (
          <div className="flex items-center space-x-3">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200/60">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-600 animate-ping" />
              Next Edition Planning
            </span>
            <div className="h-4 w-px bg-slate-200" />
            <div className="flex items-center text-xs text-slate-600 font-medium">
              <MapPin className="w-3.5 h-3.5 mr-1.5 text-red-500" />
              <span className="font-semibold text-slate-900">Delhi NCR 2026</span>
              <span className="mx-2 text-slate-300">•</span>
              <span>Target: <strong className="text-slate-900">3,500 Attendees</strong></span>
              <span className="mx-2 text-slate-300">•</span>
              <span>Budget: <strong className="text-slate-900">₹350,000</strong></span>
            </div>
          </div>
        )}
      </div>

      {/* Action Buttons */}
      <div className="flex items-center space-x-3">
        <button
          onClick={() => setActiveTab('analyst')}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg bg-slate-100 text-slate-700 hover:bg-slate-200/70 transition border border-slate-200"
        >
          <Sparkles className="w-3.5 h-3.5 text-blue-600" />
          <span>Ask AI Analyst</span>
        </button>

        <button
          onClick={() => setActiveTab('tasks')}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg bg-blue-600 text-white hover:bg-blue-700 shadow-sm transition"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>Action Item</span>
        </button>
      </div>
    </header>
  );
}
