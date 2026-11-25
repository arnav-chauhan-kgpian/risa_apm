import pandas as pd
import numpy as np
import json
import os
from datetime import datetime, date

file_path = 'data/raw/Attendee Dataset.xlsx'
xl = pd.ExcelFile(file_path)

output_store = {
    "metadata": {
        "source_file": "data/raw/Attendee Dataset.xlsx",
        "ingested_at": datetime.now().isoformat(),
        "sheets": xl.sheet_names
    },
    "sheets": {}
}

def serialize_val(val):
    if pd.isna(val) or val is None:
        return None
    if isinstance(val, (datetime, pd.Timestamp)):
        return val.isoformat()
    if isinstance(val, date):
        return val.isoformat()
    if isinstance(val, (np.int64, np.int32, np.int16, np.int8)):
        return int(val)
    if isinstance(val, (np.float64, np.float32)):
        return float(val)
    if isinstance(val, (bool, np.bool_)):
        return bool(val)
    return str(val)

print("Ingesting all 11 sheets from Attendee Dataset.xlsx...")

for sheet_name in xl.sheet_names:
    print(f"  Reading sheet: {sheet_name}...")
    df = pd.read_excel(xl, sheet_name=sheet_name)
    
    rows = []
    for idx, row in df.iterrows():
        row_dict = {
            "_source_row": idx + 2, # 1-indexed Excel row with header as row 1
            "_source_sheet": sheet_name
        }
        for col in df.columns:
            row_dict[str(col)] = serialize_val(row[col])
        rows.append(row_dict)
        
    output_store["sheets"][sheet_name] = {
        "row_count": len(rows),
        "columns": [str(c) for c in df.columns],
        "rows": rows
    }
    print(f"    -> Ingested {len(rows)} rows, {len(df.columns)} columns.")

os.makedirs('src/data', exist_ok=True)
output_path = 'src/data/attendee_raw_store.json'
with open(output_path, 'w', encoding='utf-8') as f:
    json.dump(output_store, f)

file_size_mb = os.path.getsize(output_path) / (1024 * 1024)
print(f"Successfully generated {output_path} ({file_size_mb:.2f} MB)")

