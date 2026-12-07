
import joblib
import pandas as pd
import logging
from pathlib import Path

from biomed_features import compute_moe

BASE_DIR = Path(__file__).resolve().parent
CSV_PATH = BASE_DIR / "food_compounds_cleaned.csv"
OUTPUT_PATH = BASE_DIR / "food_moe_cache.pkl"

logging.basicConfig(level=logging.INFO)

print("Loading food compounds...")

df = pd.read_csv(CSV_PATH)

lookup = {}

for row in df[["name", "smiles"]].dropna().itertuples(index=False):
    name = str(row.name).strip()
    smiles = str(row.smiles).strip()

    if name and smiles:
        lookup[name.casefold()] = {
            "name": name,
            "smiles": smiles
        }

print(f"Found {len(lookup)} unique compounds")

cache = []

for i, record in enumerate(lookup.values()):
    try:
        moe = compute_moe(record["smiles"])

        if moe is not None:
            cache.append({
                "name": record["name"],
                "moe": moe
            })

    except Exception as exc:
        print(f"Skipped {record['name']}: {exc}")

    if (i + 1) % 1000 == 0:
        print(f"Processed {i + 1}/{len(lookup)}")

joblib.dump(cache, OUTPUT_PATH, compress=3)

print("\nCache generation completed!")
print(f"Valid compounds: {len(cache)}")
print(f"Saved to: {OUTPUT_PATH}")
