import { NextResponse } from 'next/server';
import { getSupabaseServer } from '@/lib/supabase-server';
import initialExperiments from '@/data/experiments.json';
import initialTasks from '@/data/tasks.json';
import initialDecisions from '@/data/decision_log.json';
import nextEditionScenario from '@/data/next_edition_scenario.json';

export async function POST() {
  const supabase = getSupabaseServer();

  if (supabase) {
    try {
      await Promise.all([
        supabase.from('tasks').delete().neq('id', '00000000-0000-0000-0000-000000000000'),
        supabase.from('experiments').delete().neq('id', '00000000-0000-0000-0000-000000000000'),
        supabase.from('decision_log').delete().neq('id', '00000000-0000-0000-0000-000000000000'),
        supabase.from('scenario_settings').upsert({
          scenario_id: 'delhi_ncr_2026',
          scenario_name: nextEditionScenario.scenario.name,
          city: nextEditionScenario.scenario.city,
          edition_year: 2026,
          target_external_attendees: nextEditionScenario.scenario.target_external_attendees,
          total_budget_inr: nextEditionScenario.scenario.total_budget_inr,
          venue_capacity: nextEditionScenario.scenario.venue_capacity,
          show_up_rate_assumption: nextEditionScenario.scenario.assumed_show_up_rate,
          is_active: true,
        }),
      ]);
    } catch (err: any) {
      console.error('Restore baseline error:', err);
      return NextResponse.json({ error: err?.message || 'Restore failed' }, { status: 500 });
    }
  }

  return NextResponse.json({
    ok: true,
    tasks: initialTasks,
    experiments: initialExperiments,
    decisions: initialDecisions,
    scenario: nextEditionScenario.scenario,
  });
}
