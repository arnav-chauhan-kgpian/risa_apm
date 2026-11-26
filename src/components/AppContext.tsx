'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';
import { AppContextType, Task, Experiment, DecisionLogEntry } from '@/lib/types';
import { repo } from '@/lib/db';

interface AppContextValue {
  currentContext: AppContextType;
  setContext: (ctx: AppContextType) => void;
  activeTab: string;
  setActiveTab: (tab: string) => void;
  snapshotDate: string;
  setSnapshotDate: (date: string) => void;
  historicalData: any;
  nextEditionData: any;
  tasks: Task[];
  setTasks: React.Dispatch<React.SetStateAction<Task[]>>;
  updateTaskStatus: (id: string, status: Task['status']) => void;
  addTask: (task: Omit<Task, 'id'>) => Task;
  experiments: Experiment[];
  saveExperiment: (exp: Experiment) => void;
  decisions: DecisionLogEntry[];
  addDecision: (entry: Omit<DecisionLogEntry, 'id' | 'timestamp'>) => void;
  restoreBaseline: () => Promise<void>;
}

const AppStateContext = createContext<AppContextValue | null>(null);

async function syncStateMutation(action: string, payload: any) {
  try {
    await fetch('/api/state', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action, payload }),
    });
  } catch (e) {
    console.warn('Failed to sync state mutation to server:', e);
  }
}

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [currentContext, setContext] = useState<AppContextType>('historical_2025');
  const [activeTab, setActiveTab] = useState<string>('overview');
  const [snapshotDate, setSnapshotDate] = useState<string>('2025-04-20');

  const [historicalData] = useState<any>(repo.getHistoricalData());
  const [nextEditionData, setNextEditionData] = useState<any>(repo.getNextEditionData());
  const [tasks, setTasks] = useState<Task[]>([]);
  const [experiments, setExperiments] = useState<Experiment[]>([]);
  const [decisions, setDecisions] = useState<DecisionLogEntry[]>([]);

  useEffect(() => {
    setTasks(repo.getTasks());
    setExperiments(repo.getExperiments());
    setDecisions(repo.getDecisionLog());

    fetch('/api/state')
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (!data || data.source !== 'supabase') return;
        if (Array.isArray(data.tasks)) setTasks(data.tasks);
        if (Array.isArray(data.experiments)) setExperiments(data.experiments);
        if (Array.isArray(data.decisions)) setDecisions(data.decisions);
        if (data.scenario) {
          setNextEditionData((prev: any) => ({ ...prev, scenario: data.scenario }));
        }
      })
      .catch(() => {});
  }, []);

  const updateTaskStatus = (id: string, status: Task['status']) => {
    const updated = repo.updateTaskStatus(id, status);
    if (updated) {
      setTasks(repo.getTasks());
      void syncStateMutation('update_task_status', { id, status });
    }
  };

  const addTask = (task: Omit<Task, 'id'>): Task => {
    const newTask: Task = {
      ...task,
      id: `task-${Date.now().toString(36)}`,
    };
    repo.saveTask(newTask);
    setTasks(repo.getTasks());
    void syncStateMutation('add_task', newTask);
    return newTask;
  };

  const saveExperiment = (exp: Experiment) => {
    repo.saveExperiment(exp);
    setExperiments(repo.getExperiments());
    void syncStateMutation('save_experiment', exp);
  };

  const addDecision = (entry: Omit<DecisionLogEntry, 'id' | 'timestamp'>) => {
    const saved = repo.addDecision(entry);
    setDecisions(repo.getDecisionLog());
    void syncStateMutation('add_decision', saved);
  };

  const restoreBaseline = async () => {
    const res = await fetch('/api/demo/restore', { method: 'POST' });
    if (res.ok) {
      const data = await res.json();
      if (typeof window !== 'undefined') {
        localStorage.removeItem('festpulse_tasks');
        localStorage.removeItem('festpulse_experiments');
        localStorage.removeItem('festpulse_decisions');
        localStorage.removeItem('festpulse_scenario');
      }
      if (data.tasks) setTasks(data.tasks);
      if (data.experiments) setExperiments(data.experiments);
      if (data.decisions) setDecisions(data.decisions);
      if (data.scenario) {
        setNextEditionData((prev: any) => ({ ...prev, scenario: data.scenario }));
      }
    }
  };

  return (
    <AppStateContext.Provider
      value={{
        currentContext,
        setContext,
        activeTab,
        setActiveTab,
        snapshotDate,
        setSnapshotDate,
        historicalData,
        nextEditionData,
        tasks,
        setTasks,
        updateTaskStatus,
        addTask,
        experiments,
        saveExperiment,
        decisions,
        addDecision,
        restoreBaseline,
      }}
    >
      {children}
    </AppStateContext.Provider>
  );
}

export function useAppState() {
  const ctx = useContext(AppStateContext);
  if (!ctx) throw new Error('useAppState must be used within an AppProvider');
  return ctx;
}
