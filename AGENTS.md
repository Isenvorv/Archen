# ARCHEN LIVE — Operational Principles and System Rules

This file guides all agents and automated developers working in `archen`.

## Authoritative Documentation Map
1. `docs/ARCHEN_LIVE_Blueprint.md` — Canonical product, scientific rules, and M0–M7 specifications.
2. `docs/ARCHEN_LIVE_Technical_Design.md` — Architectural contracts, domain models, and service interfaces.
3. `docs/ARCHEN_LIVE_Frontend_TDD.md` — Earth Operations Centre UX, Three.js 3D Globe, and visual systems.
4. `docs/ARCHEN_LIVE_Antigravity_Start_Here.md` — Build guidelines, planning protocols, and operational constraints.

## Non-Negotiable Science & Product Rules (Blueprint Section 1)
1. **No fabricated live status:** Every observation, event, source timestamp, and processing state must be backed by a provider record or Archen job record. Demo/mock fixtures must be explicitly labelled `DEMO / HISTORICAL`.
2. **No facility attribution from TROPOMI alone:** TROPOMI is regional screening evidence ($5.5 \times 3.5\text{ km}^2$). Facility ownership can never be claimed without high-resolution soundings (EMIT 60m) or field LDAR.
3. **No optical-image methane claims:** Multispectral RGB/SWIR alone is not methane confirmation.
4. **No emission-rate numbers without a validated method:** Flux quantification requires documented wind inputs, calibration limits, and uncertainty bounds.
5. **No causal mitigation claims from non-detection:** Non-detection means only that methane was not detected in that suitable observation. It never proves emissions ceased or that a repair caused the change.
6. **Context cannot create a detection:** Infrastructure maps cannot turn a non-detection into an emission event.
7. **AI cannot set claims or send external alerts:** ML models propose structured summaries; a deterministic engine controls claim states.
8. **Abstention is a valid result:** When observability, wind (<0.5 m/s), or QA (<0.5) is insufficient, Archen must abstain (`ABSTAIN`).
9. **Preserve source lineage:** Raw NetCDF/GeoTIFF metadata and SHA-256 hashes must remain immutable; link NRTI to OFFL without silent overwrite.
10. **Commercial rights are a release gate:** Every dataset, basemap, and model must carry recorded license IDs.

## Hardware & Engineering Guidelines
- **Target Hardware:** Intel Core i5-7200U (2 cores / 4 threads), 12 GB RAM.
- **Concurrency:** Sequential or bounded execution. No unconstrained multiprocessing or infinite background pollers.
- **Simplicity (Ponytail Mode):** Write the minimum clean, correct code that fulfills the requirement. Do not add premature microservices, Kubernetes, or unnecessary dependencies.

## Frontend Visual & Technical Standards: Living Planetary Telemetry (NASA Eyes Benchmark)

All frontend development in Archen must adhere to the **93+/100 Living Planetary Telemetry** standard:

1. **Planetary Viewport Primitive:**
   - The application viewport is a fixed `100vw × 100vh` 3D WebGL stage.
   - Never regress to traditional enterprise SaaS dashboard layouts (sidebars with nested tables, disconnected flat cards, or text-heavy hero sections).
   - Earth is always physically present, interactive, and central.

2. **Physically-Grounded 3D Earth Layers:**
   - **Surface Layer:** Authentic equirectangular NASA Blue Marble day texture, night city lights radiance, and ocean specular glint driven by dynamic sun direction.
   - **Atmosphere Layer:** Semi-transparent cloud sphere rotating independently (`+0.00035 * timeWarp`) with additive blending, enveloped by an inverted Rayleigh scattering limb Fresnel halo.
   - **Orbital Mechanics:** Satellites (Sentinel-5P, ISS/EMIT, MethaneSAT, Sentinel-2A, Landsat 9) cruise along 3D orbital splines matching exact altitudes, inclinations, velocities, and nadir sensor swath cones.

3. **Signature Wow Moment: "Orbital Intercept & Spectral Dive":**
   - Seamless camera interpolation between `GLOBAL` (hemispheric scan), `INTERCEPT_SATELLITE` (824 km orbital ride-along with sensor frustum), and `SPECTRAL_DIVE_GROUND` (2.5 km plunge down to facility level).
   - During ground dive, global 3D marker stems must be hidden automatically to prevent visual occlusion of the 20m high-res facility orthophoto.
   - 3D volumetric plume particles must advect downwind according to real ERA5 wind vectors (e.g., 248° WSW @ 6.4 m/s).

4. **Tactile HUD Design Language (Obsidian Glass):**
   - Background: Obsidian glass `rgba(9, 13, 20, 0.76)` with 16px backdrop blur, hairline borders (`rgba(207, 227, 240, 0.14)`), 2px micro-radii, and corner registration ticks (`+`).
   - Color is Semantic Meaning Only: Warm ramp (`#FF5722`) = methane concentration; Cold instrument cyan (`#7CC4FA`) = sensor geometry/orbit; Emerald (`#10B981`) = verified resolution; Sky blue (`#38BDF8`) = pending mitigation.
   - Non-blocking layout: Header at top, collapsible Story Rail on left, collapsible Forensic Inspector Drawer on right, time-warp scrubber with cryptographic hash provenance at bottom.

5. **Mandatory Delivery Verification Gate:**
   - Before presenting any frontend delivery link to the user, run an automated headless Playwright test covering all 5 stages, lens toggles, zero console errors (`pageerror` and severe console logs), and take screenshot evidence.
   - Only deliver the link once all criteria are 100% verified.
