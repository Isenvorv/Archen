# ARCHEN LIVE — Technical Design Document (TDD)

**Document type:** Authoritative implementation design, subordinate to the preserved original Archen Live Blueprint 1.1  
**Status:** Build specification for Antigravity; validate repository and provider reality at M0  
**Audience:** Antigravity, project owner, engineers and reviewers  
**Last reviewed for this kit:** 15 November 2026

> This TDD expands the original Archen Live Blueprint into implementable system boundaries, contracts and verification requirements. It does not replace the blueprint. The original remains authoritative for the mission, sensor/data strategy, scientific claims, response workflow, commercial restrictions and M0–M7 delivery order. The Three.js frontend is an explicitly requested presentation-layer extension only.

---

## 1. Goals, scope and architecture principles

### 1.1 System goal

Build a live methane intelligence and response platform that continuously discovers new eligible satellite observations for customer-defined areas of interest (AOIs), evaluates whether the observations are suitable, screens and challenges potential methane anomalies, escalates promising candidates to suitable methane-sensitive high-resolution evidence, supports human-led investigations and mitigation coordination, and records follow-up evidence without overstating causality.

The product loop remains exactly:

**DISCOVER → SCREEN → CHALLENGE → ESCALATE → PRIORITIZE → ASSIGN → MITIGATE → RE-OBSERVE → REPORT**

### 1.2 System-level goals

- Ingest and retain real TROPOMI CH₄ NRTI products before their short availability window closes; preserve OFFL as a distinct later product and link lineage.
- Support configured AOIs/watchlists, not claim universal continuous global facility surveillance.
- Preserve source files, original metadata, processing configuration, QA, uncertainties, model/policy versions and audit history.
- Make science deterministic and testable wherever possible; make AI optional and deployment-gated.
- Keep data ingestion and analysis asynchronous so web requests and the user interface remain responsive.
- Enable a secure tenant-scoped investigation-to-action workflow.
- Make the operational state visible in the UI while separating system heartbeat, provider freshness, acquisition time and processing time.
- Provide an immersive but scientifically faithful 3D Earth operations experience and a precise local geospatial analysis workspace.
- Continue implementation while human-only provider access is pending.

### 1.3 Non-goals for the first commercial MVP

The list in Blueprint Section 13 is binding. In particular: no automatic facility attribution from TROPOMI, no universal coverage guarantees, no unvalidated emission rate/avoided tonnes, no automated external dispatch, no blockchain, no forced microservices, no dependence on non-commercial Carbon Mapper/MARS/CH₄Net data, and no satellite tasking system.

### 1.4 Architecture principles

1. **Blueprint-first:** no architectural choice can loosen the original science/data rules.
2. **Evidence before inference:** every output has a lineage back to provider source product(s), processing version and assumptions.
3. **Modular monolith first:** a single deployable codebase with clear modules; isolate long-running work in processes/containers, not a fleet of prematurely distributed services.
4. **Asynchronous at the boundary:** provider polling, downloads, raster processing, model inference and report generation run in jobs.
5. **Idempotent ingestion:** repeated polling/retry cannot duplicate an observation or create a second climate event.
6. **Explicit state over implied state:** status values are persisted, timestamped and reason-coded.
7. **Provider isolation:** one unavailable provider cannot corrupt or block another data stream.
8. **Human authority:** humans approve material case decisions and all external notifications.
9. **Privacy and tenant isolation by design:** every customer object has an organization scope.
10. **Progressive delivery:** real vertical slices, no all-at-once build.
11. **Reuse before replacement:** inspect the current repository first; preserve healthy code and dependencies.
12. **2D usability plus 3D context:** Three.js adds spatial context, not a replacement for readable analytical interfaces.

---

## 2. System context and logical architecture

### 2.1 External actors

- **Customer analyst:** configures AOIs, reviews candidates, opens investigations, assigns work and prepares evidence packets.
- **Organization administrator:** manages members, roles, contacts, notification settings and retention policy.
- **Authorized stakeholder/contact:** may receive an approved evidence packet and submit a reported response/action through a configured, permissioned workflow.
- **Provider systems:** Copernicus Data Space Ecosystem (CDSE), NASA Earthdata/LP DAAC and ECMWF Open Data.
- **Project owner/team member:** provides only human-only account verification, terms acceptance, permission grants or MFA when required. The team member performs no technical research/download/inspection/coding.
- **Antigravity:** owns all automatable research, catalogue discovery, API testing, data acquisition/inspection, implementation and verification.

### 2.2 System context

```mermaid
flowchart LR
  U[Analyst / Admin] --> WEB[Archen Web Console]
  WEB <--> API[Archen API]
  API <--> DB[(PostgreSQL + PostGIS)]
  API <--> OBJ[(Object Storage)]
  API --> Q[Job Queue]
  SCH[Scheduler] --> Q
  Q --> W[Async Workers]
  W <--> CDSE[CDSE TROPOMI CH4]
  W <--> EMIT[NASA EMIT L2B]
  W <--> ECMWF[ECMWF Open Forecast]
  W --> DB
  W --> OBJ
  W --> EV[Persisted Event Stream]
  EV --> WEB
  API --> AUD[(Audit Events)]
  WEB -->|Human-approved action only| EXT[Authorized External Channel]
```

### 2.3 Deployable components

**Web application**
- Customer workspace, dashboard, maps, 3D globe, investigation detail, response operations and admin health.
- Renders only data returned by the API; it does not independently decide scientific claims.
- Uses typed API contracts and a server-authoritative state model.

**API application**
- Authentication/session, organization membership and RBAC.
- Watchlists/AOIs, observation/event queries, evidence endpoints, review/action commands, report exports and health state.
- Input validation and authorization for every request.
- Does not execute long-running satellite processing within synchronous HTTP requests.

**Scheduler**
- Configurable provider metadata polling and catch-up windows.
- Follow-up observation scheduling.
- Lease/lock or database-backed coordination so only one active scheduler owns a given polling partition.

**Worker process(es)**
- Provider metadata retrieval, downloads, checksum, parsing, QA, geospatial operations, screening, EMIT escalation, wind retrieval, evidence packaging and optional AI tasks.
- Separate queues/priorities for metadata polling, downloads, CPU raster tasks, optional GPU tasks and report tasks only if justified by measured load.

**PostgreSQL + PostGIS**
- Tenant-scoped relational system of record; normalized product metadata, geometry, events, evidence relations, workflow and audit.

**Object storage**
- Original provider products, COG/raster assets, derived masks, thumbnails, exports, checksums and immutable evidence manifests.
- Local development can use filesystem storage or MinIO; production uses approved S3-compatible storage.

**Redis / queue backend**
- One selected task queue technology, not several. Redis may also be used for short-lived caching, but Postgres remains the durable source of business truth.

**Event delivery**
- Persist domain events before publishing. SSE is the default browser delivery path for server-to-client live state. WebSockets are not required unless a real bidirectional use case emerges.

### 2.4 Default stack and repo-preservation rule

Use the existing repository stack if it is already sound. Do not migrate simply to match this preference list.

If the repository has no established stack, the baseline is:

| Concern | Baseline | Constraints |
|---|---|---|
| Frontend | TypeScript + React; Next.js App Router if starting new | Use Server Components for static/server data composition and Client Components for interactive maps, charts, controls and Three.js. |
| 3D | Three.js through React Three Fiber for React UI | Use vanilla Three.js only if repo stack or scene needs clearly justify it. Lazy-load scenes client-side. |
| Local geospatial analysis | MapLibre GL JS | Use for precise local AOI inspection, footprints and high-resolution raster overlays; document map/tile source licence and production usage limits. |
| API | Python + FastAPI + Pydantic | Keep request handlers thin; delegate to domain services/jobs. |
| Science processing | NumPy, SciPy, xarray/netCDF4 or h5netcdf, Rasterio/rioxarray, GeoPandas, Shapely, pyproj and GDAL-compatible tools as needed | Install only proven dependencies; pin versions. |
| Database | PostgreSQL + PostGIS | Tenant scoping and spatial indexes. |
| Queue | Redis + one maintained worker framework | Choose after repo audit; avoid duplicate task systems. |
| Object storage | S3-compatible; MinIO locally if needed | Versioning, encryption, lifecycle/retention and signed access. |
| Tests | pytest; frontend unit/component tests; Playwright E2E | Use existing test choices if healthy. |
| Local deployment | Docker Compose where Docker is available | Provide non-Docker local fallback only when needed. |

Do not require GPU hardware. The system must work for metadata discovery, baseline screening and UI development on CPU. GPU use is an optimization for selected AI workloads only.

---

## 3. Repository structure and module ownership

The agent must inspect the actual repository before adopting this proposal. If a different structure is already established, preserve equivalent boundaries and document the mapping.

```text
archen/
├── AGENTS.md
├── .agents/
│   ├── rules/
│   └── skills/
├── apps/
│   ├── web/                       # React/Next.js product UI
│   │   ├── app/                    # routes/layouts
│   │   ├── components/             # shared UI primitives
│   │   ├── features/               # live-console, events, investigations...
│   │   ├── scenes/                 # Three.js / R3F scenes
│   │   ├── maps/                   # MapLibre analytical map
│   │   ├── lib/                    # API client, auth, event stream
│   │   └── tests/
│   └── api/                        # FastAPI application if split in repo
├── archen_core/
│   ├── providers/                  # CDSE, EMIT, ECMWF adapters
│   ├── ingestion/
│   ├── geospatial/
│   ├── quality/
│   ├── screening/
│   ├── evidence/
│   ├── models/
│   ├── policy/
│   ├── planning/
│   ├── response/
│   └── reporting/
├── services/
│   ├── scheduler/
│   └── worker/
├── migrations/
├── tests/
│   ├── unit/
│   ├── integration/
│   ├── contract/
│   ├── scientific_regression/
│   └── fixtures/                   # explicitly DEMO / HISTORICAL
├── infra/
├── docs/
└── data/                           # .gitignored; licensed/protected inputs only
```

### 3.1 Dependency direction

- UI may depend on typed API contracts and presentation helpers, never backend internals.
- API depends on domain services, repository interfaces and policy modules.
- Domain/science modules must not depend on FastAPI, React, a provider SDK or UI.
- Provider adapters normalize external systems into internal contracts; scientific modules consume normalized data, not raw provider SDK objects.
- The claim policy consumes structured evidence and produces decisions; ML models do not invoke or mutate claim policy directly.
- Response operations depend on claim/evidence records but cannot rewrite the evidence source.
- Reporting consumes persisted records; it cannot invent facts or trigger external sends by itself.

---

## 4. Core domain model and lifecycle

### 4.1 Primary entities

The original blueprint's entity list is mandatory. This TDD groups it into bounded domains:

**Identity and tenant:** `organizations`, `users`, `memberships`, `roles`, `sessions`.

**Monitoring configuration:** `watchlists`, `areas_of_interest`, `assets`, `authorized_contacts`, `monitoring_policies`.

**Provider catalogue and products:** `providers`, `provider_collections`, `products`, `product_relations`, `license_records`, `observations`, `observation_footprints`, `meteorology_assets`.

**Science and evidence:** `quality_assessments`, `screening_runs`, `candidate_events`, `event_observations`, `event_evidence`, `model_versions`, `model_runs`, `claim_decisions`, `review_decisions`.

**Operations:** `investigations`, `tasks`, `notifications`, `stakeholder_responses`, `action_records`, `follow_up_tasks`, `outcome_assessments`.

**Platform operations:** `evidence_packages`, `audit_events`, `job_runs`, `provider_health_checks`, `data_ingestion_checkpoints`.

### 4.2 Data modelling rules

- Use UUID/ULID internal primary keys; preserve exact provider identifiers in separate unique columns.
- Store all timestamps in UTC (`timestamptz`); also preserve the original provider timestamp/string when useful for provenance.
- Store geometries with known SRID. Transform at API/render boundaries; do not discard native CRS metadata.
- Geometry columns must have suitable GiST indexes; AOI/product intersection queries must be tested with realistic shapes.
- Preserve original provider metadata as JSONB alongside normalized, validated fields; keep a schema/version marker.
- Store original objects as object storage references with SHA-256, size, content type, version and licence record.
- Never use one status field to combine provider, processing, scientific and response state.
- Do not hard-delete audit or evidence history in ordinary application flows. Define governed retention/deletion for raw data and tenant data.

### 4.3 Status dimensions

Keep separate enums:

**Provider health:** `UNKNOWN`, `HEALTHY`, `DELAYED`, `AUTH_REQUIRED`, `RATE_LIMITED`, `UNAVAILABLE`, `ERROR`.

**Product ingestion:** `DISCOVERED`, `QUEUED`, `DOWNLOADING`, `STORED`, `VALIDATION_FAILED`, `RETRYING`, `FAILED`, `EXPIRED_NOT_RETRIEVABLE`.

**Processing job:** `PENDING`, `RUNNING`, `SUCCEEDED`, `RETRYING`, `FAILED`, `CANCELLED`.

**Observability:** use the exact states in Blueprint Section 4.1.

**Evidence:** use the exact states in Blueprint Section 4.2.

**Attribution:** use the exact states in Blueprint Section 4.3.

**Response:** use the exact states in Blueprint Section 4.4.

Do not derive or auto-promote state across these dimensions without the deterministic policy or a recorded human action.

### 4.4 Product/observation contract

Retain the required provider contract from Blueprint Section 8.5. Extend it with:

- `provider_id` and `collection_id`;
- `timeliness` (`NRTI`, `OFFL`, `RPRO`, or provider-specific);
- `sensing_start`, `sensing_end`, `published_at`, `discovered_at`, `downloaded_at`, `processed_at`;
- `processor_version`, `product_version`, `schema_version`;
- `native_crs`, `footprint_geometry`, `valid_footprint_geometry` if different;
- `asset_uri`, `sha256`, `byte_size`, `mime_type`, `object_version`;
- `license_record_id`, `attribution_text`, `commercial_use_status`;
- `related_product_ids` for lineage and reprocessing;
- provider-native metadata JSON.

The UI must identify which time it displays. Never label `discovered_at` as an acquisition time or `processed_at` as provider publication time.

---

## 5. Provider adapters and ingestion design

### 5.1 Adapter contract

Every provider adapter implements an interface equivalent to:

```python
class ProviderAdapter(Protocol):
    def health_check(self) -> ProviderHealth: ...
    def discover(self, query: DiscoveryQuery) -> list[DiscoveredProduct]: ...
    def get_product_metadata(self, provider_product_id: str) -> ProductMetadata: ...
    def download(self, product: DiscoveredProduct, destination: Path) -> DownloadReceipt: ...
    def normalize(self, metadata: ProviderMetadata) -> NormalizedProduct: ...
```

Do not require identical provider behaviour. An adapter may declare an operation unsupported and report the reason. Provider API and auth implementation must be verified against current official docs during M0.

### 5.2 CDSE / TROPOMI CH₄

- Discover `NRTI`, `OFFL` and optionally historical `RPRO` according to the original blueprint.
- Prefer STAC where required collections/fields exist; use supported OData fallback as documented/tested.
- Implement supported OAuth2 flow in backend only. Access/refresh tokens remain in secret storage. No credentials in browser JavaScript.
- Poll on a configurable cadence beginning from the canonical blueprint's hourly baseline; verify provider limits and actual new-product release cadence before tuning.
- Persist discovery checkpoints and a replayable cursor/window; catch up after outages while source retention permits.
- Deduplicate on provider + collection + exact provider product ID + version; use sensing interval as supporting metadata, not the sole key.
- Persist raw original NetCDF and SHA-256. Validate product structure, geolocation and required fields before downstream processing.
- Store NRTI and OFFL as separate products. Link through `product_relations`; never overwrite NRTI with OFFL.
- Keep source metadata, quality flags, processor version and granule/orbit references.

### 5.3 NASA EMIT L2B V002

- Search the actual EMIT L2B methane enhancement collection for candidate corridor/AOI intersections; do not perform broad downloads unnecessarily.
- Use supported NASA metadata search interfaces (e.g. CMR/LP DAAC services where current docs confirm support) and Earthdata authentication for protected assets.
- Download only the candidate-window assets required for analysis; use COG range/window reads where supported.
- Keep methane enhancement, uncertainty and sensitivity associated and co-registered. A missing layer makes the analysis state not assessable, not a strong candidate.
- Record search windows and `NO_SCENE_AVAILABLE` outcomes so the UI can distinguish missing coverage from processing errors.
- Preserve provider product IDs, granule, acquisition time, footprint and asset identities.

### 5.4 ECMWF operational open forecast

- Use the canonical blueprint's 0.25° IFS baseline first; validate exact current open-data stream, fields, vertical levels, forecast run and availability before implementation.
- Use anonymous/public access when supported; no additional account is a prerequisite unless proven operationally necessary and explicitly approved.
- Persist model run time, lead time, forecast valid time, grid, field, vertical level and source asset.
- Persist relevant wind fields with event evidence because open data is rolling/retained for a limited window.
- Do not represent ERA5/ERA5T as current operational live meteorology.

### 5.5 Provider failure isolation

- A TROPOMI poll failure must not stop previously ingested cases from being viewed.
- EMIT search failure must not prevent a TROPOMI candidate from entering analyst review with an explicit missing-independent-data status.
- Missing wind must result in broader/withheld transport inference, not pipeline corruption.
- Provider rate limits are respected with bounded retry/backoff and jitter.
- Use circuit breakers only when a real repeated-failure pattern justifies them; keep state observable.

---

## 6. Scientific processing pipeline

The implementation must preserve the staged workflow and precise boundaries in Blueprint Sections 3–5. This section describes software responsibilities, not a replacement scientific method.

### 6.1 Stage orchestration

```mermaid
flowchart TD
  A[Provider discovery] --> B[Persist product metadata]
  B --> C[Download and checksum]
  C --> D[Parse native product]
  D --> E[QA and observability]
  E -->|Unsuitable| U[Persist unsuitable / not observable]
  E -->|Observable| F[Pass 1 observation-only screen]
  F -->|No candidate| N[Persist no candidate]
  F -->|Candidate / abstain| G[Pass 2 candidate-centred challenge]
  G --> H[Falsification envelope]
  H --> I[EMIT scene search when justified]
  I --> J[Deterministic claim policy]
  J --> K[Analyst review queue]
  K --> L[Investigation and action workflow]
  L --> M[Follow-up observation]
```

### 6.2 Processing contracts

Every processing run records:
- input product IDs and hashes;
- code commit/version and container image digest where available;
- configuration version and effective thresholds;
- algorithm/model name/version;
- runtime environment and dependency lock digest;
- outputs/asset references and summary metrics;
- start/end timestamps, status and error reason;
- parent/previous run links when reprocessed.

A new code or config version creates a new processing run. It does not mutate the historical output in place.

### 6.3 Quality and observability

- Implement product-specific QA using the current official product guide and tested field mappings.
- Store each QA check and reason code; preserve original product flags.
- Distinguish `NOT_EVALUATED`, `UNSUITABLE / NOT_OBSERVABLE`, `OBSERVABLE_FOR_SCREENING` and `OBSERVABLE_FOR_HIGH_RES_ANALYSIS` exactly as defined in the original blueprint.
- Missing observation, empty AOI intersection, cloudy/unsuitable scene or missing required field is not a scientific negative.
- Tests must include corrupted files, malformed footprints, low valid-sounding counts, edge-of-swath AOIs, missing wind, mixed surface context and borderline QA.

### 6.4 Pass 1 and Pass 2

- **Pass 1** is observation-only regional anomaly screening; no wind-based source attribution.
- **Pass 2** is candidate-centred transport/background/retrieval challenge using persisted meteorology and alternate plausible assumptions.
- Do not double-count overlapping granules, adjacent five-minute granules or NRTI/OFFL as independent corroboration.
- All candidate outputs include geometry, statistics, uncertainty, source IDs, configuration and reason codes.
- The frontend only renders the backend's output and state; it never infers a candidate from visual proximity.

### 6.5 Falsification envelope

Persist separate result families for retrieval/artifact sensitivity, background sensitivity, wind sensitivity, product-lineage sensitivity and independent methane-sensitive evidence. Keep the raw values/configurations needed to reconstruct the analysis. Never collapse the result into an unsupported generic AI confidence.

### 6.6 Deterministic claim engine

Implement a pure function/service with versioned configuration:

```python
ClaimDecision = evaluate_claim(
    observability=..., evidence=..., attribution=...,
    falsification=..., product_lineage=..., policy_version=...
)
```

It returns machine-readable states, reason codes, evidence references, policy version and evaluation timestamp. It has no network side effects. Human overrides are separate audit records and do not mutate the original machine decision.

### 6.7 AI modules

Follow Blueprint Section 5. All modules are optional adapters with feature flags and explicit `DISABLED`, `EXPERIMENTAL`, `EVALUATING`, `APPROVED` or `RETIRED` deployment status. Each has an evaluation report, model card, licence record, baseline and held-out tests. No unqualified AI output enters claim policy. A deterministic baseline must work when model services are unavailable.

---

## 7. Investigation, mitigation and evidence package

### 7.1 Workflow domain

Response state is separate from scientific evidence state. A workflow state change requires actor identity, organization, timestamp, previous/new state, reason and evidence references. Only an authorized role can approve an external send.

### 7.2 Evidence package

Each package comprises:
- summary generated from stored structured facts;
- event and source timeline;
- product IDs, timestamps, provider links and file hashes;
- AOI, native footprints, candidate geometry and wind corridor with legend;
- QA and observability assessment;
- Pass 1/Pass 2 results and falsification envelope;
- EMIT product layers/results if available;
- claim decision, policy version, reasons and human review;
- explicit unknowns/limitations;
- action/response history and follow-up assessment;
- data-rights/attribution manifest;
- machine-readable manifest plus human-readable report.

LLM narrative generation is optional and grounded. The deterministic template is the fallback. No unsupported fact is allowed in the export.

### 7.3 External communications

- In-app workflow works without any email provider credentials.
- Email/webhook is an optional adapter configured and authorized by the customer; it cannot be assumed configured.
- User confirms recipient and exact message before send.
- Persist `DRAFTED`, `APPROVED`, `SENT`, `DELIVERED`, `ACKNOWLEDGED` separately. Only report a state if the integration confirms it.

---

## 8. API, realtime events and frontend contracts

### 8.1 API style

Use versioned REST endpoints for durable resource queries and commands. Keep OpenAPI current and use generated/validated TypeScript types where practical. Do not let frontend code construct science decisions.

Suggested resources (exact route casing can follow existing conventions):

- `/api/v1/auth/*`, `/organizations`, `/memberships`;
- `/watchlists`, `/aois`, `/assets`;
- `/providers`, `/provider-health`, `/products`, `/observations`;
- `/events`, `/events/{id}`, `/events/{id}/evidence`, `/events/{id}/review`;
- `/investigations`, `/investigations/{id}/tasks`, `/actions`, `/follow-ups`;
- `/evidence-packages`, `/audit-events`, `/system-health`.

All list endpoints must support pagination, filters and tenant authorization. Geospatial endpoints must return documented CRS and geometry precision. Large rasters must not be serialized as JSON; use authorized raster tile/COG endpoints or object storage signed URLs with short expiry.

### 8.2 Frontend domain contracts

Define explicit discriminated unions in the client for:

- Provider health state;
- Product ingestion state;
- Observation and footprint metadata;
- Processing job state;
- Observability state;
- Evidence state;
- Attribution state;
- Response state;
- Demo/live environment marker.

Avoid `any` for API payloads. Unknown enum values from a newer backend must render as a safe `UNKNOWN / NEW STATUS` state and be logged, not silently mapped to success.

### 8.3 SSE event contract

Persist a domain event before publishing it. Example envelope:

```json
{
  "event_id": "uuid",
  "event_type": "observation.discovered",
  "schema_version": 1,
  "organization_id": "uuid-or-system-scope",
  "occurred_at": "2026-11-15T10:32:00Z",
  "entity_type": "observation",
  "entity_id": "uuid",
  "sequence": 12345,
  "payload": {
    "provider": "CDSE",
    "timeliness": "NRTI",
    "provider_product_id": "provider-id",
    "sensing_start": "2026-11-15T04:00:00Z",
    "discovered_at": "2026-11-15T10:32:00Z"
  }
}
```

The sample payload is illustrative only; real IDs/times must come from actual provider/job records. Frontend requirements:
- reconnect with backoff;
- support last-event ID/sequence replay where implemented;
- periodically reconcile with REST snapshots after reconnect;
- handle duplicate/out-of-order delivery idempotently;
- show connection state and last event time;
- use polling fallback only if SSE fails or the environment prohibits it;
- do not mark provider as connected just because the browser SSE channel is open.

### 8.4 Frontend freshness model

Maintain independent fields:
- `platform_heartbeat_at` — backend worker/scheduler liveness;
- `provider_last_success_at` — latest successful provider interaction;
- `provider_latest_publication_at` — latest publication timestamp supplied by provider, if available;
- `observation_sensing_time` — actual acquisition/sensing time;
- `product_discovered_at`;
- `product_downloaded_at`;
- `analysis_completed_at`;
- `event_stream_connected_at` — browser stream connection only.

The UI labels each correctly. A current platform heartbeat cannot make a stale provider feed appear live.

---

## 9. Security, tenancy and authorization

### 9.1 Authentication and RBAC

Minimum roles: `ORG_ADMIN`, `ANALYST`, `REVIEWER`, `READ_ONLY`, and optional `RESPONSE_COORDINATOR`. Exact roles can be simplified for the first pilot but permissions must remain explicit.

Example capabilities:
- Configure AOIs/watchlists: admin/analyst.
- View event/evidence: organization members with permission.
- Change scientific reviewer decision: reviewer role; always audited.
- Assign response tasks: analyst/response coordinator.
- Approve external share/send: explicitly authorized approver.
- Manage users, authorized contacts and integrations: admin.

### 9.2 Tenant isolation

- Every customer-owned table row carries `organization_id` or a parent relation that can be validated.
- Use Postgres Row-Level Security where feasible; if not, centralize tenant scoping in repository/service layer and test every query path.
- Object storage keys must be tenant-scoped and access mediated by short-lived signed URLs.
- Cross-tenant denial is a release-blocking test.

### 9.3 Secrets

- Provider credentials are backend-only environment/secret-store inputs.
- `.env` is ignored, `.env.example` contains variable names/placeholders only.
- Secret values must not appear in API responses, browser bundles, traces, exceptions, log messages, screenshots or Antigravity walkthroughs.
- Token refresh is automated by the backend adapter. A human may need to complete MFA/consent; the agent requests only the narrow human action required.
- Never ask the teammate to send credentials through chat or email; use an approved password manager or encrypted access method.

### 9.4 Other controls

- TLS for hosted environments, secure cookies, CSRF protections appropriate to auth design, CORS allowlist, request size limits, rate limits and input validation.
- Upload allowlist, size limits and safe content-type sniffing. Store untrusted files outside executable paths.
- Audit all privileged commands and outbound communications.
- Define retention, export and deletion processes for customer data.

---

## 10. Observability and operations

### 10.1 Structured logs

Log JSON with timestamp, service, environment, request/job correlation ID, tenant scope where safe, provider, product ID, processing run ID, status, duration and error class. Never log raw credentials or full unredacted sensitive payloads.

### 10.2 Metrics

At minimum:
- provider poll success/failure and response latency;
- latest provider success/publication time and freshness lag;
- discovered/downloaded/failed product counts;
- NRTI catch-up lag and retention risk;
- download throughput/bytes and storage use;
- queue depth, oldest job age, retry count and worker heartbeat;
- parse/QA/screening/EMIT processing durations and failure rates;
- number of candidates by state (not just total detections);
- event review/assignment/action/follow-up cycle times;
- SSE connected sessions and event delivery lag;
- API latency/error rate.

### 10.3 Health endpoints

- `/health/live`: process running.
- `/health/ready`: dependencies required for serving requests are ready.
- `/health/providers`: provider-specific latest status/freshness without exposing credentials.
- `/health/workers`: queue/worker heartbeat and backlog summary.

A service health page must distinguish system state from provider feed state and scientific observability.

### 10.4 Alerts

Internal operational alerts may cover missed polling windows, NRTI retention risk, repeated download failures, queue backlog, storage limits, worker silence and auth expiry. Do not build external climate alerts before the customer has authorized recipients/integrations.

---

## 11. Deployment, environments and configuration

### 11.1 Environments

- `local`: developer machine; may use clearly marked fixtures.
- `test`: deterministic synthetic fixtures only; no real provider credentials by default.
- `staging`: controlled real-provider integration where authorized; separate tenant and storage namespace.
- `production`: customer tenant data, real credentials via secret manager and approved retention policies.

Never allow test fixture seeding in production by default. Demo mode must be explicit and visibly labelled throughout the UI.

### 11.2 Configuration template

Create `.env.example` with names only, adapting to the actual chosen SDKs:

```dotenv
APP_ENV=local
APP_BASE_URL=http://localhost:3000
API_BASE_URL=http://localhost:8000
DATABASE_URL=postgresql://...
REDIS_URL=redis://...
OBJECT_STORAGE_ENDPOINT=http://localhost:9000
OBJECT_STORAGE_BUCKET=archen-local
OBJECT_STORAGE_ACCESS_KEY=replace-me
OBJECT_STORAGE_SECRET_KEY=replace-me
CDSE_CLIENT_ID=
CDSE_CLIENT_SECRET=
CDSE_USERNAME=
CDSE_PASSWORD=
EARTHDATA_USERNAME=
EARTHDATA_PASSWORD=
ECMWF_OPEN_DATA_ENABLED=true
ARCHEN_DEMO_MODE=true
```

This is a placeholder template, not a mandate to use username/password if the current provider supports a better supported OAuth/device flow. The agent must consult current official provider documentation and select the safest supported auth method. Do not paste real values into this file.

### 11.3 Containers and startup

- One-command local start should bring up required services and migrations; document how to start only the frontend for UI work.
- Provide an explicit `demo` profile and `live` profile. In live mode, missing credentials show `AUTH_REQUIRED`, never simulated data.
- Add graceful shutdown for scheduler/workers; persist checkpoints before exit.
- Build immutable deploy artifacts; pin dependency versions and record container image tags/digests.

---

## 12. Testing strategy

Testing levels and detailed scenarios are in `docs/ACCEPTANCE_TESTS.md`.

- Unit tests: normalization, timestamps, geometry, QA, claim policy, triage, state transitions and formatting.
- Contract tests: CDSE/NASA/ECMWF adapter response fixtures and API/OpenAPI contracts.
- Integration tests: database, PostGIS, object storage, queue, API and SSE event delivery.
- Scientific regression tests: fixed input arrays/products and expected QA/screening/falsification output within tolerances.
- Tenant/security tests: cross-tenant reads/writes and signed URL isolation.
- Frontend tests: state rendering, loading/empty/stale/error/demo/live states, controls and accessibility.
- Playwright E2E: one complete path from watchlist → observation → candidate → review → investigation → response record → follow-up assessment.
- Performance tests: realistic footprint counts, map/raster tile loads, queue backlog and 3D scene frame rate.
- Provider smoke tests: manual/controlled against official endpoint only when authorized; tests must not depend on unstable live data to pass CI.

CI tests use deterministic fixtures. A separate authorized smoke suite can test real provider availability without blocking normal pull-request CI.

---

## 13. Performance, resilience and cost controls

- Keep metadata polling cheap; only download product data needed for configured AOIs/candidate corridors.
- Avoid downloading full EMIT granules when a COG window/range read can satisfy the query.
- Use bounded concurrency, provider-specific rate limits, maximum download sizes and storage quotas.
- Make raster processing chunked/windowed; avoid loading large rasters in the API process.
- Cache safe derived metadata/tiles with explicit version invalidation. Never cache tenant-private resources across tenants.
- Use backpressure: discovery can continue to persist metadata when expensive inference queues are saturated.
- AI inference has separate concurrency, timeout and budget settings; baseline pipeline remains available.
- Provide a retention policy for original and derived assets; retention must respect provider terms and customer agreement.
- Frontend target: responsive analyst console; large geospatial layers load progressively; globe and local map are lazy-loaded; low-end device fallback works.
- Exact numerical SLOs are established after M0 measurement and the first pilot workload. Do not invent uptime promises before hosting/provider behaviour is measured.

---

## 14. Architecture decision records (ADRs)

Create one short ADR for each material decision. Initial expected ADRs:

1. Modular monolith + workers.
2. Existing repository stack preservation vs new baseline selection.
3. REST + SSE instead of WebSockets by default.
4. Postgres/PostGIS and object storage as source of truth.
5. Provider adapter interface and OAuth credential boundary.
6. R3F/Three.js Earth scene and MapLibre analyst map separation.
7. Demo fixture isolation and live data-state semantics.
8. Raster serving method (COG window/tile service) selected after data-volume probe.
9. Queue library selection after repo/runtime audit.

ADRs record context, alternatives, decision, consequences, security/licence implications and date. Do not create an ADR for every trivial library import.

---

## 15. Implementation sequence and traceability

The canonical milestone order is M0–M7 from Blueprint Section 11. `docs/BUILD_RUNBOOK.md` maps frontend and backend work inside those gates; it must not reorder them for visual convenience.

| Blueprint section | TDD implementation area | Verification evidence |
|---|---|---|
| 0–1 | product boundary and invariants | science/claim tests; UI wording review |
| 2 | provider adapters and licence register | provider feasibility, adapter contract and licence evidence |
| 3 | ingestion-to-action orchestration | vertical-slice E2E test |
| 4–5 | state policy and gated AI | deterministic claim tests, model evaluation report |
| 6 | response and environmental outcome workflow | approved-action and non-causal follow-up tests |
| 7 | product screens | browser walkthrough and accessibility tests |
| 8 | runtime, storage and APIs | integration tests and architecture diagram |
| 9 | provenance, security and commercial readiness | security test, manifest/hash check and data rights register |
| 10–11 | agent execution / milestones | reviewed Antigravity plan, milestone walk-throughs |
| 12 | pilot definition of done | release checklist |

---

## 16. Technical acceptance gate

A milestone cannot be marked complete because the code compiles. It must include:

1. Code and documented scope.
2. Tests with recorded command and result.
3. Browser verification for user-facing changes.
4. Data/provenance/security implications reviewed.
5. No unresolved severe regression.
6. Walkthrough/screenshots with real-vs-demo state clearly identified.
7. Updated docs and ADRs where architecture changed.
8. A list of incomplete acceptance criteria and honest limitations.

**The canonical Blueprint Section 12 remains the final pilot release definition of done.**
