import pandas as pd

att_path = 'data/raw/Attendee Dataset.xlsx'
spon_path = 'data/raw/Sponsor Dataset.xlsx'

print('=================== ATTENDEE DATASET: READ ME ===================')
df_readme = pd.read_excel(att_path, sheet_name='Read me')
for idx, row in df_readme.iterrows():
    print(f"[{row['topic']}] {row['description']}\n")

print('=================== ATTENDEE DATASET: FIELD GUIDE ===================')
df_fg = pd.read_excel(att_path, sheet_name='Field guide')
print(df_fg.to_string())

print('=================== SPONSOR DATASET: READ ME ===================')
df_spon_readme = pd.read_excel(spon_path, sheet_name='Read me')
for idx, row in df_spon_readme.iterrows():
    print(f"[{row['topic']}] {row['description']}\n")

print('=================== SPONSOR DATASET: FIELD GUIDE ===================')
df_spon_fg = pd.read_excel(spon_path, sheet_name='Field guide')
print(df_spon_fg.to_string())
