import { createClient } from '@supabase/supabase-js';
import historicalDataset from '@/data/historical_dataset.json';
import nextEditionScenario from '@/data/next_edition_scenario.json';
import initialExperiments from '@/data/experiments.json';
import initialTasks from '@/data/tasks.json';
import initialDecisions from '@/data/decision_log.json';
import { Experiment, Task, DecisionLogEntry, ScenarioSettings } from './types';

// Supabase client initialization (optional, falls back gracefully)
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

export const supabase = (supabaseUrl && (supabaseServiceKey || supabaseAnonKey))
  ? createClient(supabaseUrl, supabaseServiceKey || supabaseAnonKey!)
  : null;

// In-Memory store for runtime persistence when running without an external DB
class LocalRepository {
  private experiments: Experiment[] = initialExperiments as Experiment[];
  private tasks: Task[] = initialTasks as Task[];
  private decisions: DecisionLogEntry[] = initialDecisions as DecisionLogEntry[];
  private scenario: ScenarioSettings = nextEditionScenario.scenario as ScenarioSettings;

  constructor() {
    if (typeof window !== 'undefined') {
      try {
        const storedTasks = localStorage.getItem('festpulse_tasks');
        if (storedTasks) this.tasks = JSON.parse(storedTasks);

        const storedExps = localStorage.getItem('festpulse_experiments');
        if (storedExps) this.experiments = JSON.parse(storedExps);

        const storedDecisions = localStorage.getItem('festpulse_decisions');
        if (storedDecisions) this.decisions = JSON.parse(storedDecisions);

        const storedScenario = localStorage.getItem('festpulse_scenario');
        if (storedScenario) this.scenario = JSON.parse(storedScenario);
      } catch (e) {
        console.warn('LocalStorage not available, running in-memory', e);
      }
    }
  }

  getHistoricalData() {
    return historicalDataset;
  }

  getNextEditionData() {
    return {
      ...nextEditionScenario,
      scenario: this.scenario,
    };
  }

  getExperiments(): Experiment[] {
    return [...this.experiments];
  }

  saveExperiment(exp: Experiment): Experiment {
    const idx = this.experiments.findIndex(e => e.id === exp.id);
    if (idx >= 0) {
      this.experiments[idx] = exp;
    } else {
      this.experiments.unshift(exp);
    }
    this.persist('festpulse_experiments', this.experiments);
    return exp;
  }

  getTasks(): Task[] {
    return [...this.tasks];
  }

  saveTask(task: Task): Task {
    const idx = this.tasks.findIndex(t => t.id === task.id);
    if (idx >= 0) {
      this.tasks[idx] = task;
    } else {
      this.tasks.unshift(task);
    }
    this.persist('festpulse_tasks', this.tasks);
    return task;
  }

  updateTaskStatus(id: string, status: Task['status']): Task | null {
    const task = this.tasks.find(t => t.id === id);
    if (task) {
      task.status = status;
      this.persist('festpulse_tasks', this.tasks);
      return { ...task };
    }
    return null;
  }

  getDecisionLog(): DecisionLogEntry[] {
    return [...this.decisions];
  }

  addDecision(entry: Omit<DecisionLogEntry, 'id' | 'timestamp'>): DecisionLogEntry {
    const newEntry: DecisionLogEntry = {
      ...entry,
      id: `dec-${Date.now().toString(36)}`,
      timestamp: new Date().toISOString(),
    };
    this.decisions.unshift(newEntry);
    this.persist('festpulse_decisions', this.decisions);
    return newEntry;
  }

  updateScenario(settings: Partial<ScenarioSettings>): ScenarioSettings {
    this.scenario = { ...this.scenario, ...settings };
    this.persist('festpulse_scenario', this.scenario);
    return { ...this.scenario };
  }

  private persist(key: string, data: any) {
    if (typeof window !== 'undefined') {
      try {
        localStorage.setItem(key, JSON.stringify(data));
      } catch (e) {
        console.warn('Failed to persist to localStorage', e);
      }
    }
  }
}

export const repo = new LocalRepository();
