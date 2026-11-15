# ARCHEN LIVE — Methane Detection-to-Mitigation Operations Platform

**Version:** Live Blueprint 1.0  
**Replaces:** V9 retrospective-first mission and V10 two-mode product plan  
**Build environment:** Google Antigravity  
**Product category:** Live methane intelligence, investigation and response operations  
**Primary delivery target:** One production-shaped, end-to-end live pilot for a defined customer watchlist; architecture supports expansion to additional regions, customers and sensors.

---

## 0. The mission

Build **Archen**, a live methane response platform that turns newly available satellite observations into prioritized investigations, routes evidence to authorized people who can act, manages the response, and checks subsequent observations for evidence of change.

> **Archen helps organizations find methane emissions sooner, decide what deserves investigation, coordinate a response, and verify what the available evidence shows afterwards.**

The operational loop is:

**DISCOVER → SCREEN → CHALLENGE → ESCALATE → PRIORITIZE → ASSIGN → MITIGATE → RE-OBSERVE → REPORT**

Archen is not a satellite, an emergency-response authority, or a repair contractor. It cannot physically prevent emissions. Its climate value comes from reducing the time and friction between an observation and a real inspection or repair, then preserving evidence of the response. The product must distinguish a candidate, an investigation, a stakeholder-reported repair, and an independently supported environmental outcome.

### Product promise

A customer should be able to open Archen and answer:

1. What new methane-relevant observations have arrived for the areas we monitor?
2. Which observations are suitable, and which deserve investigation first?
3. What evidence supports or weakens each candidate?
4. What should be checked next, and what higher-resolution methane data is available?
5. Who is responsible for the next action, what has happened, and what evidence is still missing?
6. What do suitable follow-up observations show after the reported action?

### The product's detection boundary

The first commercial release targets **large, satellite-observable methane events and persistent/recurring super-emitter candidates** within configured watchlists. It is not a replacement for continuous ground sensors, aircraft surveys or facility leak-detection-and-repair (LDAR) programmes. Small leaks, short-lived releases, cloud-obscured scenes and events below a sensor's detection capability may not be observed. Product messaging must state this boundary clearly.

“Live” means Archen discovers and processes new provider observations as they become available, then maintains the response workflow. It does not mean continuous imaging, guaranteed daily coverage of every AOI, or instant detection at the moment an emission starts.

### Commercial focus

Build for one primary workflow: **an analyst or methane-response team monitoring an organization’s selected operating areas and coordinating investigations with authorized asset owners or responsible agencies.**

Do not build separate products for regulators, operators, NGOs, researchers and investors in the first release. Support these users later through roles and permissions, not separate applications.

---

## 1. Non-negotiable product and science rules

These rules outrank visual design, AI features, speed of implementation and demo preferences.

1. **No fabricated live status.** Every observation, event, source timestamp and processing state must be backed by a provider record or Archen job record. A demo fixture must be visibly labelled `DEMO / HISTORICAL`.
2. **No facility attribution from TROPOMI alone.** TROPOMI is regional screening evidence; its native footprint is kilometre-scale. A candidate near infrastructure is not proof that the infrastructure caused it.
3. **No optical-image methane claim.** Sentinel-2 RGB, false colour or a segmentation mask alone is not methane confirmation. Sentinel-2 may provide location/context or a separately validated research analysis, not primary methane evidence in this MVP.
4. **No emission-rate numbers without a validated method.** Do not display tonnes/hour, tonnes/day or avoided tonnes unless an implemented method has independent validation, documented wind inputs, uncertainty, sensitivity and applicability limits.
5. **No causal mitigation claim from non-detection.** A follow-up non-detection means only that methane was not detected in that suitable observation. It does not prove zero emissions or that a reported repair caused the change.
6. **Context cannot create a detection.** Facility maps, company records, land use, pipelines, flares and asset boundaries can help investigate a candidate; they cannot turn a non-detection into a methane event.
7. **AI cannot set claims or send alerts.** ML models may propose masks, labels, uncertainty and next-observation options. A deterministic, versioned policy engine controls claim states. A human approves external notifications and material case decisions.
8. **Abstention is a valid result.** If observability, data quality, transport assumptions or independent evidence are insufficient, Archen must say so.
9. **Preserve source lineage.** Never overwrite a raw observation or silently replace an NRTI result with OFFL. Link versions and re-evaluate affected events.
10. **Commercial rights are a release gate.** Every provider product, model, training dataset and third-party layer must have a recorded licence and permitted-use decision before it enters a commercial workflow.

---

## 2. Live sensor and data strategy — minimum viable sources

### 2.1 Primary live screening: Sentinel-5P / TROPOMI CH₄

This is the core broad-area screening stream.

**Use:** Sentinel-5P Level-2 methane total-column products, retaining the native sounding footprints and source product metadata.

**Required streams:**
- `NRTI`: near-real-time methane product, available within approximately six hours of sensing and delivered in five-minute granules.
- `OFFL`: offline full-orbit product, generally available a few days after acquisition.
- `RPRO`: historical reprocessed data for backtesting and baseline comparison where available; not a live feed.

**Critical operational detail:** the current CH₄ product readme says NRTI data is available for only about one month after sensing. The live collector must therefore discover and persist NRTI assets continuously; a weekly or monthly archive search is not sufficient. Start with a configurable hourly catalogue poll, then tune it against provider rate limits and observed release cadence. The worker must catch up after outages while the products remain available.

**Product handling requirements:**
- Discover using the Copernicus Data Space Ecosystem catalogue. Use STAC where the required collection and fields are exposed; use OData as the supported fallback for discovery/download. Do not assume every product/timeliness collection is present in every API surface.
- Authenticate product downloads using the CDSE-supported OAuth2 flow. Store refresh/access credentials in environment secrets, not source control.
- Parse original NetCDF files; do not use screenshots, portal map tiles or pre-rendered images as analytical inputs.
- Preserve `methane_mixing_ratio_bias_corrected`, `qa_value`, precision/uncertainty fields, geolocation/corner coordinates, viewing geometry, cloud and other quality diagnostics. Follow the current product readme for the processor version actually ingested.
- Apply the product-readme recommendation `qa_value > 0.5` as the initial quality gate. Record the threshold and allow it to be changed through a versioned configuration, not by silent code edits.
- Use `land_fraction` when available and implement the product-readme warning about excluding mixed land-water boundary pixels (`0 < land_fraction < 0.8`) for affected product versions. Where the variable is absent, record that the check was unavailable; do not fabricate it.
- The newer `quality_flag_experimental` is an experimental ML-based quality classification (0 is the most selective/highest-quality class; 1–3 progressively include more data). Preserve and display it as a diagnostic. Do not silently treat it as ground truth or replace the operational `qa_value` gate until Archen has evaluated its incremental value.
- Respect the current product's usable swath/geometry constraints. Persist view zenith angle and processor version; do not compare incompatible footprints as if they were identical.
- Retain each NRTI and OFFL item separately. Link them using a `related_product` / `supersedes` relationship and rerun the relevant analysis when OFFL arrives. NRTI and OFFL have different cloud-mask pathways, so disagreement must be visible rather than hidden.

**Scientific role:** regional anomaly screening and prioritization of large, potentially observable events only. Never identify a specific facility, pipe, well or company from TROPOMI alone. TROPOMI detection sensitivity varies with plume strength, wind, scene/retrieval quality and atmospheric conditions; absence of a candidate is not proof of zero emissions.

### 2.2 Higher-resolution methane evidence: NASA EMIT

EMIT is the primary high-resolution methane product in the commercial MVP because its L2B methane-enhancement product is methane-sensitive and provides more than a generic optical image.

**Use:** NASA EMIT L2B Methane Enhancement V002 (`EMITL2BCH4ENH.002`).

Each captured scene provides three 60 m Cloud Optimized GeoTIFF products:
- methane enhancement;
- methane uncertainty;
- methane sensitivity.

The V002 enhancement product is generated for all captured scenes, not only scenes in which a plume complex was identified. The current catalogue lists a spatial extent of approximately 54°N to 54°S. Temporal coverage is variable; EMIT is opportunistic, not daily or guaranteed over a candidate location. An AOI inside the nominal latitude extent is not proof that a usable scene exists. Archen must query actual footprint intersections and live asset availability. If a pilot AOI is outside EMIT coverage, the product must show that limitation and an additional high-resolution provider must be separately licensed before promising that capability.

**Implementation:**
- Discover scenes through the NASA Earthdata/LP DAAC catalogue interface (use a supported machine-readable API such as CMR where available).
- Query by candidate corridor and time window; store the scene/asset identifiers and coverage footprint before downloading.
- Use Earthdata-supported authentication for protected downloads. Use COG windowed reads to process only relevant areas where possible.
- Preserve enhancement, uncertainty and sensitivity together. A high enhancement without sensitivity/uncertainty context is not sufficient for a strong claim.
- Extract candidate plume geometry using a transparent baseline first (sensitivity-aware thresholding, connected components, spatial coherence and configurable physical checks). Keep the raw arrays and intermediate masks available for audit.
- Treat the provider's separate plume-complex product, when available, as an independent provider product. Do not mislabel it as an Archen-created segmentation.

**Scientific role:** higher-resolution methane-sensitive evidence. It can strengthen or weaken a regional candidate, but the product's actual uncertainty, sensitivity, coverage and scene suitability remain visible.

### 2.3 Meteorology: ECMWF operational open forecast data

Wind is required for a plausible downwind search corridor and must be treated as uncertain. Do not use a single surface wind vector as unquestioned truth for a vertically integrated satellite column.

**Default source:** ECMWF IFS open forecast data. Use pressure-level U/V wind components and relevant surface fields around the acquisition time. The current open-data service documents global 0.25° products and a newer 0.1° IFS tier; begin with the simpler supported stream and add the finer tier only when its availability and processing cost justify it. Preserve model run time, forecast step, vertical level, grid and source file.

The open-data catalogue is a rolling archive (currently the latest 12 forecast runs, approximately 2–3 days). Ingest the required wind fields when processing a live observation and persist them with the event; do not assume the source will retain them indefinitely. The 0.1° IFS tier was introduced in October 2026 and is published about two hours after the 0.25° tier; the 0.1° pressure-level and surface files are split. Start with the 0.25° product for the first implementation, then test whether 0.1° materially improves candidate-corridor sensitivity enough to justify the additional data volume. Use the ECMWF open-data terms and required attribution.

**Wind rules:**
- Use the closest relevant pressure levels/profile available; store the selected levels and explain the selection.
- Compare plausible levels and wind perturbations to create a wind-sensitivity envelope.
- If wind data is missing, stale, spatially coarse or inconsistent, show the limitation and widen/withhold the transport-based inference.
- ERA5/ERA5T may support retrospective analysis, not be presented as a real-time wind feed.

### 2.4 Optional providers — never hard dependencies in the commercial MVP

- **Carbon Mapper:** useful high-resolution methane observations, but its current public terms restrict use to non-commercial purposes unless separate permission is obtained. Build a provider adapter only after Archen has written commercial authorization. Do not pipe public Carbon Mapper data into a paid service by default.
- **UNEP MARS / Eye on Methane:** valuable public case context and external reference. Public data is released on a delay (generally 30 days after detection or notification under the current policy), so it is not Archen's primary live alert feed. The MARS dataset terms are non-commercial; keep it out of the commercial product unless separately licensed.
- **CH₄Net:** research evidence for Sentinel-2 plume segmentation, but its Hugging Face dataset is gated and declares CC BY-NC-ND 4.0. It is not a mandatory dependency and must not be used for commercial model training/deployment without explicit rights. Its Sentinel-2 model must not be transferred to EMIT without separate validation.
- **Sentinel-2:** optional visual/context layer for analysts. Not required for methane claims or first release.
- **Commercial satellite providers (for example, GHGSat or licensed Carbon Mapper/Tanager offerings):** future adapter only after a contract, access method, cost and redistribution rights are approved.

### 2.5 Data products that must not be confused

| Data | Archen role | Not permitted conclusion |
|---|---|---|
| TROPOMI CH₄ NRTI/OFFL | Regional screening | Facility attribution or point-source confirmation |
| EMIT L2B enhancement + uncertainty + sensitivity | High-resolution methane evidence | Automatic proof of source ownership or action |
| ECMWF winds | Transport/corridor sensitivity | Exact plume path or source location without uncertainty |
| Sentinel-2 RGB/optical | Context only | Methane detection from appearance alone |
| Facility / pipeline / operator layers | Investigation context | Evidence that the nearest asset emitted the methane |
| Follow-up observation | Post-action evidence | Causal proof that repair stopped emissions |

---

## 3. What Archen actually does — end-to-end live workflow

### Stage A — Watchlists and operational scope

Users create watchlists from one or more geospatial areas of interest (AOIs), asset records or polygons. The first customer pilot must have a bounded initial geography and a defined list of monitored areas; do not promise exhaustive global facility-level monitoring from day one.

Each AOI may contain:
- polygon/point geometry and CRS;
- customer-provided facility/asset metadata (optional);
- organization owner and authorized response roles;
- priority/contact rules;
- preferred notification channels;
- monitoring window and report settings.

Asset information is context, not detection evidence. Access to sensitive facility records is tenant-scoped.

### Stage B — Continuous discovery and ingestion

1. Scheduler polls the CDSE methane product catalogue on a configurable cadence.
2. Discover new NRTI granules and reconcile missed catalogue windows.
3. Deduplicate by provider, collection, product ID, processor/version and sensing interval.
4. Persist catalogue metadata immediately; download the original product when available.
5. Verify checksum/size, parse NetCDF metadata, validate geometry/time and store the raw file in object storage.
6. Enqueue an idempotent processing job.
7. Poll for corresponding OFFL products; preserve them separately and link them to NRTI.
8. Query/persist matching ECMWF wind fields as close as practical to the observation time.
9. Search NASA EMIT coverage only for candidate corridors or configured priority AOIs, not every global tile on every run.

Every source and job exposes `discovered_at`, `sensed_at`, `published_at` (if supplied), `downloaded_at`, `processed_at`, version and current status.

### Stage C — Quality and observability gate

Before searching for methane anomalies, evaluate whether the observation can support the intended analysis.

Check and record:
- product type and processor version;
- geolocation and footprint validity;
- quality flags and retrieval uncertainty;
- cloud/scene quality and available diagnostics;
- viewing geometry and usable swath;
- land fraction / mixed land-water warning where available;
- AOI intersection and valid sounding count;
- missing or invalid measurements;
- wind availability and age for later transport analysis.

Produce one of:
- `NOT_YET_EVALUATED`;
- `UNSUITABLE / NOT_OBSERVABLE`;
- `OBSERVABLE_FOR_SCREENING`.

An unsuitable or missing observation is not a negative methane observation.

### Stage D — Two-pass candidate screening

Retain the V7/V9 scientific separation of anomaly screening from transport interpretation.

**Pass 1 — Observation-only regional anomaly screen**
- Operate on bias-corrected native TROPOMI footprints after the documented quality gate.
- Build an adaptive local background using valid nearby observations and/or an appropriate temporal baseline; document the baseline region, time window and number of samples.
- Use robust statistics and outlier controls; do not hard-code one universal ppm threshold for every geography and season.
- Calculate anomaly magnitude, uncertainty, spatial coherence, footprint support and background sensitivity.
- Generate a `REGIONAL_SCREENING_CANDIDATE` only when the configured screen is met; otherwise `NO_CANDIDATE` or `ABSTAIN` with reason.
- No wind-based source attribution is allowed in Pass 1.

**Pass 2 — Candidate-centred atmospheric challenge**
- Retrieve the matched ECMWF fields and construct downwind corridor hypotheses for plausible vertical levels and wind perturbations.
- Test whether the candidate remains plausible under alternate wind layers, background regions and quality filters.
- Compare later OFFL reprocessing when it arrives.
- Search within the wind-informed corridor for suitable EMIT scenes/products.
- Record where the corridor is unstable or the candidate fails a sensitivity test.

**Do not double count:** adjacent five-minute NRTI granules, overlapping footprints, or NRTI/OFFL representations of the same sensing period must be linked as related evidence, not counted as independent confirmations.

### Stage E — Falsification envelope

Every material candidate has an explainable challenge panel:

1. **Retrieval / artifact sensitivity:** effect of QA choice, experimental quality flags, viewing geometry, cloud and other product diagnostics.
2. **Background sensitivity:** effect of reasonable alternate background zones and temporal baselines.
3. **Wind sensitivity:** effect of plausible pressure levels, wind fields and vector perturbations.
4. **Product-lineage sensitivity:** whether NRTI and later OFFL products agree, disagree or differ because of documented processing/cloud-mask changes.
5. **Independent evidence:** whether an EMIT methane-sensitive product supports, weakens or cannot assess the candidate.

Do not collapse this into an unexplained “AI confidence” number. Show each dimension and the resulting claim policy.

### Stage F — Higher-resolution escalation and segmentation

For a candidate, search the EMIT L2B archive for intersecting scenes in a configurable acquisition window. Store both positive and negative search results, including “no scene available”.

For each available scene:
- confirm candidate corridor coverage;
- inspect enhancement, uncertainty and sensitivity together;
- run a transparent matched-filter/product-aware baseline;
- derive plume-like connected regions and geometry;
- preserve the source raster, processing configuration, mask and intermediate statistics;
- label result `HIGH_RES_CANDIDATE`, `METHANE_EVIDENCE_WEAK`, `NO_SUPPORT_IN_THIS_SCENE`, or `NOT_ASSESSABLE`.

Do not require EMIT coverage for every regional candidate. A missing scene is an observation gap, not evidence that the plume does not exist.

### Stage G — Triage and next-observation planner

Archen must help the analyst decide what to do next, not just render a point on a map.

Show a transparent **triage priority** based on separately visible inputs such as:
- evidence strength and robustness;
- recency and persistence across genuinely distinct observations;
- potential consequence, only where a defensible scale indicator exists;
- proximity to customer-identified critical assets (context only);
- actionability: suitable imagery, access/contact pathway and response ownership.

Do not label the priority score a probability, emission rate or measured climate impact. Allow the organization to configure its prioritization policy and retain the policy version used for each decision.

The next-observation planner should rank feasible opportunities using:
- upcoming known satellite coverage/acquisition opportunities where catalogues support them;
- candidate corridor and geographic coverage;
- weather/cloud and illumination suitability where the relevant forecast/metadata are available;
- expected information gain / ability to discriminate competing hypotheses;
- source latency, access restrictions and acquisition cost.

The planner may recommend when to re-check public catalogues or when a new suitable scene is likely. It cannot task or steer a satellite and must not promise an acquisition.

### Stage H — Investigation packet and response operations

When a candidate crosses the configured review threshold, create an investigation record containing:
- event summary written from structured evidence;
- observation timeline and provider links;
- map of native footprints, candidate area and wind corridor;
- quality/observability findings;
- falsification envelope;
- EMIT search result and analysis, if available;
- attribution level and explicit unknowns;
- recommended next checks;
- source provenance and evidence manifest.

An analyst must review the packet before it leaves the organization. The first release must support in-app assignment and downloadable/shareable evidence packets. Email/webhook integration is enabled only after a customer configures an authorized channel and a human approves the recipient and message.

**Response lifecycle:**
`NEW → TRIAGED → REVIEWED → ASSIGNED → INVESTIGATION OPEN → ACTION REPORTED → FOLLOW-UP DUE → OUTCOME REVIEWED → CLOSED / UNRESOLVED`

Keep `stakeholder-reported action` separate from `independently observed outcome`. Capture who changed a state, when, why, and which evidence supports it.

### Stage I — Follow-up and outcome verification

After a repair/mitigation is reported or an investigation remains open:
- create a follow-up observation task;
- query subsequent TROPOMI and, when relevant, EMIT data for the same corridor;
- assess whether each scene is suitable and comparable to the initial evidence;
- compare signal, uncertainty, wind and observation conditions;
- classify the follow-up as `PLUME_DETECTED_AGAIN`, `NOT_DETECTED_IN_SUITABLE_OBSERVATION`, `NOT_COMPARABLE`, or `NO_FOLLOW_UP_DATA`;
- retain the repair report, inspection record or other submitted evidence as stakeholder-provided until independently checked.

The strongest allowed default statement is: **“The plume was not detected in the available suitable post-action observations.”** A causal claim that the action stopped emissions is prohibited unless separately established by a suitable independent method.

---

## 4. Claim policy and decision authority

Do not use one vague confidence percentage to express all scientific and operational states. Maintain separate state dimensions.

### 4.1 Observability state

- `NOT_EVALUATED`
- `UNSUITABLE / NOT_OBSERVABLE`
- `OBSERVABLE_FOR_SCREENING`
- `OBSERVABLE_FOR_HIGH_RES_ANALYSIS`

### 4.2 Evidence state

- `NO_CANDIDATE`
- `REGIONAL_SCREENING_CANDIDATE`
- `HIGH_RES_METHANE_CANDIDATE`
- `MULTI_SENSOR_CORROBORATED`
- `ABSTAIN`

`MULTI_SENSOR_CORROBORATED` requires genuinely independent methane-sensitive evidence; duplicated TROPOMI products do not count as separate sensors.

### 4.3 Attribution state

- `UNATTRIBUTED`
- `SOURCE_ASSOCIATION_POSSIBLE`
- `SOURCE_ASSOCIATION_SUPPORTED`
- `HUMAN_REVIEWED`

A source association is supported only with specific spatial/temporal evidence, competing-source consideration, valid geospatial records and documented review. Never automatically name an operator from the nearest infrastructure polygon.

### 4.4 Response state

Store separately from the scientific claim:
- `NOT_REVIEWED`
- `INVESTIGATION_OPEN`
- `STAKEHOLDER_CONTACTED` (only after an actual authorized send)
- `ACTION_REPORTED`
- `FOLLOW_UP_PENDING`
- `OUTCOME_REVIEWED`
- `CLOSED`

### 4.5 Deterministic claim engine

- The claim engine is versioned, testable and deterministic for the same evidence/configuration.
- It receives structured QA, screen outputs, independent-product evidence and sensitivity results.
- It outputs the states above with machine-readable reasons and evidence references.
- Models cannot update these states directly.
- A human can amend an operational decision with a reason; the original automated decision remains in the audit history.

---

## 5. AI features retained from V9 — only where they add value

The goal is not to maximize the number of AI models. The goal is to improve detection quality or shorten the time to mitigation without increasing false confidence.

| V9 capability | Live Archen implementation | Deployment gate |
|---|---|---|
| Plume segmentation | Start with a physics/product-aware EMIT baseline. Add an AI segmentation model for EMIT enhancement rasters only when an appropriate labelled set exists. | Must beat the same-input classical baseline on site-held-out and time-held-out data. Never transfer CH4Net/Sentinel-2 weights to EMIT without independent validation and commercial rights. |
| Artifact-versus-plume classifier | Initially use explicit QC rules and analyst-reviewed labels. Train a classifier only when artifact classes are actually labelled. | Demonstrate lower false-positive burden without losing unacceptable recall on independent scenes. |
| Conformal-calibrated abstention | Add a calibrated selective prediction layer for event-level candidate decisions when a sufficient independent calibration set exists. | Separate fit/calibration/test data; report empirical coverage, set size and abstention. State that distribution shift can break nominal guarantees. |
| Next-observation planner | Start as an explainable optimization/ranking engine using known coverage, time, scene suitability and information gain. | A learned planner is allowed only if it improves over a deterministic availability/quality heuristic in retrospective replay. |
| Grounded LLM alert writer | Convert approved structured event facts into a concise investigation packet with linked citations/source IDs. | Every factual sentence must map to stored evidence. No source, no claim. Deterministic template is mandatory fallback. LLM cannot set claim level, choose a recipient, or send an alert. |
| Outcome verifier | Deterministic temporal/observability comparison first; AI may summarize submitted response records. | Never infer causation. Evaluate against human-reviewed follow-up cases and show uncertainty. |

### AI acceptance rules

- Every model has a model card: intended use, data lineage, limitations, licence, training procedure, evaluation split, baseline and deployment decision.
- Split at event/site and time level; adjacent pixels or overlapping granules from the same event must not leak across train/test.
- Treat `unsuitable/unobservable` scenes separately from true negative scenes.
- Report event-level precision/recall, false positives per monitored area/time, abstention and calibration where relevant. Pixel IoU alone is not proof of operational value.
- Do not train on MARS or gated/non-commercial datasets for the commercial product unless licensing has been explicitly cleared.
- A model that fails its deployment gate stays out of the live decision path. Classical baselines remain fully functional.

---

## 6. Climate action: the differentiating product layer

Archen is not complete when it displays a plume. The action workflow is a first-class MVP feature.

### 6.1 What Archen must enable

- Convert a scientifically reviewed candidate into an investigation case.
- Assign an owner and response deadline inside the customer organization.
- Record inspection, repair or mitigation status and upload supporting documents.
- Share a traceable evidence packet with an authorized operator/regulator/contact after approval.
- Track acknowledgment, response and reported action without inventing a successful outcome.
- Schedule repeat observation and show whether the available data supports, weakens or cannot assess the reported outcome.
- Preserve the full timeline for audit and learning.

### 6.2 Real climate-impact accounting

Display three separate metric groups.

**Platform operations:** time from source publication to ingestion; time to candidate review; time to assign; notification delivery/acknowledgment; investigation closure time.

**Response outcomes:** inspections reported; repairs documented; actions independently reviewed; follow-up observations completed; recurrence detected; unresolved cases.

**Environmental outcomes:** measured/independently verified emission-rate change only when a suitable quantification and verification method supports it. Otherwise display `NOT QUANTIFIED`.

Never convert candidates, alerts, facility count or stakeholder-reported repairs into “tonnes of methane prevented”. Do not calculate CO₂e avoided from an unverified plume disappearance.

### 6.3 Responsible communications

- No automatic accusations, public ranking of named companies or public release of sensitive customer events.
- The customer controls recipients, permissions and external disclosure.
- Every external send requires human approval and an authenticated organization-owned integration.
- The system must show the difference between `drafted`, `approved`, `sent`, `delivered` and `acknowledged`.

---

## 7. Product experience and screens

Keep the interface professional, fast and analyst-oriented. A map is important, but every view must connect evidence to a decision or action.

### 7.1 Live Response Console

- New data feed with acquisition time and provider freshness.
- Watchlist map and current candidate clusters.
- Review queue sorted by transparent triage priority and recency.
- Source health: last successful poll, latest product discovered, queued jobs, failures and delayed providers.
- Separate `NO NEW OBSERVATION`, `PROCESSING`, `UNSUITABLE`, `NO CANDIDATE` and `CANDIDATE` states.

### 7.2 Event Investigation Workspace

- Event chronology with NRTI/OFFL lineage.
- Native TROPOMI footprints and observation-quality overlay.
- Pass 1 and Pass 2 results.
- Falsification envelope, wind corridor and alternative backgrounds.
- EMIT scene coverage, enhancement, uncertainty, sensitivity and segmentation overlay.
- Attribution state, claim rationale, unknowns and reviewer decision.

### 7.3 Response Operations

- Case owner, priority, due date, status and internal notes.
- Approved external contacts/channels.
- Evidence packet preview and export.
- Response and repair evidence uploads.
- Follow-up schedule and outcome status.

### 7.4 Model and Data Health

- Provider polling and ingestion latency.
- Product/parser failures and retry state.
- Processor/model/configuration versions.
- AI evaluation status and deployment gate.
- Dataset licence inventory and expiry/review flags.

Do not build a public-facing “global methane leaderboard” in the MVP. The first UI is a secure customer workspace.

---

## 8. Technical architecture

### 8.1 Architecture decision

Use a **modular monolith plus asynchronous workers**, not premature microservices. Separate provider adapters, science functions, claim policy and response operations into clear modules. Split services only when measured scaling or deployment needs justify it.

### 8.2 Recommended implementation baseline

If the repository already has a working, maintainable stack, inspect it and preserve it unless there is a demonstrated reason to change. Otherwise use:

- **Web:** TypeScript + React/Next.js; MapLibre GL for geospatial views.
- **API:** Python + FastAPI + Pydantic.
- **Scientific processing:** NumPy, SciPy, xarray/netCDF4 or h5netcdf, Rasterio/rioxarray, GeoPandas, Shapely, pyproj and GDAL-compatible tooling as needed.
- **Database:** PostgreSQL + PostGIS for AOIs, footprints, events, evidence relations and action records.
- **Object storage:** S3-compatible object storage for original NetCDF/COG assets, masks, manifests and reports. Local development may use MinIO; production uses an appropriate managed bucket.
- **Queue/cache:** Redis + one maintained Python worker framework (choose one; do not install multiple queue systems).
- **Deployment:** Docker Compose for local development; containerized API, scheduler and worker processes for pilot deployment.
- **Tests:** pytest for backend/science and a maintained frontend test stack; API contract and provider fixture tests.

Do not add blockchain, a vector database, a graph database, Kubernetes, Kafka, a microservice mesh or a 3D globe unless a measured product need justifies it. None is a launch prerequisite.

### 8.3 Logical modules

```text
archen/
  apps/
    web/                    # customer console
    api/                    # authentication, REST API, orchestration
  services/
    scheduler/              # provider polling and follow-up scheduling
    worker/                 # asynchronous download and processing jobs
  archen_core/
    providers/
      cdse_tropomi/
      nasa_emit/
      ecmwf_wind/
    ingestion/              # catalogue, download, checksum, deduplication
    geospatial/             # footprints, AOIs, intersections, corridors
    quality/                # product QA and observability
    screening/              # pass 1 and pass 2
    evidence/               # evidence families, lineage, manifest
    models/                 # model adapters and evaluation registry
    policy/                 # deterministic claim engine
    planning/               # next-observation ranking
    response/               # cases, tasks, approved contacts, outcomes
    reporting/              # evidence packet and grounded narrative
  migrations/
  tests/
  infra/
  docs/
```

The agent may adjust this layout after repository reconnaissance, but equivalent boundaries must remain.

### 8.4 Core entities / tables

At minimum define relational entities for:
- `organizations`, `users`, `memberships`, `roles`;
- `watchlists`, `areas_of_interest`, `assets`, `authorized_contacts`;
- `providers`, `provider_collections`, `products`, `product_relations`;
- `observations`, `observation_footprints`, `meteorology_assets`;
- `candidate_events`, `event_observations`, `event_evidence`;
- `quality_assessments`, `screening_runs`, `model_runs`, `model_versions`;
- `claim_decisions`, `review_decisions`;
- `investigations`, `tasks`, `notifications`, `stakeholder_responses`, `action_records`;
- `follow_up_tasks`, `outcome_assessments`;
- `evidence_packages`, `audit_events`, `job_runs`, `license_records`.

Every tenant-owned row must be scoped to an organization. Use database-enforced tenant isolation where practical (for example Postgres Row-Level Security) and test cross-tenant access explicitly.

### 8.5 Provider product contract

Every downloaded or discovered asset must have a normalized record with:

```json
{
  "provider": "CDSE",
  "collection": "Sentinel-5P L2 CH4 NRTI",
  "provider_product_id": "exact-provider-id",
  "product_version": "processor-and-collection-version",
  "sensing_start": "UTC timestamp",
  "sensing_end": "UTC timestamp",
  "published_at": "UTC timestamp or null",
  "discovered_at": "UTC timestamp",
  "downloaded_at": "UTC timestamp or null",
  "geometry": "native footprint geometry / reference",
  "asset_uri": "internal object-storage URI or provider URI",
  "sha256": "content hash when downloaded",
  "license_id": "resolved licence record",
  "ingestion_status": "discovered|queued|downloading|stored|failed"
}
```

Use actual values, not the example placeholders. Preserve provider fields and add normalized fields rather than discarding original metadata.

### 8.6 Job and failure semantics

- All ingestion/processing jobs are idempotent.
- Use deterministic idempotency keys from provider ID + product version + processing configuration.
- Retry transient failures with bounded exponential backoff and jitter.
- Route permanent product/parser errors to a dead-letter state with a human-readable reason.
- Enforce download size/time limits, concurrency limits and provider-specific rate limits.
- Keep the web/API responsive while workers process imagery.
- A failed EMIT query must not block TROPOMI screening; a failed wind source must not corrupt the observation record.
- Maintain job heartbeats, queue age, worker health, storage usage and provider freshness metrics.

### 8.7 API surface

Expose versioned endpoints (exact route naming can be decided by the agent) for:
- authentication/session and organization membership;
- watchlists/AOIs/assets;
- observation/product catalogue and source health;
- event queue and event detail;
- evidence, QA and analysis results;
- analyst review and decision overrides;
- investigation assignments, action updates and stakeholder response;
- follow-up scheduling and outcome assessments;
- evidence-package export;
- audit history.

Generate and maintain OpenAPI documentation. Validate all request/response schemas. Do not expose raw provider credentials or internal object-store paths to unauthorized tenants.

---

## 9. Provenance, security and commercial readiness

### 9.1 Evidence provenance

For each decision retain:
- source provider/product/collection and exact ID;
- original acquisition and publication timestamps;
- original file hash and object version;
- product/processor version and licence;
- processing code commit, configuration, QA thresholds and model version;
- wind source, forecast run, levels and fields used;
- outputs, uncertainty and evidence references;
- policy-engine version and reviewer/override history.

Export a machine-readable JSON evidence manifest plus a human-readable report. Hash source assets and exported packages using SHA-256. Keep append-only audit events and object versioning. **No blockchain is required.** A hash proves file integrity relative to a stored digest; it does not prove the scientific truth of the file.

### 9.2 Security

- Never place credentials/API keys in Git, frontend bundles, logs or screenshots.
- Use `.env.example` with names only; actual `.env` stays ignored.
- Use secret management in hosted environments.
- Enforce authentication, tenant isolation, role-based access and secure file access.
- Restrict external notification actions and require human approval.
- Validate uploads; limit file size/type; scan externally supplied documents where possible.
- Use TLS in hosted deployment, encrypted backups and a tested restore process.
- Record security-sensitive events in the audit log.

### 9.3 Commercial data-rights gate

Maintain a `license_records` table and a `DATA_RIGHTS.md` decision register. At minimum record provider, product/model version, licence URL, commercial-use permission, redistribution limits, attribution requirements, retention and review date.

Commercial MVP allowlist should begin with Copernicus Sentinel data, NASA EMIT data and ECMWF open forecast data, subject to exact product and attribution terms. Do not use the Copernicus portal's non-data website content as if it were licensed satellite data.

Explicitly excluded from the default commercial pipeline unless permission changes:
- public Carbon Mapper data under its non-commercial terms;
- UNEP MARS data under its non-commercial terms;
- CH₄Net dataset/weights under CC BY-NC-ND 4.0.

The agent must not silently substitute any non-commercial source because it is easier to download. A product whose commercial rights cannot be confirmed stays disabled.

---

## 10. Antigravity execution contract

Antigravity is the build agent, not the scientific authority. It may choose implementation details inside the constraints above, but it may not loosen science, licensing, privacy or claim rules.

### 10.1 First instruction — plan and inspect, do not code

Open the actual Archen repository as the Antigravity workspace. Start in Planning Mode with `/plan` and the goal:

> Build Archen Live according to `ARCHEN_LIVE_Blueprint.md`. First inspect the repository, machine/runtime, installed dependencies, current data folder and available provider credentials. Do not modify files or start downloads until you produce a reviewed implementation plan and data/provider feasibility report. The plan must prioritize one end-to-end live vertical slice and must challenge this blueprint wherever a requirement is scientifically unsupported, commercially unlicensed, technically unavailable or unnecessarily expensive.

The first deliverables from the agent must be:
1. repository and runtime reconnaissance;
2. exact provider/API feasibility matrix for TROPOMI CH₄ NRTI/OFFL, EMIT L2B V002 and ECMWF winds;
3. licence/attribution check for each planned dependency;
4. sample-data acquisition and disk estimate;
5. architecture decisions and data schema;
6. milestone plan with testable acceptance criteria;
7. explicit list of blueprint requirements it recommends changing, with reasons.

Do not accept a plan that assumes TROPOMI NRTI is absent or OFFL-only; verify the current CH₄ processor baseline and actual catalogue exposure. Do not accept a plan that depends on Carbon Mapper/MARS/CH₄Net without commercial authorization.

### 10.2 Repository and environment reconnaissance

The agent must inspect, not assume:
- existing source code, branches, package managers and tests;
- OS, Python/Node versions and Docker availability;
- CPU, RAM, disk space and available GPU (GPU is optional);
- `data/` contents and actual file sizes;
- current `.env` variable names without printing secret values;
- CDSE and NASA authentication availability;
- existing app routing, design system and database if any.

Do not delete, overwrite or reorganize existing files without explaining why. Do not download multi-gigabyte archives before reporting the exact target, expected size and user approval.

### 10.3 Persistent project rules

Create or update root `AGENTS.md` with the non-negotiable rules from Sections 1, 4, 5, 9 and this section. Keep it concise enough for repeated agent use. Create `.agents/workflows/` only for genuinely repeatable workflows such as `/audit-data`, `/build-milestone`, `/science-review` and `/release-check`; do not generate a large agent bureaucracy.

### 10.4 Milestone execution discipline

For every milestone:
1. State objective, files expected to change and acceptance tests.
2. Implement only that milestone; no unrelated redesign or dependency expansion.
3. Run unit, integration and regression tests.
4. Verify the UI using real browser interaction/screenshots, not only component code.
5. Produce an Antigravity walkthrough containing changed files, commands run, test results, screenshots and unresolved limitations.
6. Stop for review before destructive, expensive, externally visible or permission-sensitive actions.

Parallel agents may work on independent research or tests, but must not concurrently modify the same modules without an explicit ownership plan.

### 10.5 Mandatory agent prohibitions

- No invented observations, fabricated timestamps, fabricated source IDs, or fake provider data in a live workspace.
- No AI-generated methane map or fake satellite tiles standing in for data.
- No training/fine-tuning on a dataset before licence review and dataset inspection.
- No emission rates or avoided-emission totals without a validated method.
- No external emails, webhooks, public posts, wallet transactions or deployment without explicit user/customer approval.
- No blockchain or microservices added as a showcase feature.
- No silent changes to claim thresholds, processing baselines, data licences or product scope.

---

## 11. Build milestones — in strict order

The release is one working vertical slice, not a broad collection of unfinished modules.

### M0 — Feasibility and repo audit

**Build:** nothing beyond safe inspection and minimal non-destructive probes.

**Prove:** CDSE can expose and download current TROPOMI CH₄ NRTI and OFFL products; NASA EMIT L2B V002 metadata and at least one suitable test asset can be queried; ECMWF wind fields can be retrieved for an observation time; commercial terms are recorded; storage estimate and chosen first pilot AOI are realistic.

**Exit:** signed-off implementation plan, exact sample product IDs, API fallback plan, licence register and no unresolved blocker in primary data access.

### M1 — Application and data foundation

**Build:** web/API skeleton, authentication boundary, Postgres/PostGIS, object storage, Redis queue, scheduler/worker containers, migrations, health endpoints, audit log and provider product schema.

**Exit:** clean Docker startup; database migrations; tenant isolation tests; worker job can store a real metadata fixture and object; health page exposes component state.

### M2 — Real TROPOMI live ingestion

**Build:** CDSE adapter, OAuth refresh, NRTI catalogue poller, download and validation, SHA-256 storage, deduplication, NRTI retention catch-up, OFFL discovery and version linking.

**Exit:** a real current NRTI CH₄ product is ingested end to end; original file and metadata are preserved; repeated polling creates no duplicate observation; a corresponding OFFL item can be linked/reprocessed when available; outage catch-up test passes.

### M3 — Scientific screening and event queue

**Build:** native-footprint parsing, AOI intersection, documented QA, observability state, Pass 1 anomaly screen, Pass 2 wind-sensitive corridor, falsification envelope, deterministic claim policy and review queue.

**Exit:** tests cover valid, invalid, missing-data and borderline cases; no unsupported facility attribution; missing wind/low QA leads to visible abstention; every candidate traces to exact source products and configuration.

### M4 — EMIT escalation

**Build:** NASA catalogue adapter, corridor/time search, COG windowed retrieval, enhancement/uncertainty/sensitivity parser, classical plume-region extraction and overlay.

**Exit:** a real EMIT product can be searched and processed; the app shows all three required layers; `no scene`, `scene unsuitable`, `no support in this scene` and `candidate` remain distinct.

### M5 — Climate response workflow

**Build:** analyst review, investigation cases, assignment, due dates, authorized contact management, evidence packet export, in-app notifications, response/action evidence uploads, follow-up tasks and outcome assessment.

**Exit:** a reviewed candidate can be assigned, exported/shared after approval, updated with stakeholder-reported action and scheduled for repeat observation. Audit history records every state change. The interface does not imply an external send unless a configured integration actually sent it.

### M6 — AI augmentation and next-observation planning

**Build:** only the AI modules whose data, labels, licences and baselines are ready. Implement model registry and evaluation harness first. Add grounded LLM report generation with deterministic fallback. Implement planner baseline before any learned planner.

**Exit:** each deployed AI module passes its own baseline and held-out evaluation gate. Unqualified modules remain disabled without blocking the rest of Archen.

### M7 — Pilot hardening and release

**Build:** role/tenant security review, backups/restore, rate limits, provider outage handling, monitoring, observability, cost controls, data retention/deletion policy, documentation, deployment and customer onboarding.

**Exit:** no critical security or data-integrity defects; a full live vertical slice passes in a production-shaped environment; all sources have approved licence records; all external integrations require the customer's own authorization; customer-facing claims match the evidence.

---

## 12. Definition of done — what makes Archen sellable

Archen Live is ready for a controlled pilot only when all are true:

- [ ] New real TROPOMI CH₄ NRTI products are discovered, ingested and retained before their short archive availability window expires.
- [ ] OFFL products are retained separately and linked to relevant NRTI observations.
- [ ] A customer AOI/watchlist can be configured and monitored.
- [ ] Product QA and observability are explicit; unsuitable is not treated as a negative.
- [ ] Candidate screening is reproducible and uses native footprint data.
- [ ] Wind-sensitive candidate corridors are explainable and can abstain.
- [ ] EMIT L2B V002 scenes are searched and analysed using enhancement, uncertainty and sensitivity.
- [ ] Every claim is controlled by a deterministic policy and linked to exact evidence.
- [ ] An analyst can create, assign and manage an investigation, approve a shareable evidence packet and record an action.
- [ ] Follow-up observations can be compared without making causal claims.
- [ ] Live data health, job health, provenance, audit history and licensing are visible to administrators.
- [ ] Tenant security, secret handling, backups and recovery are tested.
- [ ] The system can truthfully show `no new data`, `no candidate`, `unsuitable`, `candidate`, `awaiting response` and `follow-up unavailable` without inventing progress.
- [ ] No non-commercial data or model is embedded in the commercial pipeline without permission.

A pilot does **not** need every AI model, every country, every satellite, emission-rate quantification, blockchain or a public leaderboard.

---

## 13. Explicitly out of scope for the first commercial MVP

- Retrospective MARS case reconstruction as the centre of the product.
- A two-mode Historical Replay application. Use historical observations only as clearly labelled test/demo fixtures where legally permitted.
- Automatic facility/company attribution from TROPOMI.
- Universal global facility-level surveillance guarantees.
- A claim that Archen itself physically prevents methane emissions.
- Automated repair dispatch or contacting external agencies without customer authorization.
- Emission-rate and avoided-tonnage claims before validated quantification and verification.
- Training on CH₄Net, MARS or Carbon Mapper data under non-commercial licences.
- Blockchain, public on-chain evidence, tokens or wallet connections.
- Microservices, Kubernetes, Kafka, graph databases, vector search or a 3D globe without a measured need.
- A custom satellite tasking system.

---

## 14. Independent judge review — flaws checked and decisions made

This specification has been reviewed against the likely failure modes of a live methane product. The following corrections are intentional, not omissions:

| Risk in earlier direction | Final correction in this blueprint |
|---|---|
| V9 made one historical MARS event the central product deliverable | Live TROPOMI ingestion and response operations now define the product. Historical cases are limited to test/demo material. |
| V10 treated NRTI latency/retention too loosely | NRTI CH₄ is documented as available within about six hours and retained for about one month; frequent polling and durable persistence are mandatory. |
| NRTI and OFFL could be merged or overwritten | They are separate products with explicit lineage and re-evaluation. Cloud-mask differences are visible. |
| Sentinel-2/CH₄Net could be mistaken for the main commercial methane confirmation route | EMIT methane enhancement + uncertainty + sensitivity is the primary high-resolution layer. Optical Sentinel-2 is context only. CH₄Net is excluded absent commercial rights and separate validation. |
| Carbon Mapper or MARS data could compromise commercial use | Both are excluded from the default commercial pipeline under current public non-commercial terms. |
| ERA5/ERA5T could be misrepresented as live meteorology | ECMWF operational forecast data is the live default; meteorology is versioned and persisted. |
| AI requirements could delay a usable product or create false confidence | Classical baselines and a deterministic policy ship first; every AI module has an independent deployment gate. |
| A non-detection could be marketed as a successful repair | Follow-up outcomes distinguish non-detection, unsuitable scenes, recurrence and reported action; no causal claim. |
| Blockchain and excessive infrastructure could distract from climate action | SHA-256 provenance and append-only audit are sufficient for the MVP; no blockchain or premature microservices. |
| A dashboard could stop at locating plumes | Investigation assignment, evidence packet, authorized response, action ledger and follow-up are mandatory MVP capabilities. |

**Final judge verdict:** this is a feasible, commercially safer and more climate-action-oriented specification than V9/V10, provided the first customer pilot is bounded to defined AOIs and the M0 feasibility gate confirms actual catalogue access and data terms. The principal remaining uncertainty is not architecture; it is real-world observation coverage, labelled validation data and whether customers/operators will participate in the response loop. Those must be measured in the pilot, not hidden by the software.

---

## 15. Primary references to verify again during implementation

1. [Sentinel-5P Methane Product Readme V02.09.01, 27 Nov 2025](https://sentiwiki.copernicus.eu/__attachments/1673595/S5P-MPC-SRON-PRF-CH4%20-%20Sentinel-5P%20Methane%20Product%20Readme%20File%202025%20-%202.9.pdf) — NRTI activation, delivery timing, one-month retention, QA and product caveats.
2. [Copernicus Data Space STAC API](https://documentation.dataspace.copernicus.eu/APIs/STAC.html) and [OData API](https://documentation.dataspace.copernicus.eu/APIs/OData.html) — catalogue discovery and authorized download.
3. [Copernicus Sentinel Data Legal Notice](https://sentinels.copernicus.eu/documents/247904/690755/Sentinel_Data_Legal_Notice) — commercial reuse and attribution of Sentinel data.
4. [NASA EMIT L2B Methane Enhancement V002](https://doi.org/10.5067/EMIT/EMITL2BCH4ENH.002) — 60 m COG enhancement, uncertainty and sensitivity products.
5. [NASA Earthdata EMIT catalogue record](https://www.earthdata.nasa.gov/data/catalog/lpcloud-emitl2bch4enh-002) — current status, metadata and access.
6. [ECMWF Open Data](https://www.ecmwf.int/en/forecasts/datasets/open-data) and [technical access documentation](https://confluence.ecmwf.int/display/DAC/ECMWF+open+data%3A+real-time+forecasts+from+IFS+and+AIFS) — operational forecast fields, rolling availability, current grids and licence.
7. [UNEP — How MARS works](https://www.unep.org/en/what-we-do/energy/methane/how-mars-works), [MARS FAQ/data policy](https://www.unep.org/en/what-we-do/energy/methane/international-methane-emissions-observatory/mars-frequently-asked) and [MARS plume/source data dictionary](https://methanedata.unep.org/dict-mars-plumes) — detection, notification, action and follow-up workflow; public data delay and non-commercial licence.
8. [Carbon Mapper Terms of Use](https://carbonmapper.org/terms) — current non-commercial default terms.
9. [CH₄Net Hugging Face dataset card](https://huggingface.co/datasets/av555/ch4net) and [CH₄Net paper](https://amt.copernicus.org/articles/17/2583/2024/) — research method and dataset licence/limitations.
10. [NIST IR 8575 — Common Practices for Quantifying Methane Emissions from Plumes Detected by Remote Sensing](https://nvlpubs.nist.gov/nistpubs/ir/2025/NIST.IR.8575.pdf) — quantification and wind-related uncertainty.
11. [Google Antigravity `/plan`](https://antigravity.google/docs/plan/), [Implementation Plan](https://antigravity.google/docs/ide/implementation-plan) and [Rules](https://antigravity.google/docs/rules/) — planning, review artifacts and persistent workspace rules.

**Source-change rule:** provider APIs, product processor versions, catalogue exposure, retention and licence terms can change. Re-check official docs at M0 and record the exact documentation date and tested endpoint in `docs/provider-feasibility.md`.
