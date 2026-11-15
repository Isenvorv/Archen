# ARCHEN LIVE — Frontend Technical Design Document

**Experience name:** Earth Operations Centre  
**Purpose:** Complete frontend specification for the Archen Live product described in `docs/ARCHEN_LIVE_Blueprint.md`  
**Implementation agent:** Google Antigravity  
**Status:** Build-ready UI/UX and implementation specification; repository-specific choices confirmed at M0

> This document is an additive frontend specification. The original Archen Live Blueprint remains authoritative for all scientific claims, data interpretation, provider strategy, event lifecycle, response authorization, commercial use, and product scope. No visual effect may invent or strengthen evidence.

---

## 1. Product experience and design intent

### 1.1 Experience positioning

**ARCHEN — EARTH OPERATIONS CENTRE**

**Detect the invisible. Challenge the evidence. Mobilize action. Verify the outcome.**

The frontend should make the user feel they are operating a serious planet-scale climate intelligence and response platform. It should create a sense of scale, urgency and capability without looking like a game, a generic cybersecurity dashboard or a fake NASA control-room template.

The experience should communicate three linked jobs:

1. **OBSERVE:** discover what observations are newly available and where the system has coverage.
2. **PROVE:** inspect the scientific evidence, uncertainty, alternative explanations and abstention reasons.
3. **ACT:** coordinate a real investigation, response and follow-up.

The user should understand that Archen is an intelligence/action layer. It does not physically repair equipment, command satellites or guarantee observation at every facility.

### 1.2 Design principles

- **Cinematic entry, operational clarity:** the Earth globe can create the first impression; tables, maps, charts and case records must remain quick to scan and use.
- **Evidence is the visual hero:** observation footprints, timestamps, uncertainty, QA and provenance receive stronger emphasis than ornamental graphics.
- **One data truth:** all values, statuses and map layers come from backend contracts. The frontend is a renderer and interaction client, not a source of scientific inference.
- **Real-time, not theatre:** live indicators reflect persisted heartbeats/events. No fake counters, random blips, synthetic plume motion or decorative logs in Live mode.
- **Progressive disclosure:** globe overview → selected AOI/event → evidence details → action workflow.
- **Dense but legible:** use an analyst-friendly layout with deliberate whitespace, consistent typography, visible filters and responsive tables.
- **Accessible by default:** keyboard operation, text equivalents, colour-independent status and reduced motion.
- **Performance as product quality:** 3D must never make investigation screens unusable or hold up the primary workflow.

### 1.3 Visual identity

Preferred visual language:
- Deep ink/navy surfaces for the operations environment; restrained neutral panels; high-contrast primary text.
- Cyan/blue for observation/navigation and selected states; amber for pending/uncertain/review-needed; red for urgent/failed/critical; green only for a verified healthy/complete state.
- Avoid using colour alone to encode claim levels or health. Pair every state with an icon/label and, where relevant, a reason.
- Thin borders, restrained glow, soft depth and precise grid alignment. No excessive glassmorphism, neon outlines, scanline overlays, fake terminal text or constant flicker.
- Typography: use the existing project font if consistent; otherwise select a modern, highly legible sans-serif with tabular numerals for metrics and timestamps. Load local/system-safe fallbacks and avoid a dependency on external font services at runtime.
- Motion: purposeful transitions, not constant movement. Respect `prefers-reduced-motion`.

Create a design token layer rather than scattering colours, radii and spacing literals through components. The following is the proposed starting palette, not a reason to replace a coherent existing brand system:

| Token | Starting value | Meaning |
|---|---|---|
| `--canvas` | `#070D14` | Main app background |
| `--surface-1` | `#0C1520` | Primary panels |
| `--surface-2` | `#111F2C` | Nested panels/selected surfaces |
| `--surface-3` | `#172838` | Hover/raised surfaces |
| `--border-subtle` | `#243748` | Dividers and panel edges |
| `--text-primary` | `#E8F0F6` | Primary text |
| `--text-secondary` | `#9AAEBF` | Supporting text |
| `--text-muted` | `#708697` | Metadata only; never essential instructions |
| `--observation` | `#59BCE8` | Observation/navigation layer |
| `--candidate` | `#E5B35A` | Candidate/review required |
| `--critical` | `#E16B6B` | Operational failure/critical attention |
| `--healthy` | `#55C99A` | Verified healthy/complete state |
| `--action` | `#B5A0FF` | Workflow/action layer |

These colours are not scientific severity scales. Every state includes text/icon/shape, and raster layers use explicit value legends/units. Do not use green to imply emissions were reduced unless an independently verified metric supports it. Test contrast before finalizing the palette.

**Layout starting point:** desktop sidebar 224–248 px, top bar 60–68 px, content gutters 24–32 px, 12-column content grid and a comfortable maximum content width around 1760 px. Use an 8 px spacing rhythm with 4 px substeps. On the Command page, begin with a 7/5 split between Earth overview and live activity/queue, then a full-width pipeline and response sections. These values are starting tokens and must adapt to the existing app/responsive constraints.

**Data symbology:** actual observation footprints use a consistent observation hue and thin edge; candidate geometry uses a separate amber outline plus text state; AOIs use a quieter neutral boundary; orbit tracks use dashed strokes; acquired footprints use filled/outlined product geometry; EMIT raster colours must map to documented units/values and show uncertainty/sensitivity as separate layers. Do not use an attractive red/yellow heatmap as an unspecified methane-intensity scale.

Typography: use the existing project font if consistent; otherwise choose a readable sans-serif such as Geist/Inter with tabular numerals for metrics and timestamps and a mono face only for product IDs/log metadata. Load via local assets or reliable system fallbacks; do not depend on an external font service at runtime.

---

## 2. Frontend application architecture

### 2.1 Framework selection

- Preserve the existing frontend framework if it is functional and maintainable.
- If starting from an empty repo with React, use TypeScript and a current supported Next.js App Router baseline.
- Use server rendering/data loading where beneficial for the shell, route metadata and initial non-interactive state.
- Use Client Components only where interactivity/browser APIs are required: maps, Three.js scenes, charts, SSE, controls, local interaction state.
- Do not import Three.js, WebGL or browser-only libraries in server-rendered modules. Dynamically import the globe/map scenes client-side.
- Use React Three Fiber (R3F) when React is the selected UI stack; use `@react-three/drei` helpers only where they materially help. Keep direct Three.js code encapsulated in scene modules.

### 2.2 State ownership

| State | Owner | Examples |
|---|---|---|
| Scientific and workflow truth | Backend/database | claim state, QA, event state, action state, observation metadata |
| Provider/worker health | Backend | last poll, auth status, job backlog, provider freshness |
| Live event stream | Backend event log + frontend stream client | new product discovered, job completed, case assigned |
| URL state | Router | selected event, AOI, date range, layer selection, search/filter state where shareable |
| Ephemeral UI state | Local component/store | open drawer, hover target, camera mode, collapsed panels |
| Cached server state | API query/cache layer | watchlists, event list, provider state, evidence details |
| 3D frame state | Three.js/R3F runtime | particle positions, camera interpolation, orbital model transforms |

Never write high-frequency animation coordinates into React state on every frame. Do not keep a second frontend copy of claim or action state as an independent source of truth.

### 2.3 Recommended frontend module boundaries

```text
apps/web/
  app/
    (auth)/login/
    (workspace)/layout.tsx
    (workspace)/overview/page.tsx
    (workspace)/live/page.tsx
    (workspace)/investigations/page.tsx
    (workspace)/investigations/[eventId]/page.tsx
    (workspace)/response/page.tsx
    (workspace)/coverage/page.tsx
    (workspace)/data-health/page.tsx
    (workspace)/settings/*
  components/
    shell/           # app shell, sidebar, topbar, global status
    ui/              # buttons, cards, badges, tables, dialogs, tabs
    feedback/        # empty/loading/error/stale/demo states
    charts/          # analytics/time-series wrappers
  features/
    overview/
    live-console/
    observations/
    investigations/
    evidence/
    response-operations/
    coverage-planner/
    data-health/
    climate-impact/
    settings/
  scenes/
    earth/           # global R3F globe
    orbit/           # satellite model/track primitives
    wind/            # data-driven particle field
    falsification/   # parameter space scene
    replay/          # camera/timeline orchestration
    shared/          # geo conversion, labels, picking, quality tiers
  maps/
    maplibre/        # analytical map and raster layers
    layers/          # AOI, footprint, event, wind, raster layer adapters
  lib/
    api/             # typed API client
    events/          # SSE client and reconciliation
    auth/
    permissions/
    formatting/
    telemetry/
  hooks/
  styles/
  tests/
```

The agent may adapt the paths to the existing repo. The architectural separation is mandatory; exact folder names are not.

### 2.4 UI/API boundary

- All backend responses are validated against generated or maintained TypeScript types.
- No client-side code calls CDSE, NASA or ECMWF APIs directly with user secrets.
- No satellite credentials, OAuth refresh tokens or object-storage master keys enter the browser.
- Large rasters are delivered through authorized raster-tile/COG access mechanisms, not giant JSON payloads.
- The backend provides already-computed scientific states, reason codes, geometry and layer references. Frontend may format/visualize but cannot infer claim state from pixels.

---

## 3. Information architecture and routes

The application is a secure customer workspace. Do not build a public global leaderboard for the MVP.

### 3.1 Primary navigation

1. **Command** — live operations overview.
2. **Live Monitor** — feed health, acquisition discovery and processing activity.
3. **Investigations** — candidate/review queue and case records.
4. **Coverage** — observation coverage and next-observation opportunities.
5. **Response** — assignments, contacts, reported actions and follow-up.
6. **Climate Impact** — platform operations, response outcomes and verified environmental outcomes, kept separate.
7. **Data Health** — admin view of providers, queues, storage, processing and licence state.
8. **Settings** — organization, users, roles, AOIs/watchlists, contacts and integrations.

### 3.2 Route specification

| Route | Purpose | Primary user action |
|---|---|---|
| `/overview` | Executive/analyst command overview | Select watchlist or open investigation |
| `/live` | Current provider and observation operations | Inspect new observation/job status |
| `/investigations` | Filterable candidate and case queue | Triage/review/assign |
| `/investigations/[eventId]` | Evidence forensics workspace | Inspect, challenge, review and create case |
| `/response` | Active investigations and response lifecycle | Assign task, record response, schedule follow-up |
| `/coverage` | Observation coverage and next-observation opportunities | Inspect observed/unobserved areas and recommend a re-check |
| `/impact` | Operational, response and environmental metrics | Review measured progress without unsupported avoided-tonne claims |
| `/data-health` | Provider/worker/licence health (admin) | Diagnose stale feeds, auth and backlog |
| `/settings/watchlists` | AOIs and assets | Configure monitored geography |
| `/settings/team` | Membership and roles | Manage organization access |
| `/settings/integrations` | Authorized external channels | Configure/approve channel |

If the existing repo has a route convention, map these concepts to it rather than creating parallel route trees.

### 3.3 Global application shell

- Persistent sidebar with product wordmark and primary navigation.
- Top bar: organization selector if multi-org membership exists, current workspace/watchlist, search, notification inbox, account menu.
- Persistent **system/provider status strip** with distinct backend heartbeat and provider freshness. It must not show a single ambiguous `LIVE` green dot for all systems.
- Main content region with breadcrumbs, clear page title, filter controls and content.
- A global right-side detail drawer may provide quick inspection of selected map features, but must link to a canonical event page.
- On smaller screens, use collapsible navigation and full-screen detail routes. Do not compress the complete desktop console into unusable cards.

---

## 4. Core screen specifications

### 4.1 Command / overview screen

**Purpose:** In 10 seconds, answer whether the system is operating, whether new data arrived, whether there are reviewable candidates and which actions are awaiting attention.

Sections:
1. Global status header: platform heartbeat, provider freshness, latest sensing time, latest discovery time and stream state.
2. Watchlist selector and monitored AOI summary.
3. Earth operations globe (hero panel) with actual observed footprints, AOIs and backend-returned event markers. The globe must provide a 2D/list alternative.
4. Observation pipeline: discovered → downloading → QA → screening → challenge → review-ready, with actual counts and timestamps from backend jobs.
5. Review queue preview: highest triage priority, status, recency, evidence state and clear reason.
6. Response queue: overdue assignments, pending acknowledgment and follow-up due.
7. Recent activity feed from persisted audit/domain events.

No invented counters. If the tenant has no real observations yet, display a useful setup/coverage/empty state and explain the missing dependency. Demo mode may show fixtures only with persistent `DEMO / HISTORICAL` labels.

### 4.2 Live Monitor

**Purpose:** Explain what the platform is doing now and whether each provider feed is fresh.

Components:
- **Provider health cards:** `HEALTHY`, `DELAYED`, `AUTH_REQUIRED`, `RATE_LIMITED`, `UNAVAILABLE`, `ERROR`, `UNKNOWN`; show last successful poll, latest publication, last error and retry status.
- **Polling timeline:** actual scheduler runs with timestamps and durations.
- **Observation stream:** newly discovered source products with acquisition, publication, discovery, download and processing times shown as separate fields.
- **Processing queue:** job type, status, age, retry count and safe reason text.
- **Retention risk indicator:** specifically warns when NRTI catch-up window may expire; based on persisted checkpoints and actual availability.
- **No-new-data state:** clearly says no new product has been discovered for the selected interval. It does not imply the feed failed or emissions stopped.

The browser's SSE connection status must be separate from provider health. SSE connected means the UI can receive Archen events; it does not mean CDSE/NASA is connected.

### 4.3 Investigations queue

- Filter by AOI/watchlist, evidence state, observability, review status, response status, recency, provider availability and assigned owner.
- Table columns: event/candidate ID, area, latest sensing time, discovery time, evidence state, observability, triage priority, review status, assigned owner and next action.
- Support saved filters only if useful; don't build a complex analytics query builder.
- Use clear chip/badge + text labels, not colour alone.
- Distinguish candidate from investigation case. An event may be waiting for review before a response case exists.
- Empty, loading, stale and error states are first-class.

### 4.4 Event investigation workspace

This is the main scientific product screen.

Layout:
- Header: event ID, evidence state, observability, attribution state, triage priority, latest observation time and reviewer status.
- Main geospatial panel: MapLibre with native TROPOMI footprints, AOI boundary, candidate geometry, wind corridor hypothesis, EMIT raster layers and context layers independently toggleable.
- Side rail: evidence summary, source metadata, QA summary, claim rationale and action panel.
- Tabs/sections: Overview, Observations, QA & Observability, Pass 1, Pass 2, Falsification, High-resolution Evidence, Attribution & Review, Provenance.
- Timeline: NRTI/OFFL lineage visible; do not merge into one anonymous observation.
- Comparison controls: change background/wind/QA scenario only where backend supports persisted scenario outputs. The browser cannot recompute a scientific result ad hoc without a server-side recorded run.
- Unknowns and abstention reasons must remain visible rather than hidden under an info icon.

### 4.5 Response operations

- Case table/board with lifecycle state, priority, owner, due date, organization contact and last update.
- Case detail timeline for internal investigation, stakeholder contact, reported inspection/repair, evidence upload and follow-up.
- Evidence packet preview with exact factual sources and explicit caveats.
- External share action disabled until authorized integration/recipient and approval are configured.
- Status transitions require permitted role and confirmation where material.
- Stakeholder-reported action label stays visible after update; do not visually convert it into verified outcome.

### 4.6 Coverage and next-observation planner

- Show selected AOIs and actual observation footprints for the time range.
- Layer legend for acquired/processed/usable/unsuitable/no coverage; use backend states.
- Show observation gaps and reason if known.
- Show potential next observation opportunities only when supported by current orbital/product planning metadata.
- Distinguish satellite orbit/ground-track estimate from confirmed acquisition footprint.
- Recommendation panel explains factors (coverage intersection, time, cloud/scene suitability if available, data sensitivity, expected discrimination, cost/access); no magic `AI recommendation` without evidence.
- User may save a monitoring schedule/check request; the app cannot task a satellite.

### 4.7 Global Coverage Radar

The Coverage page should provide a clear global/regional picture of where the monitored AOIs have actually been observed. It is a coverage/observability tool, not a global methane heatmap.

- Show customer AOIs, actual product footprints, sensing times and a selected time window.
- Distinguish acquired, downloaded, processed, usable, unsuitable, no-intersection and unknown coverage states when the backend provides them.
- Show gaps and stale coverage periods as gaps, not as zero-methane regions.
- Allow the user to zoom from global footprint overview to a selected AOI and inspect the underlying observation list.
- The global Earth scene and 2D coverage map must share the same selected AOI/event state.
- If satellite orbit/ground-track context is displayed, label it separately from actual product coverage.

### 4.8 Evidence Provenance Graph

Provide a provenance view for an event or evidence package. It should use a 2D graph (e.g. an existing graph component or a small graph library selected after repo audit), not a forced Three.js scene.

Graph chain: `Provider Product → Observation → QA Assessment → Pass 1 Run → Pass 2 / Falsification → Independent Evidence → Claim Decision → Human Review → Investigation → Action Record → Follow-up Assessment`.

- Every node links to its source record, ID, timestamp and version.
- Edges represent actual persisted relationships, not inferred causality.
- A missing edge/data node remains absent and is explained.
- Clicking a node opens a details panel or canonical route.
- Provide a linear/table view for accessibility and copying IDs.
- Never draw an edge that implies a repair caused a plume to disappear unless an independent validated causal method supports it.

### 4.9 Climate impact screen

Keep three metric groups visually separate:
1. **Platform operations:** ingestion latency, review time, assignment time, response acknowledgment and investigation closure.
2. **Response outcomes:** inspections reported, actions documented, independently reviewed actions, follow-up observations completed, recurrence and unresolved cases.
3. **Environmental outcomes:** measured/independently verified emission change only when a suitable validated method is present; otherwise render `NOT QUANTIFIED`.

No candidates-to-tonnes conversion, no avoided emissions from reported repair alone, no causal statement based on non-detection.

### 4.10 Data health/admin

- Provider health and last-success/published timestamps.
- Scheduler heartbeat, worker count, queue depth/oldest job, retries and dead-letter jobs.
- Product parser/processor version, run failures and data volume.
- Licence status/attribution review and sources disabled pending rights.
- Audit events and admin actions.
- Keep credentials masked. Never provide a control that reveals a token/password.

---

## 5. Three.js / React Three Fiber design

### 5.1 Strategic use

Use Three.js where 3D adds spatial understanding, a meaningful model of a phenomenon, or a compelling transition between scales. Do not force every view into 3D. The globe is a global overview; MapLibre is the precision analyst map; tables/charts are for decisions and metrics.

### 5.2 Scene A — The Living Earth (primary signature)

**Purpose:** Planet-scale view of configured monitored regions, actual observation footprints and current Archen event locations.

**Composition:**
- Earth sphere with verified/licensed base texture or an intentionally restrained procedural/coastline treatment.
- Subtle atmosphere rim shader, restrained directional lighting and sun/day-night cue only if based on a defensible timestamp/sun model.
- Background star field or space gradient only as low-contrast framing, never as an information layer.
- Camera controls with bounded zoom, slow optional auto-rotation and clear reset/home action.
- UI overlays outside the WebGL canvas: view mode, layer toggles, legend, selected feature information and last-data timestamp.

**Data layers:**
- AOI boundaries/polygons from customer config.
- Actual TROPOMI native product footprints from observations with valid sensing timestamps.
- Candidate geometry from backend screening output, using a separate visual treatment and a selectable state.
- EMIT scene coverage footprints only when actual catalogue metadata exists.
- Satellite model/ground track only where a current orbital element source is available and its timestamp/age is exposed.

**Geospatial rendering requirements:**
- Implement deterministic longitude/latitude-to-3D conversion and unit tests for known coordinates, poles, equator and antimeridian.
- Support Polygon and MultiPolygon, holes and antimeridian crossings; do not silently draw invalid geometry.
- Handle depth ordering, back-face visibility, line occlusion and hit testing deliberately.
- Simplify geometry only for display, while preserving source geometry in backend and keeping a reversible link to the original feature.
- Use InstancedMesh/batched geometry for repeated markers/footprint boundaries where appropriate.
- Clicking a feature opens a metadata card with event/product ID, sensing time, data status and provenance link.
- If no real observations exist, show a designed empty globe and a message that monitoring is awaiting provider access/data; demo data must carry a full-screen or persistent demo watermark.

**Critical semantic separation:**
- Orbit track = calculated satellite trajectory, not an observation.
- Ground track = projection of estimated satellite subpoint, not observed data.
- Acquired footprint = only a provider-supplied footprint for an actual acquired product.
- Candidate geometry = backend model output with claim/observability state.
- Asset/facility markers = customer context, never proof of emissions.

### 5.3 Scene B — Orbital Intelligence

**Purpose:** Explain satellite orbit context and data acquisition lineage.

- Satellite model positions may be propagated using SGP4/SDP4 from current TLE/OMM elements via a maintained satellite propagation library after current source feasibility is confirmed.
- Every element set stores epoch, source, retrieval time and age.
- Show orbital path, ground-track projection and time scrubber as model-derived context.
- Show a separate provider footprint for actual observations.
- If orbital element data is stale/unavailable, hide or visibly mark estimated track as stale; never animate a fresh-looking track from stale data.
- No satellite tasking controls; no claims that Archen controls/commands a satellite.

### 5.4 Scene C — Atmospheric Transport Explorer

**Purpose:** Visualize modelled candidate transport assumptions from actual ECMWF inputs.

- Particles/streamlines are generated from persisted wind field vectors for a named timestamp and pressure level.
- Display source forecast run, valid time, level, grid and uncertainty/sensitivity context.
- Expose wind-level/scenario selector only for backend-produced scenarios, not unrecorded browser-side reinterpretation.
- Use GPU particles/instancing only if load tests justify it; start with a simple vector field/streamline rendering.
- Wind particles are **modelled atmospheric flow**, not observed methane particles, not a measured plume and not exact source attribution.
- If meteorology is missing/stale, render a clear unavailable/abstain state instead of a default wind animation.

### 5.5 Scene D — Falsification Chamber

**Purpose:** Make the falsification envelope intuitive without turning uncertainty into a decorative confidence score.

- 3D parameter-space view may map axes to persisted scenario dimensions (e.g. wind perturbation, background alternative, QA filter), but the axis definition must be visible.
- Each plotted point/region represents an actual persisted scenario evaluation, with source run ID and result state.
- Show candidate support/weakening/abstention using label, legend and accessible table equivalent.
- Provide a 2D table/chart fallback with exact numerical values and scenario IDs.
- Do not use a glowing sphere as confidence. Avoid volumetric shapes unless they encode actual validated output.
- The same scenario results must be inspectable without 3D.

### 5.6 Scene E — Mission Replay

**Purpose:** Replay the factual chronology of one investigation from persisted event/job/audit records.

- Timeline steps: source observation, discovery, ingestion, QA, screening, challenge, high-resolution search, human review, assignment, reported action and follow-up assessment.
- Each step carries actual time, event/job ID, status and source link.
- Camera animation may zoom from globe to AOI to selected evidence view; it is a navigation/replay transition only.
- Missing steps remain missing; no synthetic data fills the gaps.
- `DEMO / HISTORICAL` fixtures require explicit labelling and cannot be represented as current live events.
- Playback can be paused, stepped and inspected by keyboard/control buttons.

### 5.7 Optional Scene F — 3D Evidence Terrain

Build only if actual raster/terrain data and analytical value justify it. It may drape an EMIT-derived methane-enhancement raster over a local terrain surface. The enhancement/uncertainty/sensitivity products remain separately inspectable. Do not create a volumetric methane cloud from an enhancement image or claim exact plume height/volume without data that supports it.

### 5.8 R3F scene architecture

Use scene modules with clear contracts:

```tsx
<EarthOperationsScene
  observations={observationFootprints}
  aois={aois}
  candidateEvents={candidateEvents}
  satelliteTracks={satelliteTracks}
  selectedFeatureId={selectedFeatureId}
  onSelectFeature={setSelectedFeatureId}
  qualityTier={qualityTier}
  reducedMotion={reducedMotion}
/>
```

The component signature is illustrative. Use the existing app's state/data patterns. Scene components must receive normalized typed data and callbacks; do not fetch provider APIs inside the canvas.

Subcomponents:
- `EarthMesh` — sphere, material and atmosphere.
- `EarthCameraRig` — orbit/zoom/pick/transition controls.
- `GeoFootprintLayer` — actual footprints and AOI geometry.
- `CandidateEventLayer` — backend event geometries.
- `SatelliteOrbitLayer` — optional stale-aware orbital context.
- `EarthLighting` — date/time-based lighting if implemented.
- `SceneLegend` and `FeatureInspector` — DOM overlays outside canvas.
- `SceneFallback` — static/2D globe and accessible data list.

Keep heavy modules dynamically imported. Dispose textures, geometries, materials and event listeners on unmount. Handle WebGL context lost/restored events with a recoverable message.

### 5.9 MapLibre analytical map

Use MapLibre for precision local inspection:
- TROPOMI footprints and candidate geometries;
- AOI/asset context layers;
- EMIT COG/raster layers (enhancement, uncertainty, sensitivity) with consistent color ramps and units;
- wind corridors/field vectors;
- selection, measurement, zoom, layer toggles and time filtering.

Use GeoJSON sources for bounded feature counts. For large footprints, simplify/tile or use server-side vector tiles. For raster, use a tested COG/window/raster tile delivery architecture. Do not dump large rasters to the browser as base64 or JSON. Use attribution control and a verified production basemap source; do not use Mapbox-only endpoints or unlicensed tile sources by accident.

### 5.10 3D and map interaction model

- Selecting an AOI/event in the globe can navigate to the event workspace and focus the 2D map.
- Selecting an event in the 2D map can update the globe's selected state where that view is open.
- Selecting a source/evidence node in the provenance graph opens the underlying record and highlights its related map layer where applicable.
- Keep selection state at page/feature level; avoid tightly coupling separate WebGL scenes.
- Camera movements should be interruptible and provide a reset button.
- Hover is supplementary; all actions must also work through click/keyboard/table selection.
- Do not trap scrolling or keyboard focus in Canvas.

---

## 6. Live UI data model and truthful status design

### 6.1 Status model

The following are independent and must never be collapsed into a single green `LIVE` badge:

| Dimension | Example states | UI copy |
|---|---|---|
| Platform heartbeat | healthy/stale/offline | `Archen workers active`, `Worker heartbeat stale`, `Platform unavailable` |
| Provider health | healthy/delayed/auth_required/unavailable/error | `CDSE feed healthy`, `NASA access required`, `ECMWF delayed` |
| Product lifecycle | discovered/downloading/stored/failed | `Product discovered`, `Download in progress`, `Stored` |
| Processing lifecycle | pending/running/succeeded/failed | `Queued for QA`, `Screening`, `Analysis complete` |
| Observation state | observable/unsuitable/not evaluated | `Suitable for screening`, `Not observable`, `Awaiting QA` |
| Evidence state | no candidate/regional candidate/high-res candidate/corroborated/abstain | Use the exact backend claim labels and supporting explanation |
| Response state | not reviewed/investigation open/action reported/follow-up pending/outcome reviewed | Use the exact workflow state from backend |
| Frontend connection | connected/reconnecting/disconnected | `Event stream connected`; never call it a provider feed |

### 6.2 Timestamps

Always retain and label:
- sensing/acquisition time;
- provider publication time (when supplied);
- catalogue discovery time;
- download completion time;
- analysis completion time;
- last provider-success time;
- platform heartbeat time;
- frontend event-stream connection time.

Display a timezone-aware local conversion with UTC available on hover/detail. Never show a generic `updated just now` if the data timestamp is old.

### 6.3 Demo mode

- `ARCHEN_DEMO_MODE` is an explicit server-side environment/configuration flag, not just a client-side toggle.
- Demo fixture database/object namespace is separate from live data namespace. The backend identifies every fixture with `environment=DEMO` and source type `SYNTHETIC` or `HISTORICAL`.
- Persistent banner/label: `DEMO — SYNTHETIC / HISTORICAL DATA`. Show in globe, map, event detail, charts, activity feed, exports and screenshots.
- Demo data must be deterministic and seeded, not random on each refresh.
- A demo candidate must never enter a live customer tenant or live alert path.
- In live mode, missing credentials/providers must show `AUTH_REQUIRED`, `UNAVAILABLE` or `NO DATA`—never auto-fallback to demo.

### 6.4 Empty, stale, error and unavailable states

Every feature must implement:
- first load/skeleton;
- empty/no observations yet;
- no new products for interval;
- stale provider data;
- provider auth missing;
- processing pending;
- partial results (e.g. TROPOMI available, EMIT unavailable);
- unsuitable/not observable;
- error with retry/correlation ID where safe;
- permission denied;
- demo mode.

The absence of data is an explicit state, not an empty blank screen.

---

## 7. Frontend components and reusable primitives

### 7.1 Shared components

- `AppShell`, `PrimarySidebar`, `Topbar`, `WorkspaceSwitcher` (when multi-org), `GlobalSystemStatus`.
- `ProviderStatusCard`, `FreshnessIndicator`, `TimestampPair`, `DataSourceBadge`, `EnvironmentBanner`.
- `StateBadge`, `ClaimStateLabel`, `ReasonList`, `AbstentionPanel`, `EvidenceSourceLink`.
- `DataTable`, `FilterBar`, `SearchInput`, `Pagination`, `DateRangeControl`.
- `Drawer`, `Modal`, `ConfirmationDialog`, `Tabs`, `Tooltip`, `Toast`, `InlineError`.
- `ActivityTimeline`, `JobTimeline`, `InvestigationTimeline`, `AuditHistory`.
- `EmptyState`, `LoadingState`, `StaleDataNotice`, `PartialDataNotice`, `PermissionState`.
- `AccessibleChartFrame`, `ChartTooltip`, `ChartLegend`, `MapLegend`.

### 7.2 Domain components

- `ObservationPipeline` — stage counts/timestamps from backend.
- `ObservationFootprintMap` — source observation polygons with provenance.
- `EarthOperationsGlobe` — 3D Earth scene.
- `SatelliteTrackPanel` / `OrbitalIntelligenceScene` — orbit source/time and acquisition distinction.
- `MethaneEvidenceExplorer` — selected event's high-resolution methane-sensitive evidence, uncertainty, sensitivity and source provenance.
- `AtmosphericTransportScene` — versioned ECMWF-derived wind field visualization, clearly labelled modelled flow.
- `FalsificationPanel` / `FalsificationChamber` — wind/background/retrieval/product lineage and persisted scenario exploration.
- `MeteorologyPanel` — forecast run, valid time, pressure level and freshness.
- `EmitEvidenceLayers` — enhancement/uncertainty/sensitivity layer controls.
- `ClaimDecisionCard` — deterministic claim states and reasons.
- `InvestigationAssignmentPanel` / `MitigationCommandCenter` — owner/priority/due date and response lifecycle.
- `MissionReplayControls` — pause/step/inspect persisted investigation chronology.
- `ActionEvidencePanel` — stakeholder-provided vs independently checked files.
- `FollowUpAssessment` — recurrence/non-detection/not-comparable/no-data.
- `ClimateImpactLedger` — metrics separated by outcome class.
- `EvidenceManifestViewer` — product IDs/hashes/process configs.
- `EvidenceProvenanceGraph` — persisted evidence/action graph with accessible linear alternative.
- `GlobalCoverageRadar` — actual observation footprint coverage and gaps by AOI/time.

### 7.3 Component quality rules

- Components should be small and domain-oriented, not one giant dashboard component.
- Shared visual primitives should not contain scientific claim logic.
- Avoid using badge colours as the sole semantic encoding.
- Keep table data accessible and copyable; do not hide core info in hover-only affordances.
- All interactive controls have loading/disabled/error states and clear labels.

---

## 8. Live event client and data fetching

### 8.1 Preferred delivery

Use REST for current snapshots and actions; use Server-Sent Events for server-to-client updates. WebSockets are an escalation only if actual bidirectional requirements emerge.

### 8.2 Reconnection and reconciliation

- Keep a last processed event ID/sequence in memory or a safe client cache.
- Reconnect with bounded exponential backoff and jitter.
- Deduplicate event IDs and ignore stale sequence numbers where sequencing is guaranteed.
- After reconnect, reconcile resource snapshots from REST; never assume the event stream delivered every event.
- Detect heartbeat age and display reconnecting/disconnected states.
- Do not increment candidate counters optimistically because an SSE event arrived. Refetch/reconcile backend aggregates.

### 8.3 Query caching

Use the existing query cache if present. Otherwise select one maintainable query/cache library. Define `staleTime`, refetch intervals and invalidation by resource; do not globally set every resource to zero cache. Sensitive tenant queries must be scoped in cache keys and cleared on logout/tenant switch.

---

## 9. Accessibility and responsive behaviour

- Aim for WCAG 2.2 AA for the core web workflow.
- All navigation, tables, filters, dialogs, map controls and actions must be keyboard accessible.
- WebGL information has an equivalent DOM/table representation; Canvas is never the only way to inspect an event.
- Respect reduced motion: disable auto-rotation, particle animations, parallax and long camera transitions.
- Avoid flashing/flicker and high-frequency pulsing status indicators.
- Use semantic headings, landmarks, form labels, accessible dialog focus management and meaningful button names.
- Use icons with text alternatives; do not communicate status using red/green alone.
- Provide responsive layouts for laptop and tablet; phone should support reviewing status/cases and approvals even if the full globe scene is replaced with a lightweight static/2D view.
- Avoid relying on a hover interaction for essential context; touch devices require tap equivalents.

---

## 10. Performance and reliability budgets

Targets are initial engineering budgets to validate on actual machines, not contractual SLAs. Antigravity should profile representative development hardware and adjust with evidence.

### 10.1 3D scene performance

- Lazy-load the 3D bundle; first meaningful 2D application content must not wait for WebGL.
- Cap device pixel ratio (initial max 1.5–2.0 based on device tier); expose quality tiers.
- Share geometries/materials/textures; use instancing/batching for repeated markers.
- Avoid state updates in `useFrame`; mutate transforms/uniforms through refs.
- Use `frameloop="demand"` for static/low-motion scenes and request frames when input/data changes. Use continuous loop only for active animation and pause when offscreen/tab hidden.
- Avoid expensive real-time shadows, high sample counts, huge transparent particle systems, multiple large canvases and unnecessary post-processing.
- Use one primary canvas per active view unless measurements justify otherwise.
- Dispose GPU resources and remove listeners on route change/unmount.
- Handle WebGL2 unsupported/context lost; show 2D fallback and do not break rest of application.
- Target smooth 30+ FPS on the declared baseline device for the primary globe scene; aim higher on capable hardware. Measure p50/p95 frame time with representative layers loaded.

### 10.2 Data and map performance

- Paginate event tables; use server-side filtering for large event history.
- Cluster/aggregate high-count markers at low zoom; expand on selection.
- Simplify large geometries for display only and preserve originals.
- Use raster tiles/COG windows rather than large client-side arrays.
- Load only selected event evidence assets; lazy-load tabs and layers.
- Debounce map viewport queries and abort outdated requests.
- Provide progressive loading, clear partial-data state and cache invalidation tied to source/version.

### 10.3 Browser targets

Confirm browser support from the existing deployment target. Since the current Three.js WebGLRenderer uses WebGL2, a browser/device without WebGL2 must still get a complete functional 2D product experience.

---

## 11. Frontend security and privacy

- No provider username/password, OAuth token, API key, refresh token or object-storage master key in browser bundles.
- Use secure session handling and backend authorization for every resource.
- Avoid leaking sensitive location/AOI details in public URLs, telemetry or error reports.
- Sanitize rendered provider/stakeholder text; do not trust HTML in external metadata.
- Signed asset URLs must be short-lived and organization-authorized.
- Avoid storing sensitive case details in localStorage. Clear cached data when user logs out or changes organization.
- Restrict export/share controls by permission and record approval.

---

## 12. Frontend testing and verification

### 12.1 Unit/component tests

- State label mapping for every provider/product/processing/observation/evidence/response enum.
- Distinct timestamp formatting with UTC/local timezone tests.
- Demo/live label propagation.
- Status freshness calculation and stale-state boundaries.
- API unknown enum resilience.
- Accessible controls, dialog focus, keyboard operation and reduced-motion setting.
- Geographic conversion and polygon edge cases (equator, poles, antimeridian, polygon holes, MultiPolygon).
- Globe layer selection and event selection contract.
- No candidate markers when the backend event collection is empty.

### 12.2 Integration tests

- SSE event arrives, updates appropriate resource, reconnects and reconciles after interruption.
- Provider status card updates independently of browser SSE status.
- Selecting a candidate links globe, map, side panel and event detail consistently.
- Selecting EMIT enhancement/uncertainty/sensitivity layers loads their paired assets and legends.
- A missing EMIT scene or missing sensitivity layer displays `NOT ASSESSABLE`.
- External send remains disabled without a configured authorized integration and human approval.

### 12.3 Playwright E2E scenarios

1. Fresh login → overview shows backend heartbeat and provider states.
2. Live tenant with no products → no demo counters/markers are displayed.
3. Demo tenant → every page and export shows `DEMO / HISTORICAL`.
4. New TROPOMI product discovered → live feed shows actual product ID and separate timestamps.
5. Unsuitable observation → not-observable state, no candidate marker.
6. Regional candidate → evidence workspace opens with source links and abstention/review state.
7. EMIT unavailable → TROPOMI workflow remains usable; high-res status says no scene/unavailable.
8. Analyst review → investigation opened, assigned and audited.
9. Stakeholder reports repair → labelled `ACTION REPORTED`; not `VERIFIED REDUCTION`.
10. Suitable follow-up non-detection → wording states not detected in that observation, not caused by repair.
11. WebGL disabled/context lost → full core workflow continues through 2D fallback.
12. Keyboard-only/reduced-motion path → all important operations can be completed.

### 12.4 Visual QA

- Capture screenshots at desktop, tablet and narrow widths for each major screen.
- Check alignment, clipping, contrast, typography, density and actual data state labels.
- Review globe with actual footprints and a zero-data state; don't accept only decorative demo screenshots.
- Ensure map attribution, raster legend, units and timestamps are visible.
- Run browser console and network checks; no WebGL errors, secret leakage or noisy failed fetch loop.

---

## 13. Implementation order for frontend work

Follow the canonical M0–M7 order in the original blueprint. The following maps frontend work inside those milestones:

| Blueprint milestone | Frontend deliverable |
|---|---|
| M0 — Feasibility/repo audit | Existing frontend and design-system audit; confirm React/Next/Three/MapLibre versions; map source licence research; scene performance/device assessment; frontend route/data contract plan. |
| M1 — Application/data foundation | App shell, navigation, design tokens, auth boundaries, responsive layout, API client, typed domain states, demo-mode banner/namespace, loading/empty/error/stale states, basic 2D layout and globe shell with DEMO label only if fixtures are used. |
| M2 — Real TROPOMI ingestion | Live Monitor page, provider status/freshness, observation table/timeline, actual TROPOMI footprints wired to Earth globe and MapLibre; real-time SSE updates and reconnection. |
| M3 — Screening/event queue | Candidate/review queue, event investigation workspace, QA/observability, Pass 1/2, falsification panels and deterministic claim labels. |
| M4 — EMIT escalation | High-resolution evidence map with enhancement/uncertainty/sensitivity layers, scene availability and not-assessable states. |
| M5 — Climate response workflow | Investigation assignment, evidence packet review/export, contacts/approval UI, action records, follow-up task and outcome review. |
| M6 — AI + planning | Next-observation planner UI, grounded narrative review, optional Falsification Chamber 3D, wind transport visualization and Mission Replay where backend evidence exists. |
| M7 — Pilot hardening | Performance/accessibility/security pass, browser fallback, mobile/tablet verification, visual regression, observability dashboards and release polish. |

Do not make M1's decorative globe a substitute for M2's real data. The globe may be visually complete before live data arrives, but must display an unmistakable empty/awaiting-data state.

---

## 14. Frontend definition of done

The frontend is complete for controlled pilot when:

- All routes in Section 3 are implemented or explicitly deferred in a signed-off scope note.
- Live/provider/system status is truthful and timestamped.
- The overview globe renders actual backend footprints/events and correctly distinguishes them from orbit/ground tracks and customer asset context.
- Detailed event investigation uses a precise geospatial workspace and shows original evidence/uncertainty/QA.
- EMIT enhancement, uncertainty and sensitivity layers remain distinguishable and linked to real source products.
- Investigations, assignments, evidence packets, action records and follow-up outcomes are usable end to end.
- Climate metrics never translate candidates or stakeholder-reported repairs into avoided emissions.
- All 3D scenes have 2D/DOM equivalents, keyboard controls and reduced-motion behaviour.
- WebGL failure does not prevent core analyst workflows.
- Demo mode is visibly and technically isolated.
- No secret reaches the browser or Git.
- Responsive, accessibility, unit, integration and Playwright acceptance suites pass.
- Screenshots and walkthrough include both empty/no-data and real-data states where available.

---

## 15. Design references and implementation sources

The agent must re-check live versions at M0 and pin compatible dependencies; this document does not freeze npm version numbers.

- [Google Antigravity — Agent Skills](https://antigravity.google/docs/skills): skill folders and `SKILL.md` discovery.
- [Google Antigravity — Rules](https://antigravity.google/docs/rules/): persistent rules, triggers and workspace discovery.
- [Google Antigravity — /plan](https://antigravity.google/docs/plan/): reviewable planning workflow.
- [Next.js — Server and Client Components](https://nextjs.org/docs/app/getting-started/server-and-client-components): keep interactivity/browser APIs in client components.
- [React Three Fiber — Frame Loop](https://r3f.docs.pmnd.rs/next/frame-loop): `always`, `demand` and `never` rendering modes.
- [React Three Fiber — Performance Pitfalls](https://r3f.docs.pmnd.rs/advanced/pitfalls): object reuse, instancing and avoiding state updates in render loops.
- [Three.js — WebGLRenderer](https://threejs.org/docs/pages/WebGLRenderer): WebGL2 renderer requirements.
- [MapLibre — Custom Layers](https://maplibre.org/maplibre-gl-js/docs/API/interfaces/CustomLayerInterface/): custom WebGL layers and 3D rendering context.
- [MapLibre — GeoJSONSource](https://maplibre.org/maplibre-gl-js/docs/API/classes/GeoJSONSource/): GeoJSON source behavior.
- [MapLibre — Globe and 3D capabilities](https://maplibre.org/projects/gl-js/): map/globe/terrain/raster and Three.js integration options.

**Asset rights:** any Earth texture, imagery, terrain, starfield, basemap, icon set, font, model or texture downloaded by Antigravity must be checked for licence, attribution, commercial use, retention and redistribution. Prefer generated procedural assets or public/open datasets with clear documented rights. Do not use a random satellite image as a background if its rights are unclear.
