export type AppContextType = 'historical_2025' | 'delhi_ncr_2026';

export interface Campaign {
  id: string;
  name: string;
  channel: string;
  owner_name: string;
  target_audience: string;
  objective: string;
  impressions: number;
  clicks: number;
  landing_page_sessions: number;
  registration_starts: number;
  marketing_spend_inr: number;
  leads_acquired: number;
  registrations_created: number;
  confirmed_registrations: number;
  verified_attendees: number;
  ctr: number;
  cpc: number;
  cac_lead: number;
  cac_confirmed: number;
  cac_attendee: number;
  show_up_rate: number;
  no_show_rate: number;
  status: 'scale' | 'deprioritize' | 'optimize' | 'organic';
}

export interface FunnelStage {
  stage: string;
  volume: number;
  conversion_from_prev?: number;
  dropoff_rate?: number;
  note: string;
}

export interface DailyMetric {
  date: string;
  spend: number;
  cumulative_spend: number;
  impressions: number;
  clicks: number;
  sessions: number;
  reg_starts: number;
}

export interface TargetPlan {
  version: string;
  effective_at: string;
  people_goal: number;
  registration_goal: number;
  attendee_goal: number;
  budget_inr: number;
}

export interface AttendancePattern {
  total_unique_attendees: number;
  attended_day_1_only: number;
  attended_day_2_only: number;
  attended_both_days: number;
  total_day_1_unique: number;
  total_day_2_unique: number;
  total_admission_events: number;
}

export interface SponsorContext {
  total_brands: number;
  confirmed_partnerships: number;
  total_confirmed_value_inr: number;
  cash_confirmed_value_inr: number;
  in_kind_confirmed_value_inr: number;
  cash_partnerships_count: number;
  in_kind_partnerships_count: number;
  activations: Array<{
    brand: string;
    attendee_campaign_id: string;
    attendee_campaign_name: string;
    note: string;
  }>;
}

export interface Experiment {
  id: string;
  name: string;
  hypothesis: string;
  channel_id: string;
  status: 'draft' | 'running' | 'completed' | 'cancelled';
  start_date: string;
  end_date: string;
  metric_targeted: string;
  baseline_value: number;
  target_value: number;
  actual_value?: number;
  sample_size: number;
  decision: 'pending' | 'scale' | 'pivot' | 'kill';
  notes: string;
}

export interface Task {
  id: string;
  title: string;
  description: string;
  owner_name: string;
  campaign_id?: string;
  priority: 'urgent' | 'high' | 'medium' | 'low';
  status: 'todo' | 'in_progress' | 'review' | 'done';
  due_date: string;
  created_by: 'growth_apm' | 'ai_analyst';
}

export interface DecisionLogEntry {
  id: string;
  category: 'budget_reallocation' | 'channel_scale' | 'channel_pause' | 'experiment_decision' | 'target_revision';
  action: string;
  rationale: string;
  expected_impact: string;
  actor: 'growth_apm' | 'ai_copilot';
  timestamp: string;
  details?: Record<string, any>;
}

export interface ScenarioPlan {
  name: string;
  focus: string;
  reallocation: string;
  budget_inr: number;
  projected_attendees: number;
  projected_cac: number;
}

export interface ScenarioSettings {
  id: string;
  name: string;
  city: string;
  city_justification: string;
  venue: string;
  venue_capacity: number;
  target_external_attendees: number;
  base_case_attendees: number;
  stretch_target_attendees: number;
  total_budget_inr: number;
  target_blended_cac: number;
  assumed_show_up_rate: number;
  status: string;
}
