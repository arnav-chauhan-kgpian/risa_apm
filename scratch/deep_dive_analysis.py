import pandas as pd
import numpy as np

att_file = 'data/raw/Attendee Dataset.xlsx'
spon_file = 'data/raw/Sponsor Dataset.xlsx'

xl_att = pd.ExcelFile(att_file)
dfs_att = {s: pd.read_excel(xl_att, sheet_name=s) for s in xl_att.sheet_names}

df_people = dfs_att['People']
df_dm = dfs_att['Daily Marketing'].drop_duplicates(subset=['activity_id'])
df_ie = dfs_att['Interest and Engagement']
df_reg = dfs_att['Registrations']
df_rh = dfs_att['Registration History'].drop_duplicates(subset=['history_id'])
df_ci = dfs_att['Check-ins'].drop_duplicates(subset=['event_id'])
df_camp = dfs_att['Campaigns']
df_targets = dfs_att['Targets']

print("=================== CAMPAIGNS SUMMARY ===================")
# Aggregate Daily Marketing by campaign_id
dm_summary = df_dm.groupby('campaign_id').agg(
    impressions=('impressions', 'sum'),
    clicks=('clicks', 'sum'),
    reported_reach_sum=('reported_reach', 'sum'),
    landing_page_sessions=('landing_page_sessions', 'sum'),
    registration_starts=('registration_starts', 'sum'),
    marketing_spend_inr=('marketing_spend_inr', 'sum')
).reset_index()

# People by first_campaign_id (external only)
ext_people = df_people[df_people['person_type'] == 'external']
people_by_camp = ext_people.groupby('first_campaign_id').agg(
    external_people_acquired=('person_id', 'count')
).reset_index().rename(columns={'first_campaign_id': 'campaign_id'})

# Registrations by campaign_id (external only)
reg_ext = df_reg.merge(df_people[['person_id', 'person_type']], on='person_id', how='left')
reg_ext = reg_ext[reg_ext['person_type'] == 'external']
reg_by_camp = reg_ext.groupby('campaign_id').agg(
    external_registrations=('registration_id', 'count')
).reset_index()

# Confirmed registrations as of snapshot by campaign_id
df_rh_sorted = df_rh.sort_values(by=['registration_id', 'effective_at', 'history_id'])
latest_rh = df_rh_sorted.groupby('registration_id').last().reset_index()
latest_rh_ext = latest_rh.merge(df_people[['person_id', 'person_type']], on='person_id', how='left')
latest_rh_ext = latest_rh_ext[latest_rh_ext['person_type'] == 'external']
conf_reg_by_camp = latest_rh_ext[latest_rh_ext['status'] == 'confirmed'].groupby('campaign_id').agg(
    external_confirmed_reg=('registration_id', 'count')
).reset_index()

# Attendees by first_campaign_id
ci_ext_verified = df_ci[(df_ci['result'] == 'admitted') & (df_ci['verification'] == 'verified')].merge(
    df_people[['person_id', 'person_type', 'first_campaign_id']], on='person_id', how='left'
)
ci_ext_verified = ci_ext_verified[ci_ext_verified['person_type'] == 'external']
att_by_camp = ci_ext_verified.drop_duplicates(subset=['person_id']).groupby('first_campaign_id').agg(
    verified_attendees=('person_id', 'count')
).reset_index().rename(columns={'first_campaign_id': 'campaign_id'})

# Merge everything with Campaigns
camp_perf = df_camp.merge(dm_summary, on='campaign_id', how='left')
camp_perf = camp_perf.merge(people_by_camp, on='campaign_id', how='left')
camp_perf = camp_perf.merge(reg_by_camp, on='campaign_id', how='left')
camp_perf = camp_perf.merge(conf_reg_by_camp, on='campaign_id', how='left')
camp_perf = camp_perf.merge(att_by_camp, on='campaign_id', how='left')

camp_perf.fillna(0, inplace=True)
camp_perf['CTR'] = (camp_perf['clicks'] / camp_perf['impressions'] * 100).round(2)
camp_perf['CPC'] = (camp_perf['marketing_spend_inr'] / camp_perf['clicks']).round(2)
camp_perf['CAC_confirmed'] = (camp_perf['marketing_spend_inr'] / camp_perf['external_confirmed_reg']).replace(np.inf, 0).round(2)
camp_perf['CAC_attendee'] = (camp_perf['marketing_spend_inr'] / camp_perf['verified_attendees']).replace(np.inf, 0).round(2)
camp_perf['reg_to_attend_rate'] = (camp_perf['verified_attendees'] / camp_perf['external_confirmed_reg'] * 100).round(2)

cols_to_print = ['campaign_id', 'campaign_name', 'channel', 'owner_name', 'marketing_spend_inr', 'impressions', 'clicks', 'landing_page_sessions', 'external_people_acquired', 'external_confirmed_reg', 'verified_attendees', 'CAC_attendee', 'reg_to_attend_rate']
print(camp_perf[cols_to_print].to_string())

print("\nTotal Marketing Spend across all campaigns:", camp_perf['marketing_spend_inr'].sum())
print("Total External People Acquired across campaigns:", camp_perf['external_people_acquired'].sum())
print("Total External Confirmed Reg across campaigns:", camp_perf['external_confirmed_reg'].sum())
print("Total Verified Attendees across campaigns:", camp_perf['verified_attendees'].sum())

print("\n=================== CHECK-INS DEEP DIVE ===================")
# Check-in dates and times
df_ci['occurred_at_dt'] = pd.to_datetime(df_ci['occurred_at'])
df_ci['date'] = df_ci['occurred_at_dt'].dt.date
print("Check-ins by date:")
print(df_ci.groupby('date').agg(
    total_events=('event_id', 'count'),
    admitted_verified=('event_id', lambda x: ((df_ci.loc[x.index, 'result'] == 'admitted') & (df_ci.loc[x.index, 'verification'] == 'verified')).sum()),
    unique_people=('person_id', 'nunique')
))

# Multi-day check-in analysis for external verified attendees
ci_ext_v = df_ci[(df_ci['result'] == 'admitted') & (df_ci['verification'] == 'verified')].merge(
    df_people[['person_id', 'person_type']], on='person_id', how='left'
)
ci_ext_v = ci_ext_v[ci_ext_v['person_type'] == 'external']
p_dates = ci_ext_v.groupby('person_id')['date'].unique()
day_counts = p_dates.apply(lambda dates: 'Both days' if len(dates) > 1 else str(dates[0]))
print("\nUnique external attendee attendance pattern:")
print(day_counts.value_counts().to_string())

print("\n=================== REGISTRATION TO ATTENDANCE CONVERSION ===================")
# Out of 2,500 external confirmed registrations, how many actually attended?
conf_people = latest_rh_ext[latest_rh_ext['status'] == 'confirmed']['person_id'].unique()
attended_people = ci_ext_v['person_id'].unique()
conf_attended = set(conf_people).intersection(set(attended_people))
print(f"External confirmed people: {len(conf_people)}")
print(f"External confirmed people who attended: {len(conf_attended)} ({len(conf_attended)/len(conf_people)*100:.2f}%)")
print(f"External confirmed people who were no-shows: {len(conf_people) - len(conf_attended)} ({(len(conf_people) - len(conf_attended))/len(conf_people)*100:.2f}%)")

# How many walk-ins attended?
walk_in_people = ext_people[ext_people['first_touch_source'] == 'walk_in']['person_id'].unique()
walk_in_attended = set(walk_in_people).intersection(set(attended_people))
print(f"External walk-ins total: {len(walk_in_people)}")
print(f"External walk-ins attended: {len(walk_in_attended)}")

# Other attendees?
other_attended = set(attended_people) - set(conf_attended) - set(walk_in_attended)
print(f"Other attendees (e.g. waitlisted or unconfirmed who attended?): {len(other_attended)}")

print("\n=================== SPONSORSHIP DATASET ANALYSIS ===================")
xl_spon = pd.ExcelFile(spon_file)
dfs_spon = {s: pd.read_excel(xl_spon, sheet_name=s) for s in xl_spon.sheet_names}

df_brands = dfs_spon['Brands']
df_contacts = dfs_spon['Sponsor contacts']
df_sc = dfs_spon['Sponsor campaigns']
df_si = dfs_spon['Sponsor interactions'].drop_duplicates(subset=['interaction_id'])
df_bq = dfs_spon['Brand qualification'].drop_duplicates(subset=['history_id'])
df_opp = dfs_spon['Partner opportunities']
df_oh = dfs_spon['Opportunity history'].drop_duplicates(subset=['history_id'])
df_act = dfs_spon['Sponsor activations']

print("Sponsor Campaigns:")
print(df_sc[['sponsor_campaign_id', 'campaign_name', 'channel', 'objective', 'audience']].to_string())

print("\nSponsor Interactions by event_type & outcome:")
print(df_si.groupby(['event_type', 'outcome']).size().to_string())

print("\nOpportunity History latest stage summary:")
latest_oh = df_oh.sort_values(by=['opportunity_id', 'effective_at', 'history_id']).groupby('opportunity_id').last().reset_index()
latest_oh = latest_oh.merge(df_opp[['opportunity_id', 'support_type', 'brand_id']], on='opportunity_id', how='left')
print(latest_oh.groupby(['stage', 'support_type']).agg(
    count=('opportunity_id', 'count'),
    total_proposed=('proposed_value_inr', 'sum'),
    total_confirmed=('confirmed_value_inr', 'sum')
))

print("\nSponsor Activations detail:")
print(df_act.to_string())
