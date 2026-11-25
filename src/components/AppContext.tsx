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
}

const AppStateContext = createContext<AppContextValue | null>(null);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [currentContext, setContext] = useState<AppContextType>('historical_2025');
  const [activeTab, setActiveTab] = useState<string>('overview');
  const [snapshotDate, setSnapshotDate] = useState<string>('2025-04-20');

  const [historicalData, setHistoricalData] = useState<any>(repo.getHistoricalData());
  const [nextEditionData, setNextEditionData] = useState<any>(repo.getNextEditionData());
  const [tasks, setTasks] = useState<Task[]>([]);
  const [experiments, setExperiments] = useState<Experiment[]>([]);
  const [decisions, setDecisions] = useState<DecisionLogEntry[]>([]);

  useEffect(() => {
    setTasks(repo.getTasks());
    setExperiments(repo.getExperiments());
    setDecisions(repo.getDecisionLog());
  }, []);

  const updateTaskStatus = (id: string, status: Task['status']) => {
    const updated = repo.updateTaskStatus(id, status);
    if (updated) {
      setTasks(repo.getTasks());
    }
  };

  const addTask = (task: Omit<Task, 'id'>): Task => {
    const newTask: Task = {
      ...task,
      id: `task-${Date.now().toString(36)}`,
    };
    repo.saveTask(newTask);
    setTasks(repo.getTasks());
    return newTask;
  };

  const saveExperiment = (exp: Experiment) => {
    repo.saveExperiment(exp);
    setExperiments(repo.getExperiments());
  };

  const addDecision = (entry: Omit<DecisionLogEntry, 'id' | 'timestamp'>) => {
    repo.addDecision(entry);
    setDecisions(repo.getDecisionLog());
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
