# Final verification — 2026-12-03

- Frontend lint and production build pass; nine backend release-contract tests pass.
- Browser: Overview, Molecular analysis, SHAP & probabilities, Research tools at 1440px dark and 390px light; History, Method and Guide at 390px. No horizontal overflow or application exceptions. Actual screenshots are in `docs/screenshots/final-*.png`.
- Verified actual structure depictions in both themes. Only neutral SVG ink/paper colors adapt; bond geometry, labels, stereochemistry and element colors remain unchanged. 3D background is transparent; full hardware WebGL verification remains outstanding.
- Probabilities use one decimal place and <0.1%/>99.9% bounds; bars retain raw values. Missing reference descriptors display Unavailable instead of placeholder numbers.
- Metrics verified from `backend/experiments/leakage_free_eval/run_01/metrics.json`: pair-grouped 97.8944%, medicine-grouped 40.9572%, food-grouped 62.8972%; macro F1 0.979098/0.271641/0.555834. Per-medicine export totals 33,281 correct / 81,258 tested.
- Structural candidate metrics match both local metrics copies: 51.7340%, macro F1 0.458646. Its evaluation reuses the baseline medicine-grouped folds and is exploratory, not independent external validation.
- Historical curated result remains explicitly labeled recorded (20/27). The fresh live run completed 22 cases (17 matching labels, 5 misses), then stopped on a 60-second HTTP read timeout before case 23 returned. It did not re-establish a full 27-case score.

## Docker readiness

Not deployment-ready. Docker CLI is installed but the Docker Desktop Linux engine is unavailable. This repository has no Dockerfile, Compose file, or dockerignore. Backend dependencies are mostly unpinned. Deployment needs a reproducible runtime compatible with the saved model artifacts, explicit artifact/data packaging, runtime secret injection, FRONTEND_ORIGINS configuration, a build-time VITE_API_BASE, and SPA route fallback for /check and the other pages. No image build or container smoke test was possible. Local experiments and alternate model artifacts are deliberately excluded from the publication.

## Publication safety

Publish a clean snapshot based on verified origin/main using the existing GitHub noreply identity. Preserve original local commits/branches; do not rewrite or force-push. Verify no added notebooks, secrets, personal-email commit metadata, or canonical model artifact changes relative to origin/main.
