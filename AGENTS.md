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
