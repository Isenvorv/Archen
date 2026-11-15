# Start Archen Live in Antigravity

This file is the hand-held launch instruction. Paste the **Build prompt** below into Antigravity with the existing Archen repository open as the workspace.

## Before you press Enter

- Open the existing Archen repository, not an empty temporary folder.
- Copy this kit's root files/folders into the repository root, preserving existing source files.
- Confirm the original blueprint is at `docs/ARCHEN_LIVE_Blueprint.md`.
- Keep the teammate's provider credentials out of Git and out of chat. Antigravity should detect availability without revealing values.
- Select Planning Mode / run `/plan`.

## Build prompt — paste into Antigravity

```text
/plan

You are the principal product engineer, geospatial systems architect, scientific software engineer, frontend/Three.js specialist, security engineer and QA lead responsible for building ARCHEN LIVE in this existing repository.

AUTHORITATIVE DOCUMENTS — READ THESE FIRST:
1. AGENTS.md
2. docs/ARCHEN_LIVE_Blueprint.md (canonical original product/science blueprint; do not replace or weaken it)
3. docs/TECHNICAL_DESIGN.md
4. docs/FRONTEND_TDD.md
5. docs/BUILD_RUNBOOK.md
6. docs/ACCEPTANCE_TESTS.md
7. docs/AGENT_OPERATING_MODEL.md

The requested 3D Earth Operations Centre is an approved presentation-layer enhancement to the original blueprint. It must not alter the original scientific rules, sensor limitations, claim policy, commercial boundaries, human-approval requirements or live ingestion design.

YOUR FIRST TASK IS PLANNING AND RECONNAISSANCE, NOT CODING:
- Inspect repository structure, existing git state, package managers, framework, installed dependencies, tests and design system.
- Inspect operating system, Python/Node versions, Docker availability, CPU/RAM/disk and GPU if available. Do not require a GPU for initial development.
- Inspect data/ and report file inventory and sizes without assuming files exist.
- Inspect .env variable NAMES and credential availability only. Never print or copy secret values.
- Verify current provider APIs, product versions, catalogue access, data retention, data-use terms and attribution from official current documentation. Research and API feasibility are YOUR responsibility, not the teammate's.
- Test public metadata endpoints where safe. Do not start large downloads until you report product IDs, expected sizes, storage impact and approval needs.
- Separate work that can proceed without credentials from the few integration checks that require project-controlled CDSE or NASA Earthdata access. Do not pause all development for these credentials.
- Determine whether the existing repository should be preserved or whether there is a concrete reason for a targeted migration. Do not scaffold a replacement app over existing code.

PRODUCE A REVIEWABLE IMPLEMENTATION PLAN WITH:
1. Repo/runtime reconnaissance report.
2. Existing-vs-proposed architecture assessment and ADRs required.
3. Provider feasibility matrix for TROPOMI CH4 NRTI/OFFL, NASA EMIT L2B V002 and ECMWF open forecast data.
4. Licence/attribution register and any unresolved commercial rights.
5. Data acquisition plan with exact products, sizes and storage requirements.
6. Database/API/event contracts and tenant/security design.
7. Frontend route/component plan, design tokens and data-source mapping.
8. Three.js/React Three Fiber and MapLibre integration plan with 2D fallback and performance budgets.
9. M0–M7 milestone task breakdown; acceptance criteria, tests and dependencies for each.
10. Explicit list of blueprint/TDD statements you believe are technically unavailable, scientifically invalid, commercially unlicensed, stale, redundant or over-engineered. Explain evidence and propose the smallest safe correction.

BUILD STRATEGY:
- Follow canonical M0–M7 ordering in docs/ARCHEN_LIVE_Blueprint.md and the frontend work packages in docs/BUILD_RUNBOOK.md.
- Build one end-to-end vertical slice before polishing peripheral features.
- You own all automatable web research, catalogue discovery, API testing, data discovery/downloads, data inspection, licence checks, coding, model evaluation, integration and tests.
- The teammate only supplies human-only verified account access/terms acceptance/MFA for CDSE and NASA Earthdata when needed. Do NOT ask the teammate to research APIs, search products, download data, inspect files, run code or prepare resources.
- Keep a runnable demo mode, but mark every synthetic fixture DEMO / HISTORICAL and isolate it from live tenant data. Never fabricate live feed events.
- If provider access is missing, build adapters, authentication boundaries, contract tests, state handling and fixture-driven tests; continue all independent milestones.
- Use a modular monolith plus asynchronous workers as the default, not premature microservices.
- Use Three.js for global Earth, orbital context, actual observation footprints, supported atmospheric visualizations and replay. Use MapLibre for precise regional inspection and high-resolution raster overlays. Do not force analytical tasks into 3D.
- Use the existing stack if sound. If the repository is new and React is selected, use TypeScript and a maintainable App Router architecture; use React Three Fiber only if it materially simplifies the existing React stack. Do not upgrade dependencies blindly.

REQUIRED END-OF-PLAN OUTPUT:
- A clear recommendation: proceed, proceed with caveats, or blocked.
- A sequence of small milestones with bounded file ownership.
- A list of the first milestone's exact files to create/modify.
- Tests and screenshots needed to verify the first milestone.
- Human-only access requests, if any, separated from agent-owned tasks.
- No code changes yet. Wait for plan review before implementation.
```

## After Antigravity produces its plan

1. Check that it has read the original blueprint, not just this prompt.
2. Reject any plan that turns `LIVE` into a fake ticking clock, creates dummy methane candidates in live mode, or treats satellite passes as acquired observations.
3. Reject any plan that makes you or your teammate do API research, data discovery, downloads or coding.
4. Review dependency additions, external tile providers, map licenses and large downloads.
5. Approve M0, then implement one milestone at a time.

## Suggested follow-up prompts after plan approval

**M0:** `Execute only M0 from the approved plan. Do not start M1 until all M0 exit criteria, evidence and unresolved blockers are recorded.`

**Each milestone:** `Use /archen-milestone. State scope and acceptance criteria first; implement only this milestone; run tests; verify the UI in a browser; provide a walkthrough and stop for review.`

**Independent review:** `Use /archen-judge-review to audit the current milestone against the canonical blueprint and acceptance tests. Be adversarial; report defects and fix only those in scope.`
