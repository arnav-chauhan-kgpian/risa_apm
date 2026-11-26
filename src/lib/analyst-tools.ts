import { calculateHistoricalMetrics } from '@/lib/analytics-engine';
import { getSupabaseServer } from '@/lib/supabase-server';
import initialTasks from '@/data/tasks.json';
import initialExperiments from '@/data/experiments.json';
import nextEditionScenario from '@/data/next_edition_scenario.json';

export const ANALYST_TOOL_DEFINITIONS = [
  {
    type: 'function',
    function: {
      name: 'get_overview_metrics',
      description: 'Get verified overview KPIs (people, registrations, confirmed, verified attendees, walk-ins, spend, budget, CAC) as of a historical snapshot date.',
      parameters: {
        type: 'object',
        properties: {
          snapshot_date: { type: 'string', description: 'YYYY-MM-DD date in Asia/Kolkata, defaults to 2025-04-20' },
        },
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'get_campaign_performance',
      description: 'Get detailed performance metrics for one or all 7 campaigns (C01-C07) including spend, impressions, clicks, confirmed registrations, verified attendees, show-up rate, and CAC.',
      parameters: {
        type: 'object',
        properties: {
          campaign_id: { type: 'string', description: 'Optional campaign ID like C01, C02, C04, C05. Omit to return all campaigns.' },
          snapshot_date: { type: 'string', description: 'YYYY-MM-DD snapshot date, defaults to 2025-04-20' },
        },
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'compare_campaigns',
      description: 'Compare two or more campaigns side-by-side on spend, registrations, verified attendees, show-up rate, and CAC.',
      parameters: {
        type: 'object',
        properties: {
          campaign_ids: {
            type: 'array',
            items: { type: 'string' },
            description: 'Array of campaign IDs to compare, e.g. ["C02", "C05"]',
          },
          snapshot_date: { type: 'string', description: 'YYYY-MM-DD snapshot date, defaults to 2025-04-20' },
        },
        required: ['campaign_ids'],
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'get_registration_funnel',
      description: 'Get the step-by-step registration-to-attendance funnel and conversion rates for a snapshot date.',
      parameters: {
        type: 'object',
        properties: {
          snapshot_date: { type: 'string', description: 'YYYY-MM-DD snapshot date, defaults to 2025-04-20' },
        },
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'get_attendance_metrics',
      description: 'Get verified external attendee counts, campaign-attributed vs walk-in breakdown, and multi-day attendance patterns.',
      parameters: {
        type: 'object',
        properties: {
          snapshot_date: { type: 'string', description: 'YYYY-MM-DD snapshot date, defaults to 2025-04-20' },
        },
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'get_budget_pacing',
      description: 'Get marketing expenditure vs active budget target, remaining budget, and spend share by campaign.',
      parameters: {
        type: 'object',
        properties: {
          snapshot_date: { type: 'string', description: 'YYYY-MM-DD snapshot date, defaults to 2025-04-20' },
        },
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'get_historical_snapshot',
      description: 'Get full historical snapshot metrics for a specific past date (e.g., 2025-03-15 or 2025-04-20) without leaking future states.',
      parameters: {
        type: 'object',
        properties: {
          snapshot_date: { type: 'string', description: 'YYYY-MM-DD date in Asia/Kolkata' },
        },
        required: ['snapshot_date'],
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'get_experiment_results',
      description: 'List all growth experiments with hypothesis, target metric, baseline, target, actuals, and decision.',
      parameters: { type: 'object', properties: {} },
    },
  },
  {
    type: 'function',
    function: {
      name: 'list_tasks',
      description: 'List operational growth tasks from the database, optionally filtered by status or owner.',
      parameters: {
        type: 'object',
        properties: {
          status: { type: 'string', description: 'todo | in_progress | review | done' },
          owner_name: { type: 'string', description: 'Filter by owner name' },
        },
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'propose_task',
      description: 'Propose a new operational task for user confirmation. NEVER executes silently; returns a structured proposal for the user to approve.',
      parameters: {
        type: 'object',
        properties: {
          title: { type: 'string' },
          description: { type: 'string' },
          owner_name: { type: 'string' },
          campaign_id: { type: 'string' },
          priority: { type: 'string', enum: ['urgent', 'high', 'medium', 'low'] },
          due_date: { type: 'string', description: 'YYYY-MM-DD' },
          expected_impact: { type: 'string' },
        },
        required: ['title', 'description', 'owner_name', 'priority'],
      },
    },
  },
];

async function getLiveCampaignOverrides(): Promise<Record<string, any>> {
  const supabase = getSupabaseServer();
  if (!supabase) return {};
  try {
    const { data, error } = await supabase.from('campaigns').select('*');
    if (error || !data) return {};
    const map: Record<string, any> = {};
    for (const row of data) {
      map[row.id] = row;
    }
    return map;
  } catch {
    return {};
  }
}

function mergeCampaignOverrides(campaigns: any[], overrides: Record<string, any>) {
  return campaigns.map((c) => {
    const ov = overrides[c.id];
    if (!ov) return c;
    const spend = ov.historical_spend_inr ? Number(ov.historical_spend_inr) : c.spend_inr;
    const verified = ov.historical_attendees ? Number(ov.historical_attendees) : c.verified_attendees;
    return {
      ...c,
      name: ov.name || c.name,
      owner_name: ov.owner_name || c.owner_name,
      spend_inr: spend,
      verified_attendees: verified,
      cac_attendee: verified > 0 ? Number((spend / verified).toFixed(2)) : 0,
      status: ov.status || c.status,
    };
  });
}

export async function executeAnalystTool(
  name: string,
  args: Record<string, any> = {},
  defaultSnapshot = '2025-04-20'
): Promise<{ result: any; proposedAction?: any }> {
  const snapshot = args.snapshot_date || defaultSnapshot || '2025-04-20';

  switch (name) {
    case 'get_overview_metrics': {
      const m = calculateHistoricalMetrics(snapshot);
      return {
        result: {
          snapshot_date: m.asOfDate,
          kpis: m.kpis,
          data_quality: m.data_quality,
          delhi_ncr_2026_plan: nextEditionScenario.scenario,
        },
      };
    }

    case 'get_campaign_performance': {
      const m = calculateHistoricalMetrics(snapshot);
      const overrides = await getLiveCampaignOverrides();
      const merged = mergeCampaignOverrides(m.campaigns, overrides);
      if (args.campaign_id) {
        const found = merged.find((c: any) => c.id.toUpperCase() === String(args.campaign_id).toUpperCase());
        return { result: found || { error: `Campaign ${args.campaign_id} not found` } };
      }
      return { result: { snapshot_date: m.asOfDate, campaigns: merged } };
    }

    case 'compare_campaigns': {
      const m = calculateHistoricalMetrics(snapshot);
      const overrides = await getLiveCampaignOverrides();
      const merged = mergeCampaignOverrides(m.campaigns, overrides);
      const ids = (args.campaign_ids || []).map((id: string) => id.toUpperCase());
      const selected = merged.filter((c: any) => ids.includes(c.id.toUpperCase()));
      return { result: { snapshot_date: m.asOfDate, compared: selected } };
    }

    case 'get_registration_funnel': {
      const m = calculateHistoricalMetrics(snapshot);
      return { result: { snapshot_date: m.asOfDate, funnel: m.funnel, registration_statuses: m.registration_status_distribution } };
    }

    case 'get_attendance_metrics': {
      const m = calculateHistoricalMetrics(snapshot);
      return {
        result: {
          snapshot_date: m.asOfDate,
          unique_verified_external_visitors: m.kpis.unique_verified_external_visitors,
          campaign_attributed_visitors: m.kpis.campaign_attributed_visitors,
          walk_in_visitors: m.kpis.walk_in_visitors,
          confirmed_external_registrations: m.kpis.confirmed_external_registrations,
          total_admission_events_admitted_verified: m.data_quality.total_admission_events_admitted_verified,
        },
      };
    }

    case 'get_budget_pacing': {
      const m = calculateHistoricalMetrics(snapshot);
      const overrides = await getLiveCampaignOverrides();
      const merged = mergeCampaignOverrides(m.campaigns, overrides);
      const totalSpend = merged.reduce((sum: number, c: any) => sum + (c.spend_inr || 0), 0);
      return {
        result: {
          snapshot_date: m.asOfDate,
          total_spend_inr: totalSpend,
          active_target: m.kpis.active_target,
          spend_by_campaign: merged.map((c: any) => ({
            id: c.id,
            name: c.name,
            spend_inr: c.spend_inr,
            share_pct: totalSpend > 0 ? Number(((c.spend_inr / totalSpend) * 100).toFixed(2)) : 0,
          })),
        },
      };
    }

    case 'get_historical_snapshot': {
      const m = calculateHistoricalMetrics(snapshot);
      return {
        result: {
          snapshot_date: m.asOfDate,
          kpis: m.kpis,
          funnel: m.funnel,
          campaigns: m.campaigns,
        },
      };
    }

    case 'get_experiment_results': {
      const supabase = getSupabaseServer();
      if (supabase) {
        const { data } = await supabase.from('experiments').select('*').order('created_at', { ascending: false });
        if (data && data.length > 0) return { result: data };
      }
      return { result: initialExperiments };
    }

    case 'list_tasks': {
      const supabase = getSupabaseServer();
      let tasks: any[] = initialTasks;
      if (supabase) {
        const { data } = await supabase.from('tasks').select('*').order('created_at', { ascending: false });
        if (data && data.length > 0) tasks = data;
      }
      if (args.status) tasks = tasks.filter((t) => t.status === args.status);
      if (args.owner_name) tasks = tasks.filter((t) => t.owner_name?.toLowerCase().includes(String(args.owner_name).toLowerCase()));
      return { result: tasks };
    }

    case 'propose_task': {
      const proposal = {
        type: 'create_task',
        title: args.title,
        description: args.description,
        owner_name: args.owner_name,
        campaign_id: args.campaign_id || 'C04',
        priority: args.priority || 'high',
        due_date: args.due_date || '2026-03-15',
        expected_impact: args.expected_impact || 'Supports Delhi NCR 2026 verified attendance target.',
      };
      return {
        result: { status: 'awaiting_user_confirmation', proposal },
        proposedAction: proposal,
      };
    }

    default:
      return { result: { error: `Unknown tool: ${name}` } };
  }
}
