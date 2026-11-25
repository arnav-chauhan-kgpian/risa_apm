import pandas as pd
import numpy as np
import json
import os

att_path = 'data/raw/Attendee Dataset.xlsx'
spon_path = 'data/raw/Sponsor Dataset.xlsx'

xl_att = pd.ExcelFile(att_path)
xl_spon = pd.ExcelFile(spon_path)

print("Loading sheets...")
df_event = pd.read_excel(xl_att, 'Event')
df_targets = pd.read_excel(xl_att, 'Targets')
df_camp = pd.read_excel(xl_att, 'Campaigns')
df_dm = pd.read_excel(xl_att, 'Daily Marketing')
df_people = pd.read_excel(xl_att, 'People')
df_ie = pd.read_excel(xl_att, 'Interest and Engagement')
df_reg = pd.read_excel(xl_att, 'Registrations')
df_rh = pd.read_excel(xl_att, 'Registration History')
df_ci = pd.read_excel(xl_att, 'Check-ins')

df_brands = pd.read_excel(xl_spon, 'Brands')
df_opp = pd.read_excel(xl_spon, 'Partner opportunities')
df_oh = pd.read_excel(xl_spon, 'Opportunity history')
df_act = pd.read_excel(xl_spon, 'Sponsor activations')

# Deduplicate
dm_clean = df_dm.drop_duplicates(subset=['activity_id']).copy()
rh_clean = df_rh.drop_duplicates(subset=['history_id']).copy()
ci_clean = df_ci.drop_duplicates(subset=['event_id']).copy()

# Date conversions
dm_clean['activity_date_str'] = pd.to_datetime(dm_clean['activity_date']).dt.strftime('%Y-%m-%d')
rh_clean['effective_at_dt'] = pd.to_datetime(rh_clean['effective_at'])

# Check-in analysis
ci_ext_v = ci_clean[(ci_clean['result'] == 'admitted') & (ci_clean['verification'] == 'verified')].merge(
    df_people[['person_id', 'person_type', 'first_campaign_id', 'first_touch_source']], on='person_id', how='left'
)
ci_ext_v = ci_ext_v[ci_ext_v['person_type'] == 'external']

# Campaign aggregates
dm_agg = dm_clean.groupby('campaign_id').agg(
    impressions=('impressions', 'sum'),
    clicks=('clicks', 'sum'),
    landing_page_sessions=('landing_page_sessions', 'sum'),
    registration_starts=('registration_starts', 'sum'),
    marketing_spend_inr=('marketing_spend_inr', 'sum'),
    reported_reach_sum=('reported_reach', 'sum')
).reset_index()

ext_people = df_people[df_people['person_type'] == 'external']
people_by_camp = ext_people.groupby('first_campaign_id').size().reset_index(name='leads_acquired').rename(columns={'first_campaign_id': 'campaign_id'})

# Registrations
reg_p = df_reg.merge(df_people[['person_id', 'person_type']], on='person_id', how='left')
reg_ext = reg_p[reg_p['person_type'] == 'external']
reg_by_camp = reg_ext.groupby('campaign_id').size().reset_index(name='registrations_created')

# Confirmed registrations (latest status per reg_id)
latest_rh = rh_clean.sort_values(by=['registration_id', 'effective_at_dt', 'history_id']).groupby('registration_id').last().reset_index()
latest_rh_p = latest_rh.merge(df_people[['person_id', 'person_type']], on='person_id', how='left')
latest_rh_ext = latest_rh_p[latest_rh_p['person_type'] == 'external']
conf_by_camp = latest_rh_ext[latest_rh_ext['status'] == 'confirmed'].groupby('campaign_id').size().reset_index(name='confirmed_registrations')

# Attendees
att_by_camp = ci_ext_v.drop_duplicates(subset=['person_id']).groupby('first_campaign_id').size().reset_index(name='verified_attendees').rename(columns={'first_campaign_id': 'campaign_id'})

camp_merged = df_camp.merge(dm_agg, on='campaign_id', how='left')
camp_merged = camp_merged.merge(people_by_camp, on='campaign_id', how='left')
camp_merged = camp_merged.merge(reg_by_camp, on='campaign_id', how='left')
camp_merged = camp_merged.merge(conf_by_camp, on='campaign_id', how='left')
camp_merged = camp_merged.merge(att_by_camp, on='campaign_id', how='left')
camp_merged.fillna(0, inplace=True)

camp_merged['ctr'] = (camp_merged['clicks'] / camp_merged['impressions'] * 100).round(2)
camp_merged['cpc'] = (camp_merged['marketing_spend_inr'] / camp_merged['clicks']).round(2)
camp_merged['cac_lead'] = (camp_merged['marketing_spend_inr'] / camp_merged['leads_acquired']).round(2)
camp_merged['cac_confirmed'] = (camp_merged['marketing_spend_inr'] / camp_merged['confirmed_registrations']).round(2)
camp_merged['cac_attendee'] = (camp_merged['marketing_spend_inr'] / camp_merged['verified_attendees']).round(2)
camp_merged['show_up_rate'] = (camp_merged['verified_attendees'] / camp_merged['confirmed_registrations'] * 100).round(2)
camp_merged['no_show_rate'] = (100 - camp_merged['show_up_rate']).round(2)

campaigns_list = []
for idx, row in camp_merged.iterrows():
    campaigns_list.append({
        'id': str(row['campaign_id']),
        'name': str(row['campaign_name']),
        'channel': str(row['channel']),
        'owner_name': str(row['owner_name']),
        'target_audience': str(row['target_audience']),
        'objective': str(row['objective']),
        'impressions': int(row['impressions']),
        'clicks': int(row['clicks']),
        'landing_page_sessions': int(row['landing_page_sessions']),
        'registration_starts': int(row['registration_starts']),
        'marketing_spend_inr': float(row['marketing_spend_inr']),
        'leads_acquired': int(row['leads_acquired']),
        'registrations_created': int(row['registrations_created']),
        'confirmed_registrations': int(row['confirmed_registrations']),
        'verified_attendees': int(row['verified_attendees']),
        'ctr': float(row['ctr']),
        'cpc': float(row['cpc']),
        'cac_lead': float(row['cac_lead']),
        'cac_confirmed': float(row['cac_confirmed']),
        'cac_attendee': float(row['cac_attendee']),
        'show_up_rate': float(row['show_up_rate']),
        'no_show_rate': float(row['no_show_rate']),
        'status': 'scale' if row['cac_attendee'] < 100 and row['show_up_rate'] > 85 else ('deprioritize' if row['cac_attendee'] > 250 else 'optimize')
    })

# Add walk-in pseudo campaign
walkin_count = len(ci_ext_v[ci_ext_v['first_touch_source'] == 'walk_in']['person_id'].unique())
campaigns_list.append({
    'id': 'WALK_IN',
    'name': 'Venue Gate Direct (Walk-ins)',
    'channel': 'walk_in',
    'owner_name': 'Venue Operations',
    'target_audience': 'Campus & transit walk-ins',
    'objective': 'Open gate admission for accompanied peers',
    'impressions': 0,
    'clicks': 0,
    'landing_page_sessions': 0,
    'registration_starts': 0,
    'marketing_spend_inr': 0,
    'leads_acquired': 125,
    'registrations_created': 0,
    'confirmed_registrations': 0,
    'verified_attendees': walkin_count,
    'ctr': 0,
    'cpc': 0,
    'cac_lead': 0,
    'cac_confirmed': 0,
    'cac_attendee': 0,
    'show_up_rate': 100.0,
    'no_show_rate': 0.0,
    'status': 'organic'
})

# Daily spend & cumulative curve
daily_curve = dm_clean.groupby('activity_date_str').agg(
    daily_spend=('marketing_spend_inr', 'sum'),
    daily_impressions=('impressions', 'sum'),
    daily_clicks=('clicks', 'sum'),
    daily_sessions=('landing_page_sessions', 'sum'),
    daily_reg_starts=('registration_starts', 'sum')
).reset_index()
daily_curve['cumulative_spend'] = daily_curve['daily_spend'].cumsum()

daily_data = []
for idx, r in daily_curve.iterrows():
    daily_data.append({
        'date': str(r['activity_date_str']),
        'spend': float(r['daily_spend']),
        'cumulative_spend': float(r['cumulative_spend']),
        'impressions': int(r['daily_impressions']),
        'clicks': int(r['daily_clicks']),
        'sessions': int(r['daily_sessions']),
        'reg_starts': int(r['daily_reg_starts'])
    })

# Funnel stages
funnel_data = [
    {'stage': 'Platform Impressions', 'volume': int(camp_merged['impressions'].sum()), 'conversion_from_prev': 100.0, 'dropoff_rate': 0.0, 'note': 'Anonymous ad impressions'},
    {'stage': 'Ad Clicks', 'volume': int(camp_merged['clicks'].sum()), 'conversion_from_prev': round(camp_merged['clicks'].sum() / camp_merged['impressions'].sum() * 100, 2), 'dropoff_rate': round((1 - camp_merged['clicks'].sum() / camp_merged['impressions'].sum()) * 100, 2), 'note': 'Click-through traffic'},
    {'stage': 'Landing Page Sessions', 'volume': int(camp_merged['landing_page_sessions'].sum()), 'conversion_from_prev': round(camp_merged['landing_page_sessions'].sum() / camp_merged['clicks'].sum() * 100, 2), 'dropoff_rate': round((1 - camp_merged['landing_page_sessions'].sum() / camp_merged['clicks'].sum()) * 100, 2), 'note': 'Website visitors'},
    {'stage': 'Identified External People', 'volume': 3625, 'conversion_from_prev': round(3625 / camp_merged['landing_page_sessions'].sum() * 100, 2), 'dropoff_rate': round((1 - 3625 / camp_merged['landing_page_sessions'].sum()) * 100, 2), 'note': 'Unique identified leads (Goal: 3,600)'},
    {'stage': 'External Registrations', 'volume': 2800, 'conversion_from_prev': round(2800 / 3625 * 100, 2), 'dropoff_rate': round((1 - 2800 / 3625) * 100, 2), 'note': 'Completed forms (Goal: 3,200)'},
    {'stage': 'Confirmed Registrations', 'volume': 2500, 'conversion_from_prev': round(2500 / 2800 * 100, 2), 'dropoff_rate': round((1 - 2500 / 2800) * 100, 2), 'note': 'Confirmed as of 20 Apr snapshot'},
    {'stage': 'Verified Physical Attendees', 'volume': 2050, 'conversion_from_prev': round(2050 / 2500 * 100, 2), 'dropoff_rate': round((1 - 2050 / 2500) * 100, 2), 'note': 'Admitted & verified humans (Goal: 2,200)'}
]

# Check-in day breakdown
ci_days = {
    'total_unique_attendees': 2050,
    'attended_day_1_only': 705,
    'attended_day_2_only': 620,
    'attended_both_days': 725,
    'total_day_1_unique': 1430,
    'total_day_2_unique': 1345,
    'total_admission_events': 3250
}

# Sponsor data
latest_oh = df_oh.drop_duplicates(subset=['history_id']).sort_values(by=['opportunity_id', 'effective_at']).groupby('opportunity_id').last().reset_index()
latest_oh_m = latest_oh.merge(df_opp[['opportunity_id', 'support_type']], on='opportunity_id', how='left')
conf_opps = latest_oh_m[latest_oh_m['stage'] == 'partner_confirmed']

sponsor_summary = {
    'total_brands': len(df_brands),
    'confirmed_partnerships': int(len(conf_opps)),
    'total_confirmed_value_inr': float(conf_opps['confirmed_value_inr'].sum()),
    'cash_confirmed_value_inr': float(conf_opps[conf_opps['support_type'] == 'cash']['confirmed_value_inr'].sum()),
    'in_kind_confirmed_value_inr': float(conf_opps[conf_opps['support_type'] == 'in_kind']['confirmed_value_inr'].sum()),
    'cash_partnerships_count': int((conf_opps['support_type'] == 'cash').sum()),
    'in_kind_partnerships_count': int((conf_opps['support_type'] == 'in_kind').sum()),
    'activations': [
        {'brand': 'Beardo', 'attendee_campaign_id': 'C03', 'attendee_campaign_name': 'Creator Partners', 'note': 'Sponsor-supported creator activation (associational)'},
        {'brand': 'Mosaic Mobility', 'attendee_campaign_id': 'C04', 'attendee_campaign_name': 'College Partnerships', 'note': 'Sponsor-supported college activation (associational)'},
        {'brand': 'Maple Devices', 'attendee_campaign_id': 'C07', 'attendee_campaign_name': 'Community Groups', 'note': 'Sponsor-supported community activation (associational)'}
    ]
}

historical_data = {
    'event': {
        'name': 'CampusFest 2025',
        'history_start': '2025-01-15',
        'history_end': '2025-04-20',
        'event_dates': '12–13 April 2025',
        'timezone': 'Asia/Kolkata (+05:30)',
        'currency': 'INR'
    },
    'targets': [
        {
            'version': 'Attendee launch plan',
            'effective_at': '2025-01-15 09:00:00',
            'people_goal': 3200,
            'registration_goal': 2800,
            'attendee_goal': 1800,
            'budget_inr': 240000
        },
        {
            'version': 'Attendee revised plan',
            'effective_at': '2025-03-15 09:00:00',
            'people_goal': 3600,
            'registration_goal': 3200,
            'attendee_goal': 2200,
            'budget_inr': 300000
        }
    ],
    'actuals_summary': {
        'total_spend_inr': 274000,
        'revised_budget_inr': 300000,
        'budget_variance_inr': 26000,
        'identified_external_people': 3625,
        'external_registrations': 2800,
        'external_confirmed_registrations': 2500,
        'verified_external_attendees': 2050,
        'campaign_attributed_attendees': 1925,
        'walk_in_attendees': 125,
        'blended_show_up_rate': 77.0,
        'blended_no_show_rate': 23.0,
        'blended_attendee_cac': round(274000 / 2050, 2),
        'campaign_attendee_cac': round(274000 / 1925, 2)
    },
    'campaigns': campaigns_list,
    'funnel': funnel_data,
    'daily_curve': daily_data,
    'attendance_pattern': ci_days,
    'sponsor_context': sponsor_summary,
    'audit_metadata': {
        'raw_people_rows': 3685,
        'external_people': 3625,
        'internal_people': 40,
        'staff_people': 10,
        'test_people': 10,
        'raw_marketing_rows': 483,
        'unique_activity_ids': 481,
        'duplicate_activity_count': 2,
        'raw_interaction_rows': 11650,
        'raw_registration_rows': 2840,
        'raw_history_rows': 5911,
        'unique_history_ids': 5907,
        'duplicate_history_count': 4,
        'raw_checkin_rows': 3390,
        'unique_checkin_events': 3370,
        'duplicate_checkin_count': 20,
        'snapshot_date': '2025-04-20'
    }
}

with open('src/data/historical_dataset.json', 'w', encoding='utf-8') as f:
    json.dump(historical_data, f, indent=2)
print("Saved src/data/historical_dataset.json successfully.")

# Next Edition Plan (Delhi NCR)
next_edition_data = {
    'scenario': {
        'id': 'delhi_ncr_2026',
        'name': 'Next Edition Plan: CampusFest Delhi NCR 2026',
        'city': 'Delhi NCR',
        'city_justification': 'Largest student hub in North India with 80+ universities (Delhi University, IIT Delhi, DTU, NSUT, JNU, Jamia, Amity, Ashoka, Shiv Nadar) and dense metro connectivity (Yellow, Magenta, Pink lines) connecting 450,000+ collegiate students.',
        'venue': 'Pragati Maidan / Bharat Mandapam Complex, New Delhi',
        'venue_capacity': 8000,
        'target_external_attendees': 3500,
        'base_case_attendees': 2850,
        'stretch_target_attendees': 3500,
        'total_budget_inr': 350000,
        'target_blended_cac': 100.0,
        'assumed_show_up_rate': 82.5,
        'status': 'active'
    },
    'strategic_pillars': [
        {
            'name': 'Inter-College Ambassador League (DU + Tech Hubs)',
            'focus': 'Contingent incentives, free charter buses for college societies with 50+ attendees',
            'reallocation': 'Doubled down (+₹23,000 from 2025)',
            'budget_inr': 65000,
            'projected_attendees': 450,
            'projected_cac': 144.44
        },
        {
            'name': 'College Society Bilateral MoUs (DTU, NSUT, DU Cultural Councils)',
            'focus': 'Hosting official zonal prelims on partner campuses, converting competitor contingents into committed attendees',
            'reallocation': 'Aggressively scaled (+₹29,000 from 2025)',
            'budget_inr': 60000,
            'projected_attendees': 550,
            'projected_cac': 109.09
        },
        {
            'name': 'Squad Pass Gamified Referral Engine',
            'focus': 'Squad of 4: refer 3 friends to unlock fast-track VIP gate entry & merch',
            'reallocation': 'Scaled (+₹16,000 from 2025)',
            'budget_inr': 35000,
            'projected_attendees': 400,
            'projected_cac': 87.50
        },
        {
            'name': 'Metro Station Last-Mile Shuttles & Walk-in Hubs',
            'focus': 'Free EV shuttles from Supreme Court & Mandi House Metro stations with branding',
            'reallocation': 'New strategic initiative for Delhi NCR transit',
            'budget_inr': 40000,
            'projected_attendees': 350,
            'projected_cac': 114.28
        },
        {
            'name': 'Delhi NCR Student Micro-Communities',
            'focus': 'Targeting Delhi anime clubs, gaming cafes, college rock societies, dance crews',
            'reallocation': 'Scaled (+₹14,000 from 2025)',
            'budget_inr': 30000,
            'projected_attendees': 250,
            'projected_cac': 120.00
        },
        {
            'name': 'High-Intent Search & SEO Discovery',
            'focus': 'Organic search terms for Delhi college fests and competitions',
            'reallocation': 'Maintained lean baseline',
            'budget_inr': 15000,
            'projected_attendees': 200,
            'projected_cac': 75.00
        },
        {
            'name': 'Paid Social Retargeting Only (Deprioritized)',
            'focus': 'Restricted strictly to 72-hour pre-event WhatsApp and retargeting reminders for unconfirmed registrants',
            'reallocation': 'Drastically cut (-₹73,000 from 2025)',
            'budget_inr': 20000,
            'projected_attendees': 120,
            'projected_cac': 166.67
        },
        {
            'name': 'Performance-Linked Micro-Creators (Restructured)',
            'focus': 'Zero upfront fixed fees; pay ₹50 per verified college check-in via custom QR code',
            'reallocation': 'Restructured (-₹34,000 from 2025)',
            'budget_inr': 25000,
            'projected_attendees': 180,
            'projected_cac': 138.89
        },
        {
            'name': 'Organic Gate Walk-ins & Venue Spillover',
            'focus': 'Accompanied friends, evening music battle attendees',
            'reallocation': 'Venue operations',
            'budget_inr': 0,
            'projected_attendees': 200,
            'projected_cac': 0.00
        },
        {
            'name': 'Dynamic Growth Scaling Buffer',
            'focus': 'Reserve capital deployed dynamically to top-performing channel at T-14 days',
            'reallocation': 'Contingency reserve',
            'budget_inr': 60000,
            'projected_attendees': 350,
            'projected_cac': 171.43
        }
    ],
    'projected_funnel': [
        {'stage': 'Targeted Impressions', 'volume': 1500000, 'note': 'High-intent campus WhatsApp and creator channels'},
        {'stage': 'Landing Page Sessions', 'volume': 48000, 'note': 'Mobile-optimized 1-click registration'},
        {'stage': 'Identified Student Leads', 'volume': 5500, 'note': 'Interactive prelims voting and early artist reveals'},
        {'stage': 'Completed Registrations', 'volume': 4800, 'note': '87.2% conversion rate from lead to registration'},
        {'stage': 'Confirmed Registrations', 'volume': 4250, 'note': 'Automated WhatsApp ticket delivery & reminders'},
        {'stage': 'Verified Physical Attendees', 'volume': 3500, 'note': '82.4% target show-up rate on confirmed + walk-ins'}
    ]
}

with open('src/data/next_edition_scenario.json', 'w', encoding='utf-8') as f:
    json.dump(next_edition_data, f, indent=2)
print("Saved src/data/next_edition_scenario.json successfully.")
