import pandas as pd

att_file = 'data/raw/Attendee Dataset.xlsx'
xl_att = pd.ExcelFile(att_file)
df_ci = pd.read_excel(xl_att, sheet_name='Check-ins')
df_people = pd.read_excel(xl_att, sheet_name='People')
df_ci_dedup = df_ci.drop_duplicates(subset=['event_id']).merge(df_people[['person_id', 'person_type']], on='person_id', how='left')
ci_ext = df_ci_dedup[(df_ci_dedup['person_type'] == 'external') & (df_ci_dedup['result'] == 'admitted') & (df_ci_dedup['verification'] == 'verified')]

print("Check-in events per person distribution (external admitted+verified):")
print(ci_ext['person_id'].value_counts().value_counts().sort_index())

print("\nNon-external check-in breakdown:")
non_ext_ci = df_ci_dedup[df_ci_dedup['person_type'] != 'external']
print(non_ext_ci.groupby(['person_type', 'result', 'verification']).size())

print("\nDenied or unverified check-ins for external:")
denied_ext = df_ci_dedup[(df_ci_dedup['person_type'] == 'external') & ((df_ci_dedup['result'] != 'admitted') | (df_ci_dedup['verification'] != 'verified'))]
print(denied_ext.groupby(['result', 'verification']).size())
