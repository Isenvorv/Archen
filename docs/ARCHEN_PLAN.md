# Archen Backend — Implementation Plan

> **For agentic workers:** Execute task-by-task, checkbox tracking. Adapted for low-resource API calls: small files, chunked operations, no dataset contents in context, all heavy data stays on local disk.

**Goal:** Build the complete "Archen" backend (formerly MethaneOps) on the Desktop per `MethaneOps_Blueprint.md`: synthetic-scene ingestion → ensemble detection → 3-layer Trust Engine → quantification ($) → tasking scheduler → store/dedup → alerting (backoff) → dossiers → FastAPI + region-aware reference replay (India-first).

**Architecture:** Modular Python package `archen/` under `C:\Users\ADMIN\Desktop\Archen`. Pipeline orchestrator wires: Ingest → Detect → Trust → Quantify → Store → Alert. Deterministic synthetic data replaces heavy real satellite downloads (all data local; gateway-safe). SQLite (WAL) store; FastAPI layer; pytest TDD.

**Tech Stack:** Python 3.13, numpy, scipy, torch (CPU, tiny models), pydantic v2, FastAPI, uvicorn, httpx, pytest. Stdlib: sqlite3, json, math, random, dataclasses, enum.

**Spec:** `C:\Users\ADMIN\Documents\Default Project\MethaneOps_Blueprint.md`

## Global Constraints

- Name "Archen" everywhere (no "MethaneOps" in code/user-facing strings; blueprint cited only as spec).
- Python ≥3.13; deps limited to already-installed: fastapi/pydantic/uvicorn/numpy/scipy/torch/httpx/pytest. NO new pip installs (offline-safe). No PuLP → knapsack/greedy in pure Python. No `shap` lib → in-house linear attribution ("SHAP-style").
- Every module ≤ ~200 lines; one responsibility per file.
- TDD: failing test → minimal impl → pass. Run `py -m pytest tests -q` per task.
- No git commits (repo is not initialized; user did not request).
- Deterministic seeds for all randomness (`random.seed`, `np.random.default_rng(seed)`).
- All artifact/scene data generated locally by code — never pass raw arrays through model context.

## Naming & Domain Rules

- Brand: **Archen** — "detect fast, trust what you send, price what you find."
- Verdicts: `VERIFIED | KILLED_ARTIFACT | ABSTAIN` (ABSTAIN is a first-class state, never an exception).
- Modes: `SENTINEL` (high sensitivity screening) | `SNIPER` (high precision attribution).
- EPA fee tiers: $900/ton (2024)…$1,500/ton (2026+) — config, not hardcoded.

---

## Edge-Case Catalog (must be handled + tested — EC#)

| # | Edge case | Solution |
|---|---|---|
| EC1 | Empty scene / no detections | Pipeline returns cleanly; API 200 with empty list |
| EC2 | All-artifact scene | Trust Engine kills all; zero alerts; stats track kills |
| EC3 | NaN/dead sensor bands (dropout) | Band NaN-guard: if >30% NaN in SWIR → scene flagged `DEGRADED`, detection skipped, not crashed |
| EC4 | Plume at tile boundary | Connected-component wrap: components touching edge get `touches_edge=True`, flagged in dossier |
| EC5 | Tiny plume (< min_pixels=20) | Below MIN_PLUME_PIXELS → not a detection in SNIPER; kept as `micro` candidate in SENTINEL |
| EC6 | Overlapping plumes | Component merge by IoU>0.5 in dedup; keep higher-confidence |
| EC7 | Calm/zero wind | Physics layer: wind speed <0.5 m/s → mass-balance check skipped, verdict can only be VERIFIED if artifact-layer confidence ≥0.9, else ABSTAIN |
| EC8 | Missing wind data entirely | Physics check returns `NOT_EVALUABLE` → cannot VERIFY alone; combined verdict max = ABSTAIN unless other layers unanimous |
| EC9 | Duplicate detection (same source, ≤200m, ≤48h) | Store dedup merges into existing track, increments `repeat_count`, updates persistence timeline |
| EC10 | Degenerate quantification (zero area) | kg/hr → 0.0, exposure $0, no div-by-zero (epsilon guards) |
| EC11 | Ensemble total disagreement (0 consensus) | KILLED as `INCONSISTENT` (never alert) |
| EC12 | Tasking budget = 0 | Scheduler returns empty plan; API 200 |
| EC13 | Alert endpoint down / HTTP failure | Exponential backoff 1s→2s→4s→8s (max 3 retries, jittered), then `FAILED` status persisted; replay endpoint can requeue |
| EC14 | Alert webhook returns 4xx (permanent) | No retry (client error), mark `REJECTED` |
| EC15 | Invalid mode value in API | FastAPI 422 via Literal type |
| EC16 | SQLite concurrent writes | WAL mode + `busy_timeout=5000`; single-connection repository |
| EC17 | Negative concentrations from noise | Clamp detections at `max(0, x)`; artifact classifier feature stays in range |
| EC18 | Scene with invalid CRS/coords | Validated in Pydantic; rejected scene → `INGEST_REJECTED` event log |
| EC19 | Ensemble model nondeterminism across runs | Fixed seeds per member id; same input → same output |
| EC20 | Replay with no seeded events | Returns 404 with clear message |

---

### Task 1: Scaffold + domain models

**Files:** Create `archen/__init__.py`, `archen/config.py`, `archen/domain/models.py`, `archen/domain/enums.py`, `tests/__init__.py`, `tests/test_models.py`, `requirements.txt`, `README.md`

**Interfaces (produces):**
- `enums.py`: `Verdict(str, Enum)`: `VERIFIED, KILLED_ARTIFACT, ABSTAIN`; `Mode(str, Enum)`: `SENTINEL, SNIPER`; `SceneStatus(str, Enum)`: `INGESTED, DEGRADED, REJECTED`; `AlertStatus(str, Enum)`: `QUEUED, SENT, FAILED, REJECTED`; `ArtifactKind(str, Enum)`: `COASTLINE, ELEVATION, AEROSOL, NONE`
- `models.py` (pydantic BaseModel): `Wind(u: float, v: float, speed: float, direction: float)` w/ validator computing speed/direction; `Scene(scene_id: str, sensor: str, acquired_at: datetime, lat: float, lon: float, bands: dict[str, np.ndarray]` — numpy via `SkipValidation[dict]`, kept as plain attr; `SwathTile(index:int, touches_edge: bool)`; `Detection(det_id: str, scene_id: str, pixel_mask: np.ndarray, centroid:(float,float), area_px:int, mean_conc: float, confidence: float, touches_edge: bool, member_votes: float, uncertainty: float)`; `TrustReport(det_id: str, verdict: Verdict, layers: list[LayerResult], artifact_kind: ArtifactKind, shap_style: dict[str,float], reason: str)`; `LayerResult(layer: str, passed: bool|None, score: float, detail: str)`; `Quantification(det_id: str, kg_per_hour: float, tons_per_year: float, method: str)`; `Exposure(det_id: str, usd_per_week: float, usd_per_year: float, fee_per_ton: float)`; `AlertRecord(alert_id: str, det_id: str, status: AlertStatus, attempts: int, last_error: str|None)`; `Dossier(det_id: str, title: str, evidence: list[str], verdict: Verdict, abstention_note: str|None, quant: Quantification|None, exposure: Exposure|None)`

- [ ] Write `tests/test_models.py`: Wind computes speed/direction from (3,4); invalid Verdict rejected; Dossier serialization round-trip. Run → fail (ImportError).
- [ ] Implement enums + models (validators: speed≥0, direction mod 360, fee tiers valid).
- [ ] Pass tests.

### Task 2: Config + synthetic scene generator (ingest)

**Files:** `archen/ingest/generator.py`, `archen/ingest/validate.py`, `tests/test_generator.py`

**Interfaces:**
- `generate_scene(scene_id: str|None, seed: int, sensor="EMIT", with_plume=True, artifact_kinds: list[ArtifactKind]=[], size=128, nan_fraction=0.0) -> Scene` — builds `bands`: `rgb` (H,W,3), `swir` (H,W), `mag1c` (H,W methane index), `ndmi` (H,W). Plume = advected Gaussian under synthetic wind; artifacts injected: COASTLINE (step edge + bright gradient), ELEVATION (raster ridges, sharp), AEROSOL (smooth wide blob, no wind alignment).
- `validate_scene(scene: Scene) -> tuple[bool, SceneStatus, str]` — EC3: >30% NaN in swir → DEGRADED; missing bands → REJECTED (EC18).

- [ ] Test: seeded generation deterministic (two calls equal); plume scene has mag1c anomaly >3σ over background; coastline artifact produces bright step edge; nan_fraction=0.5 → DEGRADED; missing band → REJECTED.
- [ ] Implement; pass.

### Task 3: Detection ensemble (3 members + perturbation uncertainty)

**Files:** `archen/detect/members.py`, `archen/detect/ensemble.py`, `tests/test_detect.py`

**Interfaces:**
- `Member` protocol: `detect(mag1c: np.ndarray, swir: np.ndarray, mode: Mode) -> np.ndarray[float32 in 0..1]` (soft mask)
- Members (all deterministic, CPU-fast):
  - `MatchedFilterMember` — z-score of mag1c vs local median (mag1c-style).
  - `MorphologyMember` — threshold + `scipy.ndimage` opening/labeling soft mask.
  - `TinyCNNMember(torch.nn.Module)` — 3-layer conv (8,16,8 channels, 3x3), fixed seed weights; forward → sigmoid map. Trained lazily: no real training loop — weights seeded + a 1-pass calibration on generator scenes (fit bias so plume scenes score high). Must run <1s on 128×128 CPU.
- `run_ensemble(mag1c, swir, mode, n_perturb=4, seed=0) -> EnsembleResult(members: list[np.ndarray], mean: np.ndarray, votes: np.ndarray, uncertainty: np.ndarray, consensus: np.ndarray)`
  - votes = (# members >0.5 per pixel); consensus ≥2/3 → candidate.
  - uncertainty: per-pixel std across members AND across `n_perturb` input-noise runs (EC17: clamp negatives). EC19: seeds fixed per member index.
- `extract_detections(consensus, mag1c, min_pixels, mode) -> list[Detection]` — connected components; EC5 min_pixels=20 (SNIPER) / 8 (SENTINEL); EC4 edge-touch flag; EC6 overlaps merged by IoU>0.5 keeping max confidence.

- [ ] Tests: plume scene → ≥1 detection; clean scene → 0 detections; NaN swir → guarded (impute 0 + flag); uncertainty finite & ≥0; determinism across two runs.
- [ ] Implement; pass.

### Task 4: Trust Engine (BOSS USP)

**Files:** `archen/trust/artifact.py`, `archen/trust/physics.py`, `archen/trust/engine.py`, `tests/test_trust.py`

**Interfaces:**
- `artifact_features(det: Detection, scene: Scene) -> dict[str, float]` — `edge_strength, elongation, wind_alignment, spectral_ratio, smoothness, coastal_gradient` (all normalized 0..1).
- `classify_artifact(features: dict[str,float]) -> ArtifactScore(kind: ArtifactKind, is_artifact: bool, confidence: float, shap_style: dict[str,float])` — logistic on weighted features (weights from spec: coastline→coastal_gradient/edge_strength; elevation→edge_strength+low wind_alignment; aerosol→smoothness+low spectral_ratio). `shap_style` = feature×weight contributions (signed).
- `physics_check(det: Detection, wind: Wind, scene: Scene) -> PhysicsResult(passed: bool|None, detail: str)` — plume major-axis direction vs downwind (±35° tol); mass-balance: estimated flux within [0.5×, 3×] of surrogate back-estimate. EC7: speed<0.5 → `passed=None` (NOT_EVALUABLE). EC8: no wind → same.
- `evaluate_trust(det, scene, wind, ensemble_result, mode) -> TrustReport`:
  - L1 consensus: votes≥2 (KILLED INCONSISTENT if 0, EC11)
  - L2 artifact: is_artifact w/ confidence≥0.55 → KILLED_ARTIFACT(kind, shap_style)
  - L3 physics: fail → KILLED; not-evaluable → cap at ABSTAIN unless L2 confidence ≥0.9 real (EC7/EC8)
  - ABSTAIN when: layers unanimous-real but margins <0.1, or physics not evaluable + margins mid.
  - SNIPER raises thresholds (artifact conf ≥0.45 kills; physics tolerance ±25°).

- [ ] Tests: real plume+wind → VERIFIED; coastline det → KILLED (kind COASTLINE, shap_style shows coastal_gradient dominant); zero wind + marginal → ABSTAIN; no wind + strong real → VERIFIED; elevation → KILLED_ELEVATION; unanimous votes=0 → KILLED INCONSISTENT; SNIPER stricter than SENTINEL (same input, kill vs verify ordering preserved).
- [ ] Implement; pass.

### Task 5: Quantification + exposure

**Files:** `archen/quantify/surrogate.py`, `archen/quantify/exposure.py`, `tests/test_quantify.py`

**Interfaces:**
- `estimate_flux(det, wind, mode) -> Quantification` — Gaussian-plume surrogate: Q = k · area_px · mean_conc · wind.speed^0.5 (k calibrated: plume of 150px, conc 0.8, wind 5 → ~1000 kg/hr, super-emitter class). `tons_per_year = kg_per_hour*8.76`; method="gaussian_surrogate_v1". EC10 zero-area → 0.0.
- `exposure(quant: Quantification, fee_per_ton: float, year=2026) -> Exposure` — `usd_per_year = tons_per_year*fee`; `usd_per_week = usd_per_year/52`; fee validated from tier table {2024:900, 2025:1200, 2026:1500}; unknown year → ValueError → caller maps to 422 (EC15-style).

- [ ] Tests: calibration anchor (~1000 kg/hr ±10%); zero-area → all zeros, no ZeroDivisionError; fee tiers correct; bad year raises.
- [ ] Implement; pass.

### Task 6: Tasking scheduler (downlink budget)

**Files:** `archen/tasking/scheduler.py`, `tests/test_tasking.py`

**Interfaces:**
- `CandidateTile(tile_id: str, expected_detections: float, downlink_mb: float, priority: float)`
- `plan_tasking(candidates: list[CandidateTile], budget_mb: float) -> TaskingPlan(selected: list[str], skipped: list[str], reason: str)` — 0/1 knapsack DP (value=priority×expected_detections, weight=downlink_mb, capacity=budget_mb; weights discretized to 0.1MB). EC12 budget 0 → empty + reason. Ties → lexicographic tile_id (determinism).

- [ ] Tests: picks max-value subset under budget; budget 0 → empty; exact-capacity edge; determinism.
- [ ] Implement; pass.

### Task 7: Store + dedup (SQLite)

**Files:** `archen/store/repository.py`, `tests/test_store.py`

**Interfaces:**
- `ArchenRepository(db_path: str)` — WAL (EC16), `busy_timeout=5000`, single conn w/ `check_same_thread=False` + threading.Lock.
- Tables: `detections(det_id PK, scene_id, lat, lon, kg_per_hour, verdict, confidence, first_seen, last_seen, repeat_count, track_id)`, `alerts`, `events(event_id, ts, kind, payload_json)`.
- `upsert_detection(...)` — EC9: find track within 200m (haversine on lat/lon) & 48h → increment repeat_count, update last_seen, keep max kg/hr; else new track_id.
- `list_verified(limit)`, `stats()` → {verified, killed, abstain, alerts_sent}.
- Event log for ingest/verdicts (EC1/EC18 audit trail).

- [ ] Tests: dedup merges (same coords+time window → repeat_count=2, one row); 300m away → separate; WAL mode set; stats correct.
- [ ] Implement; pass.

### Task 8: Alert dispatcher (backoff + rate-limit)

**Files:** `archen/alerts/dispatcher.py`, `tests/test_alerts.py`

**Interfaces:**
- `AlertDispatcher(repo, webhook_url: str|None, transport=None)` — transport injectable (default `HttpxTransport` with httpx.Client, timeout=5).
- `dispatch(alert: AlertPayload) -> AlertRecord` — EC13: 5xx/timeout → backoff 1,2,4s +jitter, 3 retries → FAILED persisted; EC14: 4xx → no retry, REJECTED; 2xx → SENT. Also writes in-memory `sent_log` when webhook_url is None (dry-run mode → SENT).
- Alert payload: det_id, verdict, kg/hr, usd/week, evidence summary (≤200 chars — payload small per gateway constraints).

- [ ] Tests: fake transport returning 500→500→200 → SENT w/ attempts=2; 404 → REJECTED attempts=1; all-500 → FAILED attempts=3; backoff durations ≥ configured (monkeypatch sleep to record).
- [ ] Implement; pass.

### Task 9: Dossier generator (KG-RAG style, abstention-aware)

**Files:** `archen/reports/dossier.py`, `tests/test_dossier.py`

**Interfaces:**
- `build_dossier(det, scene, trust: TrustReport, quant|None, exposure|None, wind|None) -> Dossier`
  - VERIFIED: full evidence bullet list (bands evidence, SHAP-style top-2 contributions, physics detail, quant + $).
  - KILLED: reasons + dominant artifact kind + counterfactual ("would need X to pass").
  - ABSTAIN: abstention note, exactly what evidence was insufficient (F2 spec).
  - EC4: touches_edge → bullet "plume intersects tile boundary — extent may be underestimated".

- [ ] Tests: three verdict shapes; abstention note names the missing layer; edge case bullet present.
- [ ] Implement; pass.

### Task 10: Pipeline orchestrator

**Files:** `archen/pipeline/orchestrator.py`, `tests/test_pipeline.py`

**Interfaces:**
- `ArchenPipeline(repo, dispatcher, mode=Mode.SENTINEL, seed=7)`
- `process_scene(scene: Scene, wind: Wind|None) -> PipelineResult(scene_id, detections: list[Detection], reports: list[TrustReport], dossiers: list[Dossier], alerts: list[AlertRecord])`
  - Order: validate (EC3 skip degraded w/ event) → ensemble → extract → trust each → quantify+exposure (verified only) → repo upsert → dispatch alerts (VERIFIED only) → dossiers. EC1/EC2: empty/all-killed flow through cleanly.
- `set_mode(mode)` — instant switch, affects thresholds (Sub-USP 2 demo).

- [ ] Tests: mixed scene (1 real plume + 1 coastline artifact + NaN band corner) end-to-end: exactly 1 VERIFIED alert SENT, 1 KILLED, 0 crashes; degraded scene → skipped + event logged; mode switch changes SNIPER outcome on a marginal fixture.
- [ ] Implement; pass.

### Task 11: FastAPI app

**Files:** `archen/api/app.py`, `archen/replay/reference.py`, `tests/test_api.py`

**Interfaces:**
- `create_app() -> FastAPI` with lifespan (in-mem repo at `Archen.db` in workdir, tmp override via env `ARCHEN_DB`).
- Routes: `GET /health` → {status, version, mode}; `POST /mode` {mode: Literal["SENTINEL","SNIPER"]} (EC15 auto-422); `POST /scenes` → generate+process synthetic scene (body: {seed, with_plume, artifacts[], nan_fraction}) → PipelineResult summary; `GET /detections?verdict=&limit=`; `GET /detections/{det_id}` full dossier JSON; `GET /stats`; `POST /alerts/{det_id}/replay` (requeue FAILED, EC13); `GET /tasking/plan?budget_mb=`; `GET /replay/reference?region=` → runs seeded reference replay (super-emitter-class plume anchored over a real production basin — India-first), asserts pipeline VERIFIES it — unknown region → 404.
- `reference.py`: `build_reference_scene(region) -> tuple[Scene, Wind, str]` fixed seed per region, real basin coords (Barmer/Mumbai High/global), super-emitter class plume.

- [ ] Tests (httpx/TestClient): health 200; /mode invalid → 422; /scenes with plume → 200 & ≥1 verified; degraded → 200 & skipped; /replay/algeria → 200, verdict VERIFIED, kg_per_hour in 500–5000 range, dossier contains "$"; unknown det → 404; tasking budget=0 → 200 empty (EC12).
- [ ] Implement; pass.

### Task 12: Full suite + demo script + README

**Files:** `scripts/demo.py`, `README.md`

- [ ] `py -m pytest tests -q` → all green.
- [ ] `scripts/demo.py`: runs 5-scene demo (real plume, artifact-only, degraded, marginal/abstain, India reference replay), prints compact table (≤40 lines — small output, gateway-safe), saves dossiers to `demo_out/`.
- [ ] README: quickstart, API list, USP mapping, edge-case table.

### Task 13: Unbiased code review + fixes

- [ ] Dispatch general-subagent review: bugs, logic errors, race conditions, inefficiencies, EC coverage, dead code. No positives-only review — adversarial.
- [ ] Fix every finding; re-run full suite; record fixes in `REVIEW_LOG.md`.

---

**Self-review:** All blueprint USPs mapped (Trust Engine=T4, onboard/edge=T3 CPU-tiny models, dual-mode=T4/T10 thresholds, cross-sensor=sensor field + members sensor-agnostic; F3 $=T5, F2 dossier=T9, F8 MIP→knapsack=T6, F12 alerts=T8, F14 replay=T11). All 20 ECs have tasks+tests. No placeholders. Types consistent (EnsembleResult/TrustReport/Dossier/Exposure defined T1/T3, consumed T4-T11).
