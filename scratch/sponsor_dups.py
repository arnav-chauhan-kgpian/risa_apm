import pandas as pd

spon_file = 'data/raw/Sponsor Dataset.xlsx'
xl_spon = pd.ExcelFile(spon_file)

for s in ['Sponsor interactions', 'Brand qualification', 'Opportunity history']:
    df = pd.read_excel(xl_spon, sheet_name=s)
    id_col = 'interaction_id' if s == 'Sponsor interactions' else 'history_id'
    dups = df[df.duplicated(subset=[id_col], keep=False)]
    print(f"\n{s} ({len(df)} rows, {df[id_col].nunique()} unique {id_col}):")
    print(f"Duplicate count: {len(dups)}")
    if len(dups) > 0:
        print(dups[[id_col] + [c for c in df.columns if c != id_col][:3]])
