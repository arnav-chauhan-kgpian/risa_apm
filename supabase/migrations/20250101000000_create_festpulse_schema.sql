-- ==============================================================================
-- FestPulse Supabase PostgreSQL Schema Migration
-- Migration: 20250101000000_create_festpulse_schema.sql
-- ==============================================================================

-- 1. Source Records Table (Preserves both original imports and scenario overrides)
CREATE TABLE IF NOT EXISTS source_records (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    table_name VARCHAR(100) NOT NULL,
    stable_source_id VARCHAR(100) NOT NULL,
    original_payload JSONB NOT NULL,
    current_payload JSONB NOT NULL,
    duplicate_count INT DEFAULT 0,
    is_scenario_override BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_source_records_table_id ON source_records(table_name, stable_source_id);

-- 2. Scenario Settings Table
CREATE TABLE IF NOT EXISTS scenario_settings (
    scenario_id VARCHAR(50) PRIMARY KEY,
    scenario_name VARCHAR(100) NOT NULL,
    city VARCHAR(50) NOT NULL,
    edition_year INT NOT NULL,
    target_external_attendees INT NOT NULL,
    total_budget_inr NUMERIC(12, 2) NOT NULL,
    venue_capacity INT NOT NULL,
    show_up_rate_assumption NUMERIC(5, 4) NOT NULL,
    is_active BOOLEAN DEFAULT FALSE,
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 3. Campaigns Master Table
CREATE TABLE IF NOT EXISTS campaigns (
    id VARCHAR(20) PRIMARY KEY, -- Stable C-prefix key (C01 to C07)
    name VARCHAR(100) NOT NULL,
    channel VARCHAR(50) NOT NULL,
    owner_name VARCHAR(100) NOT NULL,
    target_audience TEXT NOT NULL,
    objective TEXT NOT NULL,
    planned_budget_inr NUMERIC(12, 2) NOT NULL,
    status VARCHAR(20) DEFAULT 'active', -- active, paused, completed, deprecated
    historical_spend_inr NUMERIC(12, 2) DEFAULT 0,
    historical_attendees INT DEFAULT 0,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 4. Campaign Plans (Next Edition / Scenario Plans)
CREATE TABLE IF NOT EXISTS campaign_plans (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    campaign_id VARCHAR(20) REFERENCES campaigns(id) ON DELETE CASCADE,
    scenario_id VARCHAR(50) REFERENCES scenario_settings(scenario_id) ON DELETE CASCADE,
    allocated_budget_inr NUMERIC(12, 2) NOT NULL,
    projected_reach INT NOT NULL,
    projected_registrations INT NOT NULL,
    projected_attendees INT NOT NULL,
    projected_cac NUMERIC(10, 2) NOT NULL,
    target_show_up_rate NUMERIC(5, 4) NOT NULL,
    status VARCHAR(30) DEFAULT 'planned', -- planned, doubled_down, deprioritized, restructured
    notes TEXT,
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 5. Growth Experiments Table
CREATE TABLE IF NOT EXISTS experiments (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(150) NOT NULL,
    hypothesis TEXT NOT NULL,
    channel_id VARCHAR(20) REFERENCES campaigns(id),
    status VARCHAR(30) DEFAULT 'draft', -- draft, running, completed, cancelled
    start_date DATE NOT NULL,
    end_date DATE NOT NULL,
    metric_targeted VARCHAR(100) NOT NULL,
    baseline_value NUMERIC(10, 2),
    target_value NUMERIC(10, 2),
    actual_value NUMERIC(10, 2),
    sample_size INT,
    decision VARCHAR(30) DEFAULT 'pending', -- pending, scale, pivot, kill
    notes TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 6. Execution Tasks Table
CREATE TABLE IF NOT EXISTS tasks (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    title VARCHAR(200) NOT NULL,
    description TEXT,
    owner_name VARCHAR(100) NOT NULL,
    campaign_id VARCHAR(20) REFERENCES campaigns(id),
    priority VARCHAR(20) DEFAULT 'medium', -- urgent, high, medium, low
    status VARCHAR(20) DEFAULT 'todo', -- todo, in_progress, review, done
    due_date DATE,
    created_by VARCHAR(50) DEFAULT 'growth_apm', -- growth_apm, ai_analyst
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 7. Decision Log Table
CREATE TABLE IF NOT EXISTS decision_log (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    category VARCHAR(50) NOT NULL, -- budget_reallocation, channel_scale, channel_pause, experiment_decision, target_revision
    action VARCHAR(200) NOT NULL,
    rationale TEXT NOT NULL,
    expected_impact TEXT NOT NULL,
    actor VARCHAR(50) DEFAULT 'growth_apm',
    timestamp TIMESTAMPTZ DEFAULT NOW(),
    details JSONB DEFAULT '{}'::jsonb
);

-- Row Level Security (RLS) policies
ALTER TABLE source_records ENABLE ROW LEVEL SECURITY;
ALTER TABLE scenario_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE campaigns ENABLE ROW LEVEL SECURITY;
ALTER TABLE campaign_plans ENABLE ROW LEVEL SECURITY;
ALTER TABLE experiments ENABLE ROW LEVEL SECURITY;
ALTER TABLE tasks ENABLE ROW LEVEL SECURITY;
ALTER TABLE decision_log ENABLE ROW LEVEL SECURITY;

-- Allow read/write access for authenticated users or anonymous with anon key
CREATE POLICY "Public read access on source_records" ON source_records FOR SELECT USING (true);
CREATE POLICY "Public read access on scenario_settings" ON scenario_settings FOR SELECT USING (true);
CREATE POLICY "Public read access on campaigns" ON campaigns FOR SELECT USING (true);
CREATE POLICY "Public read access on campaign_plans" ON campaign_plans FOR SELECT USING (true);
CREATE POLICY "Public read access on experiments" ON experiments FOR SELECT USING (true);
CREATE POLICY "Public read access on tasks" ON tasks FOR SELECT USING (true);
CREATE POLICY "Public read access on decision_log" ON decision_log FOR SELECT USING (true);

CREATE POLICY "Allow update for all authenticated and service roles" ON tasks FOR ALL USING (true);
CREATE POLICY "Allow update on campaign_plans" ON campaign_plans FOR ALL USING (true);
CREATE POLICY "Allow update on experiments" ON experiments FOR ALL USING (true);
CREATE POLICY "Allow insert on decision_log" ON decision_log FOR INSERT WITH CHECK (true);
