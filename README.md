# Food_DrugAI — Molecular Interaction Intelligence Workstation

Predicts biochemical interactions between pharmaceutical drugs and dietary
compounds: XGBoost over 28 descriptors (18 pairwise MOE + 10 CYP450 flags),
SHAP explanations, 3D conformers, and a React workstation UI.

**Research & education only — not medical advice.**

## Classes

| Class | Meaning | Color |
|-------|---------|-------|
| 0 | Negative / adverse (typically CYP blockade) | red |
| 1 | Positive / real non-CYP interaction (chelation, synergy…) | green |
| 2 | Non-significant / no interaction | grey |

## Quickstart

Needs Python 3.10+ with the backend venv, and Node 18+.

```powershell
# backend (from repo root)
backend\venv\Scripts\python -m uvicorn main:app --host 127.0.0.1 --port 8000 --app-dir backend

# frontend (second terminal)
cd frontend
npm install
npm run dev -- --port 5173
```

Open http://localhost:5173. Copy `backend/.env.example` to `backend/.env`
and add a Gemini key for AI narratives (optional — the app works without it).

## Evaluation

```powershell
cd backend
venv\Scripts\python test_curated.py   # 27-pair doctor-curated quiz
venv\Scripts\python live_eval.py      # paper Table-5 pairs + safety metric
```

Current: **20/27 curated (74.1%)**, Table 5 **7/9**, zero unsafe-as-safe,
97.27% held-out test accuracy.

## Layout

```
backend/
  main.py, biomed_features.py   # FastAPI app
  train_arcdfi_3class.py        # training (needs datasets below)
  rebuild_cyp_lookup.py, build_augment.py, clean_food_csv.py
  test_curated.py, live_eval.py # evals
  xgb_pairwise.pkl, shap_explainer.pkl, feature_names.pkl, cyp_*.pkl
  food_compounds_cleaned.csv, curated_test_set.csv, augment_pairs.csv
  arcdfi_data/, fdmine_data/    # raw datasets (git-ignored, ~150MB+)
frontend/                       # React + Vite workstation
editorial-site/                 # companion editorial site
paper_archive/                  # prior notebooks and models
```

Raw datasets are git-ignored (GitHub rejects files >100 MB):
`arcdfi_data/dfi_final.csv` (ArcDFI). The food MOE cache rebuilds automatically
on first backend boot (~3 min).
