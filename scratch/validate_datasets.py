import pandas as pd
import numpy as np

att_file = 'data/raw/Attendee Dataset.xlsx'
spon_file = 'data/raw/Sponsor Dataset.xlsx'

print("=================================================================")
print("=== PART 1: ATTENDEE DATASET DETAILED AUDIT & VALIDATION ===")
print("=================================================================")

xl_att = pd.ExcelFile(att_file)
dfs_att = {s: pd.read_excel(xl_att, sheet_name=s) for s in xl_att.sheet_names}

# 1. People records
df_people = dfs_att['People']
total_people = len(df_people)
external_people = len(df_people[df_people['person_type'] == 'external'])
unique_people = df_people['person_id'].nunique()
print(f"1. People records: total={total_people} (expected 3685), external={external_people} (expected 3625), unique person_id={unique_people}")
print("   Person type breakdown:")
print(df_people['person_type'].value_counts().to_string())
print("   First touch source breakdown:")
print(df_people['first_touch_source'].value_counts().to_string())

# 2. Daily marketing
df_dm = dfs_att['Daily Marketing']
total_dm = len(df_dm)
unique_activity_id = df_dm['activity_id'].nunique()
print(f"\n2. Daily marketing rows: total={total_dm} (expected 483), unique activity_id={unique_activity_id} (expected 481)")
dup_dm = df_dm[df_dm.duplicated(subset=['activity_id'], keep=False)]
print(f"   Duplicate activity_id count: {len(dup_dm)}")
if len(dup_dm) > 0:
    print(dup_dm[['activity_id', 'activity_date', 'campaign_id', 'marketing_spend_inr', 'reported_reach']])

# 3. Interest and engagement
df_ie = dfs_att['Interest and Engagement']
total_ie = len(df_ie)
unique_interaction_id = df_ie['interaction_id'].nunique()
print(f"\n3. Interest and engagement rows: total={total_ie} (expected 11650), unique interaction_id={unique_interaction_id}")
print("   Event type breakdown in IE:")
print(df_ie['event_type'].value_counts().to_string())

# 4. Registrations
df_reg = dfs_att['Registrations']
total_reg = len(df_reg)
unique_reg_id = df_reg['registration_id'].nunique()
# Merge with people to get person_type
df_reg_p = df_reg.merge(df_people[['person_id', 'person_type']], on='person_id', how='left')
external_reg = len(df_reg_p[df_reg_p['person_type'] == 'external'])
print(f"\n4. Registrations rows: total={total_reg} (expected 2840), external={external_reg} (expected 2800), unique registration_id={unique_reg_id}")
print("   Registration person_type breakdown:")
print(df_reg_p['person_type'].value_counts().to_string())

# 5. Registration history
df_rh = dfs_att['Registration History']
total_rh = len(df_rh)
unique_hist_id = df_rh['history_id'].nunique()
print(f"\n5. Registration history rows: total={total_rh} (expected 5911), unique history_id={unique_hist_id} (expected 5907)")
dup_rh = df_rh[df_rh.duplicated(subset=['history_id'], keep=False)]
print(f"   Duplicate history_id rows: {len(dup_rh)}")
if len(dup_rh) > 0:
    print(dup_rh.head(6)[['history_id', 'registration_id', 'effective_at', 'status']])

# 6. Check-ins
df_ci = dfs_att['Check-ins']
total_ci = len(df_ci)
unique_event_id = df_ci['event_id'].nunique()
print(f"\n6. Check-in rows: total={total_ci} (expected 3390), unique event_id={unique_event_id} (expected 3370)")
dup_ci = df_ci[df_ci.duplicated(subset=['event_id'], keep=False)]
print(f"   Duplicate event_id rows: {len(dup_ci)}")
print("   Check-in result values:", df_ci['result'].value_counts().to_dict())
print("   Check-in verification values:", df_ci['verification'].value_counts().to_dict())
print("   Check-in source values:", df_ci['source'].value_counts().to_dict())

# 7. Snapshot date & Event info
print("\n7. Snapshot date & Event configuration:")
df_event = dfs_att['Event']
print(df_event.to_string())
max_eod = pd.to_datetime('2025-04-20 23:59:59+05:30')
print(f"   Max historical snapshot date from Event: {df_event['history_end'].values[0]}")

# 8. External confirmed registrations as of 2025-04-20
# Rule: Deduplicate exact repeated source IDs. Take latest eligible record per registration_id at selected end-of-day.
df_rh_dedup = df_rh.drop_duplicates(subset=['history_id']).copy()
df_rh_dedup['effective_at_dt'] = pd.to_datetime(df_rh_dedup['effective_at'])

# Filter records effective <= 2025-04-20 23:59:59+05:30
# Note: check timezone of effective_at
print("   Effective_at dtype:", df_rh_dedup['effective_at_dt'].dtype)
# Sort by effective_at ascending and take last per registration_id
df_rh_sorted = df_rh_dedup.sort_values(by=['registration_id', 'effective_at_dt', 'history_id'])
latest_reg_status = df_rh_sorted.groupby('registration_id').last().reset_index()

# Join with People to filter external
latest_reg_status_p = latest_reg_status.merge(df_people[['person_id', 'person_type']], on='person_id', how='left')
status_counts_all = latest_reg_status_p['status'].value_counts()
status_counts_ext = latest_reg_status_p[latest_reg_status_p['person_type'] == 'external']['status'].value_counts()
print(f"\n8. Registration status as of 2025-04-20:")
print("   All registrations status breakdown:\n", status_counts_all.to_string())
print("   External registrations status breakdown:\n", status_counts_ext.to_string())
ext_confirmed_as_of_snapshot = status_counts_ext.get('confirmed', 0)
print(f"   External confirmed registrations as of snapshot: {ext_confirmed_as_of_snapshot} (expected 2500)")

# 9. Unique verified external attendees (2,050)
# Rule: Only admitted AND verified check-ins establish actual attendance.
# Filter person_type = external when reporting external attendance.
# Count unique person_id, not check-in events. Deduplicate repeated event_ids.
df_ci_dedup = df_ci.drop_duplicates(subset=['event_id']).copy()
# Join with People to get person_type and first_campaign_id, first_touch_source
df_ci_p = df_ci_dedup.merge(df_people[['person_id', 'person_type', 'first_touch_source', 'first_campaign_id', 'first_campaign_name']], on='person_id', how='left')

df_ci_admitted_verified = df_ci_p[(df_ci_p['result'] == 'admitted') & (df_ci_p['verification'] == 'verified')]
df_ci_ext_admitted_verified = df_ci_admitted_verified[df_ci_admitted_verified['person_type'] == 'external']
unique_verified_ext_attendees = df_ci_ext_admitted_verified['person_id'].nunique()
print(f"\n9. Unique verified external attendees: {unique_verified_ext_attendees} (expected 2050)")
print(f"   Total check-in events for verified external attendees: {len(df_ci_ext_admitted_verified)}")

# 10. Breakdown: 1,925 campaign-attributed attendees and 125 walk-ins
# Rule: Use People.first_campaign_id for first-touch campaign attribution.
# Walk-in: first_touch_source == 'walk_in' or first_campaign_id is null / empty?
# Let's inspect the unique attendees:
attendees_unique = df_ci_ext_admitted_verified[['person_id', 'first_touch_source', 'first_campaign_id', 'first_campaign_name']].drop_duplicates(subset=['person_id'])
print("\n10. Attribution breakdown of the 2,050 unique verified external attendees:")
print("   first_touch_source counts:\n", attendees_unique['first_touch_source'].value_counts().to_string())
campaign_attributed = attendees_unique['first_campaign_id'].notna() & (attendees_unique['first_campaign_id'] != '')
print(f"   Campaign attributed (has first_campaign_id): {campaign_attributed.sum()} (expected 1925)")
walk_in_count = (attendees_unique['first_touch_source'] == 'walk_in').sum()
print(f"   Walk-ins (first_touch_source == 'walk_in'): {walk_in_count} (expected 125)")
no_campaign_count = (~campaign_attributed).sum()
print(f"   No first_campaign_id count: {no_campaign_count}")

# 11. Historical spend ₹274,000 against revised ₹300,000 budget
df_dm_clean = df_dm.drop_duplicates(subset=['activity_id'])
total_spend_raw = df_dm['marketing_spend_inr'].sum()
total_spend_dedup = df_dm_clean['marketing_spend_inr'].sum()
print(f"\n11. Historical Marketing spend:")
print(f"   Raw sum: ₹{total_spend_raw:,}")
print(f"   Deduplicated sum (by activity_id): ₹{total_spend_dedup:,} (expected ₹274,000)")
print("   Targets sheet versions & budgets:")
df_targets = dfs_att['Targets']
print(df_targets.to_string())

print("\n=================================================================")
print("=== PART 2: SPONSOR DATASET AUDIT & CASH REALIZATION ANALYSIS ===")
print("=================================================================")

xl_spon = pd.ExcelFile(spon_file)
dfs_spon = {s: pd.read_excel(xl_spon, sheet_name=s) for s in xl_spon.sheet_names}

for s in xl_spon.sheet_names:
    print(f"Sponsor sheet '{s}': {dfs_spon[s].shape[0]} rows, {dfs_spon[s].shape[1]} cols")

# Inspect Targets
print("\nSponsor Targets:")
print(dfs_spon['Targets'])

# Inspect Brands & Qualification
df_brands = dfs_spon['Brands']
df_qual = dfs_spon['Brand qualification']
print(f"\nBrands: total={len(df_brands)}, unique brand_id={df_brands['brand_id'].nunique()}")
print(f"Brand qualification history: total={len(df_qual)}, unique history_id={df_qual['history_id'].nunique()}")
df_qual_dedup = df_qual.drop_duplicates(subset=['history_id']).sort_values(by=['brand_id', 'effective_at'])
latest_qual = df_qual_dedup.groupby('brand_id').last().reset_index()
print("Latest brand qualification status counts:")
print(latest_qual['qualification_status'].value_counts())

# Inspect Opportunities & Opportunity History
df_opp = dfs_spon['Partner opportunities']
df_opp_h = dfs_spon['Opportunity history']
print(f"\nOpportunities: total={len(df_opp)}, unique opp_id={df_opp['opportunity_id'].nunique()}")
print(f"Opportunity history: total={len(df_opp_h)}, unique history_id={df_opp_h['history_id'].nunique()}")
print("Opportunities support_type counts:")
print(df_opp['support_type'].value_counts())

df_opp_h_dedup = df_opp_h.drop_duplicates(subset=['history_id']).sort_values(by=['opportunity_id', 'effective_at'])
latest_opp = df_opp_h_dedup.groupby('opportunity_id').last().reset_index()
print("\nLatest opportunity stage counts:")
print(latest_opp['stage'].value_counts())
print("\nValue totals across latest stages:")
print(latest_opp.groupby('stage')[['proposed_value_inr', 'confirmed_value_inr']].sum())

# Join latest opp with opp table to see support_type
opp_merged = latest_opp.merge(df_opp[['opportunity_id', 'support_type']], on='opportunity_id', how='left')
print("\nConfirmed opportunities by support_type:")
conf_opps = opp_merged[opp_merged['stage'] == 'partner_confirmed']
print(conf_opps[['opportunity_id', 'brand_name', 'support_type', 'confirmed_value_inr', 'proposed_value_inr']])
print("Sum of confirmed_value_inr for partner_confirmed by support_type:")
print(conf_opps.groupby('support_type')['confirmed_value_inr'].sum())

# Check sponsor activations
df_act = dfs_spon['Sponsor activations']
print(f"\nSponsor activations: total={len(df_act)}, unique activation_id={df_act['activation_id'].nunique()}")
print(df_act.head(10))
