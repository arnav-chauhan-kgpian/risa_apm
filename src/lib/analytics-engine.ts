import rawDataStore from '@/data/attendee_raw_store.json';

export interface CampaignMetrics {
  id: string;
  name: string;
  channel: string;
  owner_name: string;
  target_audience: string;
  objective: string;
  impressions: number;
  clicks: number;
  reported_reach_sum: number;
  landing_page_sessions: number;
  registration_starts: number;
  spend_inr: number;
  leads_acquired: number;
  registrations_created: number;
  confirmed_registrations: number;
  verified_attendees: number;
  ctr: number;
  cpc: number;
  cac_attendee: number;
  show_up_rate: number;
  no_show_rate: number;
  status: 'scale' | 'deprioritize' | 'optimize' | 'organic';
}

export interface FunnelStageMetric {
  stage: string;
  volume: number;
  conversion_from_prev?: number;
  dropoff_rate?: number;
  note: string;
}

export interface TargetAttainment {
  target_version: string;
  effective_at: string;
  people_goal: number;
  registration_goal: number;
  attendee_goal: number;
  budget_inr: number;
  people_attainment_pct: number;
  registration_attainment_pct: number;
  attendee_attainment_pct: number;
  budget_utilization_pct: number;
  remaining_budget_inr: number;
}

export interface HistoricalAnalysisResult {
  asOfDate: string;
  cutoffTimestamp: string;
  kpis: {
    identified_external_people: number;
    external_registrations: number;
    confirmed_external_registrations: number;
    cancelled_external_registrations: number;
    waitlisted_external_registrations: number;
    interested_external_registrations: number;
    unique_verified_external_visitors: number;
    campaign_attributed_visitors: number;
    walk_in_visitors: number;
    marketing_expenditure_inr: number;
    cost_per_verified_visitor: number;
    impressions: number;
    clicks: number;
    landing_page_sessions: number;
    registration_starts: number;
    reported_reach_sum: number;
    show_up_rate: number;
    no_show_rate: number;
    active_target: TargetAttainment;
  };
  campaigns: CampaignMetrics[];
  funnel: FunnelStageMetric[];
  registration_status_distribution: {
    confirmed: number;
    cancelled: number;
    waitlisted: number;
    interested: number;
  };
  daily_activity_trend: Array<{
    date: string;
    daily_spend: number;
    cumulative_spend: number;
    impressions: number;
    clicks: number;
    sessions: number;
    reg_starts: number;
  }>;
  data_quality: {
    duplicate_activity_ids_removed: number;
    duplicate_history_ids_removed: number;
    duplicate_checkin_event_ids_removed: number;
    denied_checkins_excluded: number;
    pending_checkins_excluded: number;
    non_external_records_excluded: number;
    total_admission_events_admitted_verified: number;
  };
}

/**
 * Deterministic Analytical Calculation Engine for CampusFest Attendee Growth.
 * Adheres strictly to the 10 Critical Data Rules:
 * - Stable ID joins only
 * - Idempotent deduplication (activity_id, history_id, event_id)
 * - Point-in-time state evaluation with <= cutoffTimestamp
 * - Strict admitted + verified gate
 * - Filter person_type = external
 * - Count distinct person_id, not checkin events
 * - First-touch attribution via People.first_campaign_id
 * - Never add daily reported reach as unique users
 * - Asia/Kolkata EOD cutoff
 * - Zero temporal outcome leakage
 */
export function calculateHistoricalMetrics(selectedDateStr: string = '2025-04-20'): HistoricalAnalysisResult {
  // Normalize date string (YYYY-MM-DD)
  const dateOnly = selectedDateStr.slice(0, 10);
  const cutoffTimestamp = `${dateOnly}T23:59:59.999`;

  const sheets = (rawDataStore as any).sheets;

  const rawPeople: any[] = sheets['People'].rows;
  const rawCampaigns: any[] = sheets['Campaigns'].rows;
  const rawDailyMarketing: any[] = sheets['Daily Marketing'].rows;
  const rawRegistrations: any[] = sheets['Registrations'].rows;
  const rawRegistrationHistory: any[] = sheets['Registration History'].rows;
  const rawCheckins: any[] = sheets['Check-ins'].rows;
  const rawTargets: any[] = sheets['Targets'].rows;

  // 1. Filter People: external people known on or before cutoff
  // Map of person_id -> Person object
  const peopleMap = new Map<string, any>();
  const externalPeopleSet = new Set<string>();

  rawPeople.forEach((p) => {
    peopleMap.set(p.person_id, p);
    if (p.person_type === 'external') {
      const firstSeen = p.first_seen_at || '';
      if (firstSeen <= cutoffTimestamp) {
        externalPeopleSet.add(p.person_id);
      }
    }
  });

  const identifiedExternalPeople = externalPeopleSet.size;

  // 2. Filter & Deduplicate Daily Marketing (Rule 2 & 8)
  const seenActivityIds = new Set<string>();
  let duplicateActivityCount = 0;
  const eligibleDailyMarketing: any[] = [];

  rawDailyMarketing.forEach((dm) => {
    const actDate = (dm.activity_date || '').slice(0, 10);
    if (actDate <= dateOnly) {
      if (seenActivityIds.has(dm.activity_id)) {
        duplicateActivityCount++;
      } else {
        seenActivityIds.add(dm.activity_id);
        eligibleDailyMarketing.push(dm);
      }
    }
  });

  let totalSpend = 0;
  let totalImpressions = 0;
  let totalClicks = 0;
  let totalSessions = 0;
  let totalRegStarts = 0;
  let totalReportedReachSum = 0;

  // Campaign-level daily marketing accumulators
  const campaignDMAgg = new Map<string, {
    spend: number;
    impressions: number;
    clicks: number;
    reachSum: number;
    sessions: number;
    regStarts: number;
  }>();

  // Daily time series accumulator
  const dailyDateMap = new Map<string, {
    spend: number;
    impressions: number;
    clicks: number;
    sessions: number;
    regStarts: number;
  }>();

  eligibleDailyMarketing.forEach((dm) => {
    const spend = Number(dm.marketing_spend_inr) || 0;
    const imp = Number(dm.impressions) || 0;
    const clk = Number(dm.clicks) || 0;
    const rch = Number(dm.reported_reach) || 0;
    const sess = Number(dm.landing_page_sessions) || 0;
    const rstarts = Number(dm.registration_starts) || 0;

    totalSpend += spend;
    totalImpressions += imp;
    totalClicks += clk;
    totalReportedReachSum += rch;
    totalSessions += sess;
    totalRegStarts += rstarts;

    const cId = dm.campaign_id;
    if (!campaignDMAgg.has(cId)) {
      campaignDMAgg.set(cId, { spend: 0, impressions: 0, clicks: 0, reachSum: 0, sessions: 0, regStarts: 0 });
    }
    const cAgg = campaignDMAgg.get(cId)!;
    cAgg.spend += spend;
    cAgg.impressions += imp;
    cAgg.clicks += clk;
    cAgg.reachSum += rch;
    cAgg.sessions += sess;
    cAgg.regStarts += rstarts;

    const d = (dm.activity_date || '').slice(0, 10);
    if (!dailyDateMap.has(d)) {
      dailyDateMap.set(d, { spend: 0, impressions: 0, clicks: 0, sessions: 0, regStarts: 0 });
    }
    const dAgg = dailyDateMap.get(d)!;
    dAgg.spend += spend;
    dAgg.impressions += imp;
    dAgg.clicks += clk;
    dAgg.sessions += sess;
    dAgg.regStarts += rstarts;
  });

  // 3. Filter Registrations: external registrations created at or before cutoff
  const eligibleExternalRegIds = new Set<string>();
  const regToCampaignMap = new Map<string, string>();
  const regToPersonMap = new Map<string, string>();

  rawRegistrations.forEach((r) => {
    const regAt = r.registered_at || '';
    if (regAt <= cutoffTimestamp) {
      const person = peopleMap.get(r.person_id);
      if (person && person.person_type === 'external') {
        eligibleExternalRegIds.add(r.registration_id);
        regToCampaignMap.set(r.registration_id, r.campaign_id || '');
        regToPersonMap.set(r.registration_id, r.person_id);
      }
    }
  });

  const externalRegistrationsCount = eligibleExternalRegIds.size;

  // 4. Registration History: Deduplicate history_id & resolve latest status <= cutoffTimestamp (Rule 3)
  const seenHistoryIds = new Set<string>();
  let duplicateHistoryCount = 0;
  const eligibleHistoryRows: any[] = [];

  rawRegistrationHistory.forEach((h) => {
    const effAt = h.effective_at || '';
    if (effAt <= cutoffTimestamp) {
      if (seenHistoryIds.has(h.history_id)) {
        duplicateHistoryCount++;
      } else {
        seenHistoryIds.add(h.history_id);
        eligibleHistoryRows.push(h);
      }
    }
  });

  // Group by registration_id and take record with latest effective_at (tiebreaker history_id)
  eligibleHistoryRows.sort((a, b) => {
    const timeA = a.effective_at || '';
    const timeB = b.effective_at || '';
    if (timeA !== timeB) return timeA.localeCompare(timeB);
    return (a.history_id || '').localeCompare(b.history_id || '');
  });

  const latestStatusPerReg = new Map<string, string>();
  eligibleHistoryRows.forEach((h) => {
    // Only track status for external registrations that exist as of cutoff
    if (eligibleExternalRegIds.has(h.registration_id)) {
      latestStatusPerReg.set(h.registration_id, h.status);
    }
  });

  let confirmedCount = 0;
  let cancelledCount = 0;
  let waitlistedCount = 0;
  let interestedCount = 0;

  latestStatusPerReg.forEach((status) => {
    if (status === 'confirmed') confirmedCount++;
    else if (status === 'cancelled') cancelledCount++;
    else if (status === 'waitlisted') waitlistedCount++;
    else if (status === 'interested') interestedCount++;
  });

  // 5. Check-ins: Deduplicate event_id, filter admitted + verified, filter external, count unique person_id (Rules 4, 5, 6)
  const seenEventIds = new Set<string>();
  let duplicateEventCount = 0;
  let deniedCount = 0;
  let pendingCount = 0;
  let nonExternalCheckinCount = 0;

  const verifiedExternalAttendees = new Set<string>();
  const attendeeFirstTouchSource = new Map<string, string>();
  const attendeeFirstCampaign = new Map<string, string>();
  let totalAdmittedVerifiedEvents = 0;

  rawCheckins.forEach((ci) => {
    const occAt = ci.occurred_at || '';
    if (occAt <= cutoffTimestamp) {
      if (seenEventIds.has(ci.event_id)) {
        duplicateEventCount++;
      } else {
        seenEventIds.add(ci.event_id);

        const person = peopleMap.get(ci.person_id);
        const isExternal = person && person.person_type === 'external';

        if (!isExternal) {
          nonExternalCheckinCount++;
          return;
        }

        if (ci.result === 'denied') {
          deniedCount++;
          return;
        }

        if (ci.result === 'pending' || ci.verification !== 'verified') {
          pendingCount++;
          return;
        }

        if (ci.result === 'admitted' && ci.verification === 'verified') {
          totalAdmittedVerifiedEvents++;
          verifiedExternalAttendees.add(ci.person_id);
          attendeeFirstTouchSource.set(ci.person_id, person.first_touch_source || '');
          attendeeFirstCampaign.set(ci.person_id, person.first_campaign_id || '');
        }
      }
    }
  });

  const uniqueVerifiedExternalVisitors = verifiedExternalAttendees.size;

  let campaignAttributedVisitors = 0;
  let walkInVisitors = 0;

  verifiedExternalAttendees.forEach((personId) => {
    const firstCamp = attendeeFirstCampaign.get(personId);
    const firstSource = attendeeFirstTouchSource.get(personId);
    if (firstCamp && firstCamp.trim() !== '') {
      campaignAttributedVisitors++;
    } else if (firstSource === 'walk_in' || !firstCamp) {
      walkInVisitors++;
    } else {
      campaignAttributedVisitors++;
    }
  });

  // 6. Active Target Resolution as of cutoffTimestamp (Rule 3)
  const sortedTargets = [...rawTargets].sort((a, b) => (a.effective_at || '').localeCompare(b.effective_at || ''));
  let activeTargetRaw = sortedTargets[0];
  sortedTargets.forEach((t) => {
    if ((t.effective_at || '') <= cutoffTimestamp) {
      activeTargetRaw = t;
    }
  });

  const activeTarget: TargetAttainment = {
    target_version: activeTargetRaw.target_version,
    effective_at: activeTargetRaw.effective_at,
    people_goal: Number(activeTargetRaw.identified_external_people_goal),
    registration_goal: Number(activeTargetRaw.registration_goal),
    attendee_goal: Number(activeTargetRaw.unique_external_visitors_goal),
    budget_inr: Number(activeTargetRaw.marketing_budget_inr),
    people_attainment_pct: Number(((identifiedExternalPeople / Number(activeTargetRaw.identified_external_people_goal)) * 100).toFixed(1)),
    registration_attainment_pct: Number(((externalRegistrationsCount / Number(activeTargetRaw.registration_goal)) * 100).toFixed(1)),
    attendee_attainment_pct: Number(((uniqueVerifiedExternalVisitors / Number(activeTargetRaw.unique_external_visitors_goal)) * 100).toFixed(1)),
    budget_utilization_pct: Number(((totalSpend / Number(activeTargetRaw.marketing_budget_inr)) * 100).toFixed(1)),
    remaining_budget_inr: Number(activeTargetRaw.marketing_budget_inr) - totalSpend,
  };

  // 7. Campaign-Level Metrics Breakdown
  // Map of campaign_id -> attendee count
  const campaignAttendeeCounts = new Map<string, number>();
  verifiedExternalAttendees.forEach((personId) => {
    const cId = attendeeFirstCampaign.get(personId);
    if (cId) {
      campaignAttendeeCounts.set(cId, (campaignAttendeeCounts.get(cId) || 0) + 1);
    }
  });

  // Map of campaign_id -> confirmed reg count
  const campaignConfirmedRegCounts = new Map<string, number>();
  latestStatusPerReg.forEach((status, regId) => {
    if (status === 'confirmed') {
      const personId = regToPersonMap.get(regId);
      const person = personId ? peopleMap.get(personId) : null;
      const cId = person ? person.first_campaign_id : regToCampaignMap.get(regId);
      if (cId) {
        campaignConfirmedRegCounts.set(cId, (campaignConfirmedRegCounts.get(cId) || 0) + 1);
      }
    }
  });

  // Map of campaign_id -> leads count
  const campaignLeadsCounts = new Map<string, number>();
  externalPeopleSet.forEach((personId) => {
    const person = peopleMap.get(personId);
    if (person && person.first_campaign_id) {
      const cId = person.first_campaign_id;
      campaignLeadsCounts.set(cId, (campaignLeadsCounts.get(cId) || 0) + 1);
    }
  });

  // Map of campaign_id -> total registrations created count
  const campaignRegCreatedCounts = new Map<string, number>();
  eligibleExternalRegIds.forEach((regId) => {
    const personId = regToPersonMap.get(regId);
    const person = personId ? peopleMap.get(personId) : null;
    const cId = person ? person.first_campaign_id : regToCampaignMap.get(regId);
    if (cId) {
      campaignRegCreatedCounts.set(cId, (campaignRegCreatedCounts.get(cId) || 0) + 1);
    }
  });

  const campaignsResult: CampaignMetrics[] = rawCampaigns.map((camp) => {
    const cId = camp.campaign_id;
    const dmAgg = campaignDMAgg.get(cId) || { spend: 0, impressions: 0, clicks: 0, reachSum: 0, sessions: 0, regStarts: 0 };
    const leads = campaignLeadsCounts.get(cId) || 0;
    const regCreated = campaignRegCreatedCounts.get(cId) || 0;
    const confReg = campaignConfirmedRegCounts.get(cId) || 0;
    const att = campaignAttendeeCounts.get(cId) || 0;

    const ctr = dmAgg.impressions > 0 ? Number(((dmAgg.clicks / dmAgg.impressions) * 100).toFixed(2)) : 0;
    const cpc = dmAgg.clicks > 0 ? Number((dmAgg.spend / dmAgg.clicks).toFixed(2)) : 0;
    const cac = att > 0 ? Number((dmAgg.spend / att).toFixed(2)) : 0;
    const showUp = confReg > 0 ? Number(((att / confReg) * 100).toFixed(2)) : 0;
    const noShow = showUp > 0 ? Number((100 - showUp).toFixed(2)) : 0;

    let status: CampaignMetrics['status'] = 'optimize';
    if (cac > 0 && cac <= 110 && showUp >= 80) status = 'scale';
    else if (cac > 250 || (showUp > 0 && showUp < 65)) status = 'deprioritize';

    return {
      id: cId,
      name: camp.campaign_name,
      channel: camp.channel,
      owner_name: camp.owner_name,
      target_audience: camp.target_audience,
      objective: camp.objective,
      impressions: dmAgg.impressions,
      clicks: dmAgg.clicks,
      reported_reach_sum: dmAgg.reachSum,
      landing_page_sessions: dmAgg.sessions,
      registration_starts: dmAgg.regStarts,
      spend_inr: dmAgg.spend,
      leads_acquired: leads,
      registrations_created: regCreated,
      confirmed_registrations: confReg,
      verified_attendees: att,
      ctr,
      cpc,
      cac_attendee: cac,
      show_up_rate: showUp,
      no_show_rate: noShow,
      status,
    };
  });

  // Append Walk-ins
  campaignsResult.push({
    id: 'WALK_IN',
    name: 'Venue Gate Direct (Walk-ins)',
    channel: 'walk_in',
    owner_name: 'Venue Operations',
    target_audience: 'Transit & campus walk-ins',
    objective: 'Direct gate admission for peers & accompanied visitors',
    impressions: 0,
    clicks: 0,
    reported_reach_sum: 0,
    landing_page_sessions: 0,
    registration_starts: 0,
    spend_inr: 0,
    leads_acquired: walkInVisitors,
    registrations_created: 0,
    confirmed_registrations: 0,
    verified_attendees: walkInVisitors,
    ctr: 0,
    cpc: 0,
    cac_attendee: 0,
    show_up_rate: 100,
    no_show_rate: 0,
    status: 'organic',
  });

  // 8. Funnel Conversion Calculation
  const funnel: FunnelStageMetric[] = [
    {
      stage: 'Platform Impressions',
      volume: totalImpressions,
      conversion_from_prev: 100,
      dropoff_rate: 0,
      note: 'Reported impression events across digital channels',
    },
    {
      stage: 'Ad Clicks',
      volume: totalClicks,
      conversion_from_prev: totalImpressions > 0 ? Number(((totalClicks / totalImpressions) * 100).toFixed(2)) : 0,
      dropoff_rate: totalImpressions > 0 ? Number(((1 - totalClicks / totalImpressions) * 100).toFixed(2)) : 0,
      note: 'Direct ad click-through actions',
    },
    {
      stage: 'Landing Page Sessions',
      volume: totalSessions,
      conversion_from_prev: totalClicks > 0 ? Number(((totalSessions / totalClicks) * 100).toFixed(2)) : 0,
      dropoff_rate: totalClicks > 0 ? Number(((1 - totalSessions / totalClicks) * 100).toFixed(2)) : 0,
      note: 'Website sessions (anonymous and identified traffic)',
    },
    {
      stage: 'Identified External People',
      volume: identifiedExternalPeople,
      conversion_from_prev: totalSessions > 0 ? Number(((identifiedExternalPeople / totalSessions) * 100).toFixed(2)) : 0,
      dropoff_rate: totalSessions > 0 ? Number(((1 - identifiedExternalPeople / totalSessions) * 100).toFixed(2)) : 0,
      note: `Unique external leads (Target: ${activeTarget.people_goal.toLocaleString()})`,
    },
    {
      stage: 'External Registrations Created',
      volume: externalRegistrationsCount,
      conversion_from_prev: identifiedExternalPeople > 0 ? Number(((externalRegistrationsCount / identifiedExternalPeople) * 100).toFixed(2)) : 0,
      dropoff_rate: identifiedExternalPeople > 0 ? Number(((1 - externalRegistrationsCount / identifiedExternalPeople) * 100).toFixed(2)) : 0,
      note: `Completed forms (Target: ${activeTarget.registration_goal.toLocaleString()})`,
    },
    {
      stage: 'Confirmed Registrations',
      volume: confirmedCount,
      conversion_from_prev: externalRegistrationsCount > 0 ? Number(((confirmedCount / externalRegistrationsCount) * 100).toFixed(2)) : 0,
      dropoff_rate: externalRegistrationsCount > 0 ? Number(((1 - confirmedCount / externalRegistrationsCount) * 100).toFixed(2)) : 0,
      note: 'Latest state is confirmed at end of selected day',
    },
    {
      stage: 'Verified Physical Attendees',
      volume: uniqueVerifiedExternalVisitors,
      conversion_from_prev: confirmedCount > 0 ? Number(((uniqueVerifiedExternalVisitors / confirmedCount) * 100).toFixed(2)) : 0,
      dropoff_rate: confirmedCount > 0 ? Number(((1 - uniqueVerifiedExternalVisitors / confirmedCount) * 100).toFixed(2)) : 0,
      note: `Admitted + verified humans (Target: ${activeTarget.attendee_goal.toLocaleString()})`,
    },
  ];

  // 9. Daily Activity Trend
  const sortedDates = Array.from(dailyDateMap.keys()).sort();
  let runningSpend = 0;
  const daily_activity_trend = sortedDates.map((d) => {
    const val = dailyDateMap.get(d)!;
    runningSpend += val.spend;
    return {
      date: d,
      daily_spend: val.spend,
      cumulative_spend: runningSpend,
      impressions: val.impressions,
      clicks: val.clicks,
      sessions: val.sessions,
      reg_starts: val.regStarts,
    };
  });

  const blendedCAC = uniqueVerifiedExternalVisitors > 0
    ? Number((totalSpend / uniqueVerifiedExternalVisitors).toFixed(2))
    : 0;

  const showUpRate = confirmedCount > 0
    ? Number(((campaignAttributedVisitors / confirmedCount) * 100).toFixed(2))
    : 0;

  return {
    asOfDate: dateOnly,
    cutoffTimestamp,
    kpis: {
      identified_external_people: identifiedExternalPeople,
      external_registrations: externalRegistrationsCount,
      confirmed_external_registrations: confirmedCount,
      cancelled_external_registrations: cancelledCount,
      waitlisted_external_registrations: waitlistedCount,
      interested_external_registrations: interestedCount,
      unique_verified_external_visitors: uniqueVerifiedExternalVisitors,
      campaign_attributed_visitors: campaignAttributedVisitors,
      walk_in_visitors: walkInVisitors,
      marketing_expenditure_inr: totalSpend,
      cost_per_verified_visitor: blendedCAC,
      impressions: totalImpressions,
      clicks: totalClicks,
      landing_page_sessions: totalSessions,
      registration_starts: totalRegStarts,
      reported_reach_sum: totalReportedReachSum,
      show_up_rate: showUpRate,
      no_show_rate: Number((100 - showUpRate).toFixed(2)),
      active_target: activeTarget,
    },
    campaigns: campaignsResult,
    funnel,
    registration_status_distribution: {
      confirmed: confirmedCount,
      cancelled: cancelledCount,
      waitlisted: waitlistedCount,
      interested: interestedCount,
    },
    daily_activity_trend,
    data_quality: {
      duplicate_activity_ids_removed: duplicateActivityCount,
      duplicate_history_ids_removed: duplicateHistoryCount,
      duplicate_checkin_event_ids_removed: duplicateEventCount,
      denied_checkins_excluded: deniedCount,
      pending_checkins_excluded: pendingCount,
      non_external_records_excluded: nonExternalCheckinCount,
      total_admission_events_admitted_verified: totalAdmittedVerifiedEvents,
    },
  };
}

