import { NextRequest, NextResponse } from 'next/server';
import { getSupabaseServer } from '@/lib/supabase-server';
import initialExperiments from '@/data/experiments.json';
import initialTasks from '@/data/tasks.json';
import initialDecisions from '@/data/decision_log.json';
import nextEditionScenario from '@/data/next_edition_scenario.json';

export const dynamic = 'force-dynamic';

const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export async function GET() {
  const supabase = getSupabaseServer();
  if (!supabase) {
    return NextResponse.json({
      source: 'local_fallback',
      tasks: initialTasks,
      experiments: initialExperiments,
      decisions: initialDecisions,
      scenario: nextEditionScenario.scenario,
    });
  }

  try {
    const [tasksRes, expsRes, decRes, scenRes] = await Promise.all([
      supabase.from('tasks').select('*').order('created_at', { ascending: false }),
      supabase.from('experiments').select('*').order('created_at', { ascending: false }),
      supabase.from('decision_log').select('*').order('timestamp', { ascending: false }),
      supabase.from('scenario_settings').select('*').eq('scenario_id', 'delhi_ncr_2026').maybeSingle(),
    ]);

    return NextResponse.json({
      source: 'supabase',
      tasks: tasksRes.data && tasksRes.data.length > 0 ? tasksRes.data : initialTasks,
      experiments: expsRes.data && expsRes.data.length > 0 ? expsRes.data : initialExperiments,
      decisions: decRes.data && decRes.data.length > 0 ? decRes.data : initialDecisions,
      scenario: scenRes.data
        ? {
            ...nextEditionScenario.scenario,
            target_external_attendees: scenRes.data.target_external_attendees,
            total_budget_inr: Number(scenRes.data.total_budget_inr),
            venue_capacity: scenRes.data.venue_capacity,
            assumed_show_up_rate: Number(scenRes.data.show_up_rate_assumption),
          }
        : nextEditionScenario.scenario,
    });
  } catch (err: any) {
    console.error('GET /api/state error:', err);
    return NextResponse.json({
      source: 'local_fallback',
      tasks: initialTasks,
      experiments: initialExperiments,
      decisions: initialDecisions,
      scenario: nextEditionScenario.scenario,
    });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { action, payload } = body;
    const supabase = getSupabaseServer();

    if (!supabase) {
      return NextResponse.json({ ok: true, persisted: 'local_only' });
    }

    switch (action) {
      case 'add_task': {
        const row: any = {
          title: payload.title,
          description: payload.description || '',
          owner_name: payload.owner_name,
          campaign_id: payload.campaign_id || null,
          priority: payload.priority || 'medium',
          status: payload.status || 'todo',
          due_date: payload.due_date || null,
          created_by: payload.created_by || 'growth_apm',
        };
        if (payload.id && UUID_REGEX.test(payload.id)) row.id = payload.id;
        const { data, error } = await supabase.from('tasks').insert(row).select().single();
        if (error) throw error;
        return NextResponse.json({ ok: true, persisted: 'supabase', data });
      }

      case 'update_task_status': {
        if (payload.id && UUID_REGEX.test(payload.id)) {
          const { error } = await supabase
            .from('tasks')
            .update({ status: payload.status, updated_at: new Date().toISOString() })
            .eq('id', payload.id);
          if (error) throw error;
        }
        return NextResponse.json({ ok: true, persisted: 'supabase' });
      }

      case 'save_experiment': {
        const row: any = {
          name: payload.name,
          hypothesis: payload.hypothesis,
          channel_id: payload.channel_id || null,
          status: payload.status || 'draft',
          start_date: payload.start_date,
          end_date: payload.end_date,
          metric_targeted: payload.metric_targeted,
          baseline_value: payload.baseline_value,
          target_value: payload.target_value,
          actual_value: payload.actual_value ?? null,
          sample_size: payload.sample_size,
          decision: payload.decision || 'pending',
          notes: payload.notes || '',
        };
        if (payload.id && UUID_REGEX.test(payload.id)) row.id = payload.id;
        const { data, error } = await supabase.from('experiments').upsert(row).select().single();
        if (error) throw error;
        return NextResponse.json({ ok: true, persisted: 'supabase', data });
      }

      case 'add_decision': {
        const { data, error } = await supabase
          .from('decision_log')
          .insert({
            category: payload.category,
            action: payload.action,
            rationale: payload.rationale,
            expected_impact: payload.expected_impact,
            actor: payload.actor || 'growth_apm',
            details: payload.details || {},
          })
          .select()
          .single();
        if (error) throw error;
        return NextResponse.json({ ok: true, persisted: 'supabase', data });
      }

      case 'update_scenario': {
        const { error } = await supabase.from('scenario_settings').upsert({
          scenario_id: 'delhi_ncr_2026',
          scenario_name: payload.name || 'Delhi NCR 2026 Expansion Plan',
          city: payload.city || 'Delhi NCR',
          edition_year: 2026,
          target_external_attendees: payload.target_external_attendees,
          total_budget_inr: payload.total_budget_inr,
          venue_capacity: payload.venue_capacity || 4000,
          show_up_rate_assumption: payload.assumed_show_up_rate || 0.82,
          is_active: true,
          updated_at: new Date().toISOString(),
        });
        if (error) throw error;
        return NextResponse.json({ ok: true, persisted: 'supabase' });
      }

      default:
        return NextResponse.json({ error: `Unsupported action: ${action}` }, { status: 400 });
    }
  } catch (err: any) {
    console.error('POST /api/state error:', err);
    return NextResponse.json({ error: err?.message || 'Database error' }, { status: 500 });
  }
}
