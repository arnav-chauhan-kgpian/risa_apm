'use client';

import React, { useState } from 'react';
import { useAppState } from '@/components/AppContext';
import { 
  FlaskConical, 
  Plus, 
  CheckCircle2, 
  AlertOctagon, 
  RotateCcw, 
  Scale, 
  TrendingUp,
  Sparkles,
  Calendar,
  X
} from 'lucide-react';
import { Experiment } from '@/lib/types';

export function ExperimentsView() {
  const { experiments, saveExperiment } = useAppState();
  const [showModal, setShowModal] = useState(false);

  // New Experiment Form State
  const [form, setForm] = useState({
    name: '',
    hypothesis: '',
    channel_id: 'C01',
    metric_targeted: 'Show-up Rate (%)',
    baseline_value: 77.0,
    target_value: 85.0,
    sample_size: 500,
    start_date: new Date().toISOString().split('T')[0],
    end_date: new Date(Date.now() + 30*24*60*60*1000).toISOString().split('T')[0],
    notes: ''
  });

  const handleCreateExperiment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name || !form.hypothesis) return;

    const newExp: Experiment = {
      id: `exp-${Date.now().toString(36)}`,
      name: form.name,
      hypothesis: form.hypothesis,
      channel_id: form.channel_id,
      status: 'running',
      start_date: form.start_date,
      end_date: form.end_date,
      metric_targeted: form.metric_targeted,
      baseline_value: Number(form.baseline_value),
      target_value: Number(form.target_value),
      actual_value: undefined,
      sample_size: Number(form.sample_size),
      decision: 'pending',
      notes: form.notes || 'Newly launched experiment tracked via FestPulse engine.'
    };

    saveExperiment(newExp);
    setShowModal(false);
    setForm({
      name: '',
      hypothesis: '',
      channel_id: 'C01',
      metric_targeted: 'Show-up Rate (%)',
      baseline_value: 77.0,
      target_value: 85.0,
      sample_size: 500,
      start_date: new Date().toISOString().split('T')[0],
      end_date: new Date(Date.now() + 30*24*60*60*1000).toISOString().split('T')[0],
      notes: ''
    });
  };

  return (
    <div className="space-y-6">
      {/* View Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold text-slate-900 tracking-tight">Growth Experiments & Testing Tracker</h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Scientific hypotheses, leading indicators, and measurable scale/pivot/stop thresholds
          </p>
        </div>

        <button
          onClick={() => setShowModal(true)}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-lg bg-blue-600 text-white hover:bg-blue-700 shadow-sm transition"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>New Experiment</span>
        </button>
      </div>

      {/* Early Warning Signal Card */}
      <div className="p-4 rounded-xl bg-slate-900 text-white border border-slate-800 shadow-xs">
        <div className="flex items-center justify-between mb-2">
          <span className="text-xs font-bold uppercase tracking-wider text-blue-400 flex items-center gap-1.5">
            <Scale className="w-4 h-4" />
            Decision Gate Criteria (Adaptive Playbook)
          </span>
          <span className="text-[10px] bg-slate-800 text-slate-300 px-2 py-0.5 rounded">Pre-Festival T-14 Checkpoint</span>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs mt-3 pt-2 border-t border-slate-800">
          <div>
            <span className="text-emerald-400 font-bold block mb-1">🟢 Scale Threshold</span>
            <p className="text-slate-300 leading-normal">
              Channel CAC &lt; ₹120 and Verified Show-Up Rate &gt; 85% by T-15 days. Unlock +₹25k contingency scaling.
            </p>
          </div>
          <div>
            <span className="text-amber-400 font-bold block mb-1">🟡 Pivot Threshold</span>
            <p className="text-slate-300 leading-normal">
              Form completion rate drops &lt; 60% or ad CAC &gt; ₹180. Pivot to 1-click conversational WhatsApp forms.
            </p>
          </div>
          <div>
            <span className="text-red-400 font-bold block mb-1">🔴 Kill Threshold</span>
            <p className="text-slate-300 leading-normal">
              Partner channel yields &lt; 50 confirmed signups with CAC &gt; ₹250. Cut spend and claw back promoter milestones.
            </p>
          </div>
        </div>
      </div>

      {/* Experiments List */}
      <div className="space-y-4">
        {experiments.map((exp) => (
          <div key={exp.id} className="bg-white rounded-xl border border-slate-200/80 p-5 shadow-xs hover:border-slate-300 transition-all">
            <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3 pb-3 border-b border-slate-100">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-mono font-bold text-blue-600 uppercase bg-blue-50 px-2 py-0.5 rounded border border-blue-200/60">
                    {exp.id}
                  </span>
                  <span className="text-xs font-mono text-slate-400 font-semibold">{exp.channel_id}</span>
                  <h3 className="text-sm font-bold text-slate-900">{exp.name}</h3>
                </div>
                <p className="text-xs text-slate-600 leading-relaxed max-w-3xl">
                  <strong>Hypothesis:</strong> {exp.hypothesis}
                </p>
              </div>

              <div className="flex items-center gap-2 self-start sm:self-auto">
                <span className={`text-[11px] font-bold px-2.5 py-1 rounded-full uppercase tracking-wider ${
                  exp.status === 'completed' 
                    ? 'bg-slate-100 text-slate-700' 
                    : 'bg-blue-50 text-blue-700 border border-blue-200'
                }`}>
                  {exp.status}
                </span>

                <span className={`text-[11px] font-bold px-2.5 py-1 rounded-full uppercase tracking-wider ${
                  exp.decision === 'scale'
                    ? 'bg-emerald-100 text-emerald-800'
                    : exp.decision === 'pivot'
                    ? 'bg-amber-100 text-amber-800'
                    : exp.decision === 'kill'
                    ? 'bg-red-100 text-red-800'
                    : 'bg-slate-100 text-slate-600'
                }`}>
                  {exp.decision}
                </span>
              </div>
            </div>

            <div className="mt-3 grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
              <div>
                <span className="text-[10px] text-slate-400 uppercase font-semibold block">Metric Targeted</span>
                <span className="font-semibold text-slate-800">{exp.metric_targeted}</span>
              </div>
              <div>
                <span className="text-[10px] text-slate-400 uppercase font-semibold block">Baseline vs Target</span>
                <span className="font-semibold text-slate-800">{exp.baseline_value} ➔ {exp.target_value}</span>
              </div>
              <div>
                <span className="text-[10px] text-slate-400 uppercase font-semibold block">Observed Value</span>
                <span className={`font-bold ${exp.actual_value ? 'text-emerald-700 text-sm' : 'text-slate-400'}`}>
                  {exp.actual_value !== undefined ? exp.actual_value : 'In Progress...'}
                </span>
              </div>
              <div>
                <span className="text-[10px] text-slate-400 uppercase font-semibold block">Sample Size</span>
                <span className="font-semibold text-slate-800">{exp.sample_size.toLocaleString()} students</span>
              </div>
            </div>

            {exp.notes && (
              <div className="mt-3 pt-3 border-t border-slate-50 text-xs text-slate-500 flex items-start gap-1.5">
                <span className="font-semibold text-slate-700">Audit Note:</span>
                <span>{exp.notes}</span>
              </div>
            )}
          </div>
        ))}
      </div>

      {/* New Experiment Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-xl max-w-lg w-full p-6 shadow-xl border border-slate-200">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 mb-4">
              <h3 className="text-base font-bold text-slate-900">Define New Growth Experiment</h3>
              <button onClick={() => setShowModal(false)} className="text-slate-400 hover:text-slate-600">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateExperiment} className="space-y-4 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Experiment Name</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. WhatsApp Fast-Track Entry vs Regular Gate"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 text-slate-900 focus:outline-blue-600"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Hypothesis</label>
                <textarea
                  required
                  rows={2}
                  placeholder="If we [action], then [metric] will improve from [X] to [Y] because [rationale]..."
                  value={form.hypothesis}
                  onChange={(e) => setForm({ ...form, hypothesis: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 text-slate-900 focus:outline-blue-600"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Channel ID</label>
                  <select
                    value={form.channel_id}
                    onChange={(e) => setForm({ ...form, channel_id: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg border border-slate-200 text-slate-900"
                  >
                    <option value="C01">C01 - Campus Ambassadors</option>
                    <option value="C02">C02 - Paid Social</option>
                    <option value="C03">C03 - Creator Partners</option>
                    <option value="C04">C04 - College Partnerships</option>
                    <option value="C05">C05 - Student Referrals</option>
                    <option value="C06">C06 - Organic Search</option>
                    <option value="C07">C07 - Community Groups</option>
                  </select>
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Targeted Metric</label>
                  <input
                    type="text"
                    required
                    value={form.metric_targeted}
                    onChange={(e) => setForm({ ...form, metric_targeted: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg border border-slate-200 text-slate-900"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Baseline</label>
                  <input
                    type="number"
                    step="0.1"
                    required
                    value={form.baseline_value}
                    onChange={(e) => setForm({ ...form, baseline_value: Number(e.target.value) })}
                    className="w-full px-3 py-2 rounded-lg border border-slate-200 text-slate-900"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Target</label>
                  <input
                    type="number"
                    step="0.1"
                    required
                    value={form.target_value}
                    onChange={(e) => setForm({ ...form, target_value: Number(e.target.value) })}
                    className="w-full px-3 py-2 rounded-lg border border-slate-200 text-slate-900"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Sample Size</label>
                  <input
                    type="number"
                    required
                    value={form.sample_size}
                    onChange={(e) => setForm({ ...form, sample_size: Number(e.target.value) })}
                    className="w-full px-3 py-2 rounded-lg border border-slate-200 text-slate-900"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="px-3.5 py-2 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50 font-medium"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg bg-blue-600 text-white font-semibold hover:bg-blue-700 shadow"
                >
                  Launch Experiment
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
