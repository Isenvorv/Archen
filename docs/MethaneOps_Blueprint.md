# 🛰️ MethaneOps — Project Blueprint

> **From pixels on a satellite to a verified, quantified, monetized methane alert — with a Trust Engine that kills false alarms before they reach a human.**

---

## 1. Executive Summary

**MethaneOps** is an end-to-end methane super-emitter detection and notification platform. It ingests raw satellite data (EMIT / Sentinel-2 / AVIRIS-NG archives), detects methane plumes with an attention-enhanced segmentation ensemble, **automatically separates real plumes from artifacts** (elevations, aerosols, coastlines), quantifies emission rates, and delivers evidence-backed alerts — on a 3D interactive globe, in minutes.

**Why this wins:** The lineage behind this stack is not hypothetical. The MARS-S2L system went from satellite detection to the **verified shutdown of a 27,000-tonnes/year super-emitter in Algeria** (arXiv:2511.21777). Model ensembling cut false detections by **74%** across 11 months of real UNEP MARS operations (arXiv:2511.07719). We operationalize that entire research frontier into one deployable product.

**The one-sentence pitch:**
> *"A handful of leaks cause most of the methane crisis. MethaneOps finds them from orbit, proves they're real before bothering a human, and puts a dollar value on every plume."*

---

## 2. Problem & Market (Why judges/investors care)

| Fact | Implication |
|---|---|
| Methane drives ~30% of current warming | Biggest short-term climate lever |
| ~5% of point sources dominate emissions | Finding a few leaks = massive impact |
| Current pipelines drown in false positives (elevation artifacts, aerosols, coastlines) | Manual screening is the bottleneck — this is our wedge |
| EPA Waste Emissions Charge: ~$900–$1,500/ton of leaked methane | Every detected plume has a **literal dollar value** — operators have financial urgency to buy detection |
| EU Methane Regulation forces MRV on importers | A compliance market with deadlines |
| Satellites downlink everything, analysts see 0.1% | 99% of data is wasted — onboard inference fixes this |

**Buyers:** Oil & gas operators (avoid fees), regulators/UNEP-style programs, insurers, ESG verification firms (MRV), carbon-market auditors.

---

## 3. USP Hierarchy

### 👑 BOSS USP — "The Trust Engine: Zero-Noise Alerts"

**Every alert arrives pre-verified, quantified, and evidence-backed — false alarms are killed inside the pipeline, never in an analyst's inbox.**

Three independent verification layers fire before any human is notified:

1. **Ensemble consensus** — 3–5 independently trained detectors must agree (the method that cut false detections **74%** in 11 months of live UNEP MARS operations, arXiv:2511.07719).
2. **SHAP artifact-vs-plume classifier** — explains *why* a detection is a real plume and not terrain/aerosol/coastline (arXiv:2605.27236).
3. **Physics cross-check** — detected mass must be consistent with wind-field transport (ERA5 winds + mass-balance). If physics says impossible, the alert dies.

Result: an operator opening MethaneOps sees **only real plumes**, each with a confidence certificate, an evidence panel, and an estimated $$$ exposure. Nobody else ships detection + verification + quantification as one closed loop. *This is the Algeria-shutdown pipeline, productized.*

> **Demo line:** *"Other tools show you 50 maybe-plumes. We show you 3 real ones — and why we're sure."*

---

### 🥈 Sub-USP 1 — "Onboard-Ready: Detection Without Orthorectification"

We run detection on **raw, unorthorectified sensor data** (UnorthoDOS, arXiv:2509.00626, code: `spaceml-org/plume-hunter`). Models trained on unorthorectified EMIT cubes match orthorectified performance — meaning:

- **~99% less downlink**: transmit detections, not full scenes → lower cost, faster alerts
- **Deployable in-space** (the ESA 3CS research direction — edge inference on the satellite itself)
- We demo this live with a **quantized ONNX model running on a Raspberry Pi 5**, framed as "our payload flight profile"

> **Demo line:** *"This detector runs on a $100 board in orbit — it watches, it decides, it whispers home only when it sees a leak."*

### 🥉 Sub-USP 2 — "One Model, Two Modes: Screen & Attribute"

A physics-informed **dual-mode post-processing** switch (arXiv:2605.24273):

- **Sentinel mode (high sensitivity):** never miss a plume — for screening wide regions daily
- **Sniper mode (high precision):** pinpoint + attribute the source — for regulators and litigation-grade evidence

Same trained model, no retraining, one toggle. Maps perfectly to our two buyer types (operators watching their own assets vs. agencies watching everyone).

> **Demo line:** *"Regulators and operators want opposite things from the same sky. We ship both, with a switch."*

### 🏅 Sub-USP 3 — "Cross-Sensor Zero-Shot: Learn Once, See Everywhere"

Trained on rich AVIRIS-NG aerial data, the model **zero-shot transfers to EMIT** (Space Station spectrometer) with **+40% F1 over classical matched filters** (STARCOP, Nature Sci. Reports 2023), and the same transfer recipe extends MethaneAIR → MethaneSAT-style label-scarce sensors. Solves the cold-start problem every competitor has with new satellites — new sensor, no labels, still works.

> **Demo line:** *"A new satellite launches tomorrow — our detector already knows how to read it."*

---

### ⚙️ Supporting Features (impact / user-friendliness / interactivity)

*(Ideas deliberately imported from the other project concepts to compound impact)*

| # | Feature | Origin concept | What it does for the demo |
|---|---|---|---|
| F1 | **3D "Methane Weather" Globe** (CesiumJS) — plumes as animated volumetric smoke trails with wind drift, orbit-sweep visualizations | Command-center UI pattern | The wow-shot opener; Earth + glowing plume trails + satellite tracks |
| F2 | **Kg-RAG Alert Reports with responsible abstention** — each alert is an auto-generated evidence dossier (which bands, which pixels, why not an artifact); system *abstains* rather than guesses when evidence is thin | #8 Verdant (justification-centric KG-RAG) | Trust theater for judges: click a plume → full case file opens |
| F3 | **$$$ Exposure Calculator** — plume mass × EPA fee ($900–$1,500/ton) × detection-to-shutdown time = financial impact per leak | Finance-project instinct | Turns climate tech into a CFO conversation |
| F4 | **Cheap uncertainty: input-perturbation ensembles** (Gaussian/Perlin noise on inputs → scatter = error bars) without a GPU cluster | #4 DeepTherm | Honest error bars on every plume estimate, runs on a laptop |
| F5 | **TimeSHAP temporal attribution** — "this plume persisted 3 overpasses; the signal spiked after the 2026-06-11 acquisition" | #10 AgriShield | Explainable persistence timeline per source |
| F6 | **Cloud-shadow guard: diffusion-based inpainting** for cloud-gap pre-checks on Sentinel-2 scenes before detection | #3 UrbanDIFF | Handles the #1 real-world data complaint ("what about clouds?") |
| F7 | **Source-rate quantification via fast plume-physics surrogate** — emulate a Gaussian plume/mass-balance model with a tiny ML surrogate (10⁶× speedup pattern) | #11 DuneRunner (emulator-of-emulator) | Instant kg/hr numbers under the plume on screen |
| F8 | **MIP scene-tasking scheduler** — when downlink budget is limited, a small mixed-integer program picks which tiles to process/transmit first | #7 Pyrocast+ (GNSS-R MIP tasking) | The "operations research" flex; also powers the onboard story |
| F9 | **Deep-ensemble uncertainty certificates** — Bayesian-style confidence band per detection, rendered as a color-coded halo | #12 CarbonVault | "Probabilistic leak certificates instead of yes/no" |
| F10 | **Source-free site adaptation** — adapt thresholds/BN-stats to a new basin without any labels from it | #9 FreeGrid | "Deploy to a new country with zero local training data" |
| F11 | **Interactive evidence explorer** — FiftyOne-style browser: RGB vs. mag1c vs. NDMI vs. prediction vs. SHAP overlay, with before/after slider | STARCOP dataset tooling | Judges can *play*; retention beats slides |
| F12 | **Multi-channel alerting** — Slack/WhatsApp/SMS/webhook push with the evidence card attached; one-click "Notify operator" | Hackathon stack advice | Live phone buzz on stage — always lands |
| F13 | **Green AI badge** — model runs quantized on edge hardware; `carbontracker` logging of our own training footprint | #2-list carbontracker | "Climate AI that is itself low-carbon" closer |
| F14 | **Historical replay mode** — re-run the system on the Algeria MARS-S2L event and other known super-emitters; show we "find" confirmed leaks | Killer-citation strategy | Proof-by-replication: the strongest credibility move available |

---

## 4. Research Foundation

### 4.1 Papers (the spine of every technical claim)

| Paper | arXiv | Role in MethaneOps |
|---|---|---|
| STARCOP: Semantic segmentation of methane plumes (Nature Sci. Rep. 2023) | — (Nature s41598-023-44918-6) | Core detector lineage; 167k+ annotated tiles; zero-shot AVIRIS→EMIT +40% F1; −41.8% FP vs matched filter |
| AttMetNet — attention U-Net, NDMI fusion, focal loss | 2512.02751 | Baseline architecture upgrade for our detector head |
| SHAP artifact-vs-plume classification | 2605.27236 | Trust Engine layer 2 |
| Physics-informed dual-mode post-processing | 2605.24273 | Sub-USP 2 (screen/sniper modes) |
| MARS ensembling, 74% false-detection cut, 11-month ops | 2511.07719 | Trust Engine layer 1 |
| MARS-S2L: Algeria 27 kt/yr verified shutdown | 2511.21777 | The hero story + historical replay target |
| UnorthoDOS: onboard detection w/o orthorectification | 2509.00626 | Sub-USP 1 (edge/onboard) |
| MethaneAIR → MethaneSAT transfer learning | — | Sub-USP 3 recipe |
| H-MRCNN (WACV 2020) | — | Ensemble-detector reference (432-channel AVIRIS-NG) |
| Uncertainty-aware surrogates (PREDICT) | 2411.08039 | F9 certificates |
| Input-perturbation probabilistic AI weather | 2511.17176 | F4 cheap ensembles |
| TimeSHAP multi-hazard temporal XAI | 2507.22962 | F5 |
| EmeraldMind KG-RAG greenwashing verification | 2512.11506 | F2 alert dossiers + abstention |
| UrbanDIFF diffusion LST inpainting | 2512.17782 | F6 cloud-gap guard |
| Climate-misinformation dataset (CCCM) | 2004.14907 | F2's "responsible abstention" framing |

### 4.2 Repos (all verified, all usable)

| Repo | License | What we take |
|---|---|---|
| `spaceml-org/STARCOP` | GPL-3.0 | `pip install`-able package; training scripts (Hydra); **Colab inference on AVIRIS + raw EMIT .nc**; models on HF `isp-uv-es/starcop`; mag1c/RGB input-product recipes |
| `spaceml-org/plume-hunter` | MIT | UnorthoDOS pipelines; ortho + unortho training configs; edge inference code |
| `satish1901/Methane-detection-from-hyperspectral-imagery` | MIT | H-MRCNN ensemble-detector reference; Mask-RCNN plume instances (legacy TF — use as method reference, not runtime) |
| HF dataset `SpaceML/UnorthoDOS` | — | Ortho/unortho EMIT cubes + masks (onboard experiments) |
| Zenodo STARCOP dataset (10.5281/zenodo.7863343) | — | Full annotated corpus (167k+ tiles); mini-subsets on Google Drive for fast bootstrapping |
| HF models `isp-uv-es/starcop` | — | Pretrained U-Net checkpoints → our starting weights |
| FiftyOne (voxel51) | — | F11 evidence explorer |
| `lfwa/carbontracker` | — | F13 green-AI logging |
| Flower (adap/flower) | — | (Optional stretch) federated fine-tuning across regional "clients" |
| `neo4j-product-examples/ds-supply-chain-use-cases` | — | (Optional) operator-asset graph for the KG-RAG dossier |

### 4.3 Data sources

| Source | Access | Use |
|---|---|---|
| NASA EMIT (ISS hyperspectral) | Earthdata login, ~1 scene/orbit, near-real-time | Primary live-demo sensor (STARCOP has direct `.nc` Colab demo) |
| Sentinel-2 (S2L2A) | Copernicus / Sentinel Hub — free tier | Wide-area daily screening (SWIR bands 7/8/9) |
| AVIRIS-NG campaigns | STARCOP Zenodo mirror | Training-rich archive |
| ERA5 winds (10 m U/V) | Copernicus CDS API | Plume physics + mass-balance quantification |
| TROPOMI (Sentinel-5P) | Copernicus | Regional "hot zone" prior to prioritize scenes (F8 tasking) |
| Oil & gas infrastructure polygons | public datasets (e.g., EDF/IEA facility layers) | Source attribution prior |

**Licensing note:** STARCOP is GPL-3.0 → if we distribute code linking it, our repo is GPL-3.0 too. plume-hunter + H-MRCNN are MIT. Plan: keep our service-layer code separate from GPL model code, or embrace GPL for the hackathon (fine for demos; flag for commercialization).

---

## 5. System Architecture

```
                        ┌─────────────────────────────────────────────┐
                        │              🛰️ DATA LAYER                  │
                        │  EMIT NRT ─ Sentinel-2 ─ AVIRIS-NG ─ TROPOMI │
                        │  ERA5 winds ─ facility polygons             │
                        └──────────────────────┬──────────────────────┘
                                               │
                        ┌──────────────────────▼──────────────────────┐
                        │           ⚙️ INGEST & PREP                  │
                        │  scene search (sentinelsat/earthaccess)      │
                        │  SWIR band extraction · mag1c/NDMI products │
                        │  cloud-guard (F6 diffusion precheck)        │
                        │  [EDGE VARIANT: raw unortho tiles → ONNX]    │
                        └──────────────────────┬──────────────────────┘
                                               │
     ┌─────────────────────────────────────────▼─────────────────────────────────────┐
     │                        🧠 DETECTION CORE (Sub-USP 1/3)                       │
     │  AttMetNet-style U-Net: NDMI+RGB fusion · attention gates · focal loss        │
     │  Ensemble of 3–5 members (different seeds/products/archs) — MARS-style       │
     │  Pretrained from HF: isp-uv-es/starcop  |  Trained on: STARCOP + UnorthoDOS   │
     │  Input-perturbation uncertainty (F4) · deep-ensemble certificates (F9)       │
     └──────────────────────┬──────────────────────────────────────────────────────┘
                            │
     ┌──────────────────────▼─────────────────────┐
     │        🛡️ TRUST ENGINE  (👑 BOSS USP)       │
     │  L1 ensemble consensus (74% FP cut)        │
     │  L2 SHAP artifact-vs-plume classifier      │
     │  L3 physics check (ERA5 + mass balance)     │
     │  Output: VERIFIED_PLUME | KILLED_ARTIFACT  │
     │          | ABSTAIN (low evidence)          │
     └──────────────────────┬────────────────────┘
                            │
     ┌──────────────────────▼─────────────────────────────────────────────┐
     │  📐 QUANTIFY & ATTRIBUTE (Sub-USP 2 + F7/F8)                       │
     │  plume-physics surrogate → kg/hr · source pin-point · tasking MIP  │
     │  dual-mode: SENTINEL (sensitive) ⇄ SNIPER (precise)                │
     │  TimeSHAP persistence (F5) · source-free site adaptation (F10)      │
     └──────────────────────┬─────────────────────────────────────────────┘
                            │
     ┌──────────────────────▼─────────────────────────────────────┐
     │  🌍 DELIVERY: 3D Command Center (F1 globe, F11 explorer)    │
     │  KG-RAG evidence dossiers + abstention (F2)                 │
     │  $$$ exposure calculator (F3) · alerts (F12) · replay (F14) │
     │  [EDGE DEMO: Raspberry Pi 5 running the quantized detector] │
     └────────────────────────────────────────────────────────────┘
```

### Repo layout

```
methaneops/
├── ops_ingest/        # scene search, band extraction, mag1c/NDMI, ERA5 join
├── ops_detect/        # ensemble detector, training configs (Hydra), ONNX export
├── ops_trust/         # SHAP artifact classifier, consensus, physics check
├── ops_quantify/      # plume surrogate, mass balance, dual-mode switch
├── ops_tasking/       # MIP downlink/scene scheduler
├── ops_reports/       # KG-RAG dossier generator (abstention-aware)
├── ops_api/           # FastAPI: /scenes /detections /alerts /verify
├── ops_ui/            # Next.js + CesiumJS globe; Streamlit ops dashboard
├── ops_edge/          # Raspberry Pi deployment scripts (onboard profile)
├── notebooks/         # 00_bootstrap → 09_replay_algeria
└── eval/              # metrics harness, F1/FP-per-tile, uncertainty calibration
```

---

## 6. Build Plan

### Phase 0 — Bootstrap (Day 1)
- [ ] Run STARCOP Colab AVIRIS + EMIT inference demos as-is (zero risk, immediate screenshots)
- [ ] Download STARCOP mini training subset + UnorthoDOS from HuggingFace
- [ ] Set up conda envs (`starcop_env`, `plume_hunter`), verify GPU/CPU paths
- [ ] Register Earthdata + Copernicus credentials; test one EMIT `.nc` pull + one ERA5 wind fetch

### Phase 1 — Detection Core (Days 2–5)
- [ ] Fine-tune AttMetNet-style U-Net (NDMI fusion + focal loss) from `isp-uv-es/starcop` weights on STARCOP subset
- [ ] Train 3 ensemble members (seed × input-product variation: mag1c, mag1c+RGB, NDMI variant)
- [ ] Export best member to ONNX + INT8 quantization; benchmark on Raspberry Pi 5 (Sub-USP 1 demo asset)
- [ ] Metrics harness: F1, FP-per-tile (the MARS metric), zero-shot EMIT eval (Sub-USP 3)

### Phase 2 — Trust Engine (Days 6–8) 👑
- [ ] SHAP artifact classifier (features: multi-band ratios, terrain context, plume morphology, wind alignment)
- [ ] Consensus layer (majority + IoU-threshold voting)
- [ ] Physics check (ERA5 wind consistency + mass-balance plausibility)
- [ ] ABSTAIN state with evidence-scarcity flag (F2 abstention)
- [ ] Unit test: feed known artifacts (coastline/terrain cases from STARCOP) → verify kills

### Phase 3 — Quantify & Attribute (Days 9–11)
- [ ] Gaussian-plume surrogate training (synthetic plumes over ERA5 wind grid) → instant kg/hr
- [ ] Dual-mode post-processing switch (Sub-USP 2)
- [ ] TimeSHAP persistence timeline; source-free BN-adaptation for one held-out basin
- [ ] Tasking MIP (PuLP/CBC): maximize expected detections under a downlink budget

### Phase 4 — Command Center & Delivery (Days 12–15)
- [ ] FastAPI backend + PostGIS detections store
- [ ] CesiumJS globe: plume trails with wind drift, satellite orbit sweeps, evidence popups
- [ ] Streamlit ops dashboard: queue of detections w/ verify/kill/abstain, FiftyOne tab (F11)
- [ ] Alert pipeline: Slack webhook + WhatsApp (Twilio) with evidence card
- [ ] KG-RAG dossier generator: templated case file per verified plume (F2)
- [ ] $$$ calculator widget (F3); carbontracker badge (F13)

### Phase 5 — Validation, Replay & Pitch (Days 16–18)
- [ ] **Algeria replay (F14):** run pipeline on the MARS-S2L event scene → "we found it too" card
- [ ] Live NRT demo dry-run: today's EMIT/S2 scene → alert on phone
- [ ] Freeze demo script (§8), record backup video, write one-page judging handout

### ⚡ Hackathon-weekend fallback (if compressed to 48h)
Phase 0 → Phase 1 (single fine-tuned STARCOP model + 1 extra ensemble member) → Trust Engine L2-only → globe UI + WhatsApp alert + Algeria replay. Cut: F5–F8, F10, MIP, diffusion guard.

---

## 7. Evaluation & KPIs

| Metric | Target | Method |
|---|---|---|
| Plume F1 (EMIT zero-shot) | ≥ baseline STARCOP (+40% over mag1c) | STARCOP eval split |
| False positives per tile | −70% vs single model | MARS operational metric |
| Artifact kill rate | ≥ 95% on labeled artifact set | SHAP classifier test set |
| Quantification error (kg/hr) | within ±30% of published rates | STARCOP annotated emission rates |
| Edge latency (Pi 5, INT8) | < 2 s / tile | benchmark script |
| Alert latency (scene→phone) | < 5 min end-to-end | timed dry-run |
| Abstention calibration | abstained set has genuinely ambiguous cases | manual audit of 50 |

---

## 8. Demo Script (4 minutes)

1. **(0:00) The globes opens black.** "Methane is 30% of warming. A handful of leaks cause most of it. Here's today's sky." — globe lights up with EMIT/S2 coverage sweep.
2. **(0:40) Live detection.** Fresh scene streams in; ensemble runs; raw detections appear **including 2 fakes** — deliberately. "Watch the Trust Engine work."
3. **(1:20) The kill.** One plume flickers red → SHAP panel: "terrain artifact — spectral signature matches elevation, not methane." It dies on screen. **Second survives all 3 layers** → turns verified green with uncertainty halo + kg/hr counter.
4. **(2:10) The dossier.** Click plume → KG-RAG case file: bands, wind physics, persistence timeline (TimeSHAP), source facility, abstention statement. "This is litigation-grade evidence."
5. **(2:50) The money.** $$$ calculator: "at EPA rates this leak is $X per week." Phone buzzes — WhatsApp alert lands on stage.
6. **(3:20) The edge + the proof.** Cut to Raspberry Pi running the same detector INT8. "Our flight profile." Close on Algeria replay: "This exact pipeline found a 27,000-tonne leak. It got shut down. We're making that a product, not a paper."

---

## 9. Business Model (one slide)

- **Operators (SaaS):** per-site monitoring, avoid EPA fees + EU MRV compliance — $$
- **Regulators/NGOs:** regional screening licenses (UNEP MARS-style)
- **MRV/verification:** per-dossier evidence fees for carbon markets & litigation
- **Edge/onboard:** licensing the flight-profile detector to smallsat operators
- Moat: Trust Engine + cross-sensor zero-shot = only system that scales to new satellites without new labels

---

## 10. Risks & Mitigations

| Risk | Mitigation |
|---|---|
| EMIT NRT scene unavailable on demo day | Cache 3 fresh scenes; historical replay is scripted fallback |
| Live artifact-free day (nothing to kill) | Keep one seeded artifact scene in the queue — the kill is the show |
| SHAP classifier immature | Consensus + physics layers still gate alerts; abstain is an acceptable demo state |
| GPL-3.0 (STARCOP) contamination | Isolate GPL model code in `ops_detect/`; service layer MIT |
| H-MRCNN is TF≤1.8 legacy | Method reference only; runtime is our PyTorch/ONNX stack |
| Wind data lag vs scene | ERA5 5-day window tolerance; abstain if wind missing |

---

## 11. Fast Links (the working set)

- **Colab inference (AVIRIS):** https://colab.research.google.com/github/spaceml-org/STARCOP/blob/master/notebooks/model_demos_AVIRIS.ipynb
- **Colab inference (raw EMIT .nc):** https://colab.research.google.com/github/spaceml-org/STARCOP/blob/master/notebooks/inference_on_raw_EMIT_nc_file.ipynb
- **Colab dataset exploration:** https://colab.research.google.com/github/spaceml-org/STARCOP/blob/master/notebooks/dataset_exploration.ipynb
- **Pretrained models:** https://huggingface.co/isp-uv-es/starcop
- **UnorthoDOS dataset:** https://huggingface.co/datasets/SpaceML/UnorthoDOS
- **Full dataset (Zenodo):** https://doi.org/10.5281/zenodo.7863343
- **Repos:** `spaceml-org/STARCOP` · `spaceml-org/plume-hunter` · `satish1901/Methane-detection-from-hyperspectral-imagery`
- **Papers:** arXiv 2512.02751 (AttMetNet) · 2605.27236 (SHAP artifacts) · 2605.24273 (dual-mode) · 2511.07719 (MARS ensemble) · 2511.21777 (Algeria) · 2509.00626 (UnorthoDOS)
- **Tools:** earthaccess · sentinelsat · FiftyOne · CesiumJS · FastAPI · PuLP/CBC · carbontracker

---

*MethaneOps — detect fast, trust what you send, price what you find.*
