'use client';

import React, { useState } from 'react';
import { useAppState } from '@/components/AppContext';
import { 
  CheckSquare, 
  Plus, 
  Clock, 
  User, 
  AlertCircle, 
  Sparkles, 
  X, 
  ChevronRight,
  Filter
} from 'lucide-react';
import { Task } from '@/lib/types';

export function TasksView() {
  const { tasks, updateTaskStatus, addTask } = useAppState();
  const [showModal, setShowModal] = useState(false);
  const [filterPriority, setFilterPriority] = useState<string>('all');

  const [form, setForm] = useState({
    title: '',
    description: '',
    owner_name: 'Meera Iyer',
    campaign_id: 'C04',
    priority: 'high' as Task['priority'],
    due_date: new Date(Date.now() + 7*24*60*60*1000).toISOString().split('T')[0]
  });

  const handleCreateTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.title) return;

    addTask({
      title: form.title,
      description: form.description,
      owner_name: form.owner_name,
      campaign_id: form.campaign_id,
      priority: form.priority,
      status: 'todo',
      due_date: form.due_date,
      created_by: 'growth_apm'
    });

    setShowModal(false);
    setForm({
      title: '',
      description: '',
      owner_name: 'Meera Iyer',
      campaign_id: 'C04',
      priority: 'high',
      due_date: new Date(Date.now() + 7*24*60*60*1000).toISOString().split('T')[0]
    });
  };

  const COLUMNS: Array<{ id: Task['status']; label: string; bg: string }> = [
    { id: 'todo', label: 'To Do', bg: 'bg-slate-100 text-slate-700' },
    { id: 'in_progress', label: 'In Progress', bg: 'bg-blue-50 text-blue-700 border border-blue-200' },
    { id: 'review', label: 'Under Review', bg: 'bg-amber-50 text-amber-700 border border-amber-200' },
    { id: 'done', label: 'Done', bg: 'bg-emerald-50 text-emerald-700 border border-emerald-200' },
  ];

  const filteredTasks = tasks.filter(t => filterPriority === 'all' || t.priority === filterPriority);

  const advanceStatus = (task: Task) => {
    const sequence: Task['status'][] = ['todo', 'in_progress', 'review', 'done'];
    const curIdx = sequence.indexOf(task.status);
    if (curIdx < sequence.length - 1) {
      updateTaskStatus(task.id, sequence[curIdx + 1]);
    }
  };

  return (
    <div className="space-y-6">
      {/* View Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold text-slate-900 tracking-tight">Campaign & Operations Task Board</h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Operational action items, ownership, deadlines, and AI-recommended growth workflows
          </p>
        </div>

        <div className="flex items-center space-x-2">
          <select
            value={filterPriority}
            onChange={(e) => setFilterPriority(e.target.value)}
            className="text-xs font-medium bg-white border border-slate-200 rounded-lg px-2.5 py-1.5 text-slate-700"
          >
            <option value="all">All Priorities</option>
            <option value="urgent">Urgent</option>
            <option value="high">High</option>
            <option value="medium">Medium</option>
          </select>

          <button
            onClick={() => setShowModal(true)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg bg-blue-600 text-white hover:bg-blue-700 shadow-sm transition"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>New Task</span>
          </button>
        </div>
      </div>

      {/* Kanban Board Grid */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {COLUMNS.map((col) => {
          const colTasks = filteredTasks.filter(t => t.status === col.id);
          return (
            <div key={col.id} className="bg-slate-50/70 rounded-xl p-3 border border-slate-200/80 flex flex-col min-h-[500px]">
              <div className="flex items-center justify-between pb-2 mb-3 border-b border-slate-200/80">
                <span className={`text-xs font-bold px-2 py-0.5 rounded-md ${col.bg}`}>
                  {col.label}
                </span>
                <span className="text-xs font-mono font-bold text-slate-400">
                  {colTasks.length}
                </span>
              </div>

              <div className="space-y-3 flex-1 overflow-y-auto">
                {colTasks.map((task) => (
                  <div
                    key={task.id}
                    className="bg-white rounded-lg p-3.5 border border-slate-200/80 shadow-xs hover:border-blue-300 transition-all group flex flex-col justify-between"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-1 mb-1.5">
                        <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded uppercase tracking-wider ${
                          task.priority === 'urgent'
                            ? 'bg-red-50 text-red-700 border border-red-200'
                            : task.priority === 'high'
                            ? 'bg-amber-50 text-amber-700 border border-amber-200'
                            : 'bg-slate-100 text-slate-600'
                        }`}>
                          {task.priority}
                        </span>

                        {task.campaign_id && (
                          <span className="text-[10px] font-mono font-bold text-slate-400">
                            {task.campaign_id}
                          </span>
                        )}
                      </div>

                      <h4 className="text-xs font-bold text-slate-900 leading-snug">
                        {task.title}
                      </h4>

                      {task.description && (
                        <p className="text-[11px] text-slate-500 mt-1 leading-normal line-clamp-3">
                          {task.description}
                        </p>
                      )}
                    </div>

                    <div className="mt-3 pt-2.5 border-t border-slate-100 flex items-center justify-between text-[10px] text-slate-400">
                      <div className="flex items-center gap-1 text-slate-600 font-medium">
                        <User className="w-3 h-3 text-slate-400" />
                        <span>{task.owner_name}</span>
                      </div>

                      <div className="flex items-center gap-2">
                        {task.created_by === 'ai_analyst' && (
                          <span title="Created by AI Growth Analyst" className="p-0.5 rounded bg-blue-50 text-blue-600">
                            <Sparkles className="w-3 h-3" />
                          </span>
                        )}
                        {col.id !== 'done' && (
                          <button
                            onClick={() => advanceStatus(task)}
                            className="p-1 rounded text-slate-400 hover:text-blue-600 hover:bg-slate-50 transition"
                            title="Advance Status"
                          >
                            <ChevronRight className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                ))}

                {colTasks.length === 0 && (
                  <div className="text-center py-10 text-xs text-slate-400">
                    No items in this column
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* New Task Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-xl max-w-md w-full p-6 shadow-xl border border-slate-200">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 mb-4">
              <h3 className="text-base font-bold text-slate-900">Create Action Item</h3>
              <button onClick={() => setShowModal(false)} className="text-slate-400 hover:text-slate-600">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateTask} className="space-y-4 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Task Title</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Sign Bilateral MoU with DTU Cultural Council"
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 text-slate-900 focus:outline-blue-600"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Description</label>
                <textarea
                  rows={3}
                  placeholder="Specific deliverable, requirements, and completion criteria..."
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 text-slate-900 focus:outline-blue-600"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Owner</label>
                  <select
                    value={form.owner_name}
                    onChange={(e) => setForm({ ...form, owner_name: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg border border-slate-200 text-slate-900"
                  >
                    <option value="Meera Iyer">Meera Iyer (Partnerships/Ambassadors)</option>
                    <option value="Dev Malhotra">Dev Malhotra (Referrals/Waitlist)</option>
                    <option value="Arjun Verma">Arjun Verma (Paid Media/SEO)</option>
                    <option value="Nisha Rao">Nisha Rao (Creators/Communities)</option>
                    <option value="Growth APM">Growth APM (Lead)</option>
                  </select>
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Channel Key</label>
                  <select
                    value={form.campaign_id}
                    onChange={(e) => setForm({ ...form, campaign_id: e.target.value })}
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
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Priority</label>
                  <select
                    value={form.priority}
                    onChange={(e) => setForm({ ...form, priority: e.target.value as Task['priority'] })}
                    className="w-full px-3 py-2 rounded-lg border border-slate-200 text-slate-900"
                  >
                    <option value="urgent">Urgent</option>
                    <option value="high">High</option>
                    <option value="medium">Medium</option>
                    <option value="low">Low</option>
                  </select>
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Due Date</label>
                  <input
                    type="date"
                    required
                    value={form.due_date}
                    onChange={(e) => setForm({ ...form, due_date: e.target.value })}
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
                  Create Task
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
