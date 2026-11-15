# ARCHEN  --- Agent Build Blueprint

## Verifiable methane intelligence that turns Earth observation into defensible climate action

**Purpose:** Product and engineering brief for an autonomous coding
agent.\
**Approach:** Define the problem, product behavior, scientific
boundaries, essential capabilities, and acceptance criteria. Leave
implementation architecture and detailed engineering choices to the
agent.

------------------------------------------------------------------------

## 0. Mission

Build **Archen**, a climate-intelligence platform that turns real
satellite methane observations into evidence-backed decisions and
traceable follow-up actions.

Archen helps an analyst answer five questions:

1.  What was observed?
2.  Is the observation good enough to interpret?
3.  Does the apparent anomaly survive attempts to disprove it?
4.  What is the strongest claim the evidence supports?
5.  What should happen next, and can the reasoning and response be
    audited?

**Core workflow:** `OBSERVE → CHALLENGE → CLAIM → ACT → ATTEST`

**Product promise:**

> Archen turns uncertain satellite methane observations into
> stress-tested, auditable climate decisions---with a traceable path
> from evidence to action.

Do not build a generic environmental dashboard, a blockchain showcase,
or an AI chatbot with a map attached. Build one coherent intelligence
product in which each major capability contributes to a real
climate-monitoring decision.

------------------------------------------------------------------------

## 1. The problem

Methane is a significant climate challenge. Satellite observations can
reveal broad patterns and potential anomalies, but an observation is not
automatically proof of a leak, facility, operator, or emission rate.
Spatial resolution, retrieval quality, atmospheric transport, clouds,
surface conditions, and other effects complicate interpretation.

The gap Archen addresses is the journey between **observation and
defensible action**:

-   Raw observations are difficult for non-specialists to interpret.
-   An anomaly can be mistaken for a confirmed source.
-   Uncertainty and contradictory evidence are often hidden behind a
    single score.
-   Follow-up investigations can become disconnected from their original
    evidence.
-   Environmental claims and response histories need transparent,
    reproducible records.

### Intended users

Design primarily for an analyst reviewing an event, while keeping the
workflow useful to: - environmental analysts and researchers, -
regulators and public agencies, - methane-emitting industry operators, -
NGOs and independent monitors, - climate / ESG teams.

The MVP does not need separate products for each audience.

------------------------------------------------------------------------

## 2. Product principles

### Scientific honesty over visual certainty

-   Use real environmental observations in the real-data workflow.
-   Preserve native spatial resolution and footprint geometry.
-   Distinguish measured data, derived analysis, contextual information,
    and illustrative UI.
-   Make missing data, uncertainty, and abstention visible.
-   Never invent emission rates, facility identities, confidence
    percentages, validation results, or corroboration.

### Evidence before attribution

A nearby facility or infrastructure layer may provide context. It must
never create or validate a methane detection.

Keep these claims distinct: - observable scene, - anomaly, -
transport-consistent anomaly, - regional source hypothesis, -
independently corroborated source, - completed mitigation response.

### Falsification, not decorative confidence

Challenge candidates against plausible alternative assumptions. Show
what was tested, what survived, what failed, and what remains unknown.
Do not call sensitivity results calibrated confidence intervals or
probabilities unless a defensible statistical model supports that
interpretation.

### Blockchain as an integrity mechanism

Blockchain is not the source of environmental truth. It can preserve a
tamper-evident attestation to a specific evidence package and action
history. Keep large datasets off-chain and explain exactly what the
attestation does---and does not---prove.

### Operational usefulness

Every meaningful event should lead to a next step: request
corroboration, inspect a region, wait for another overpass, collect
evidence, assign an investigation, record a response, or explicitly take
no action because evidence is insufficient.

### Complete vertical slice over feature count

A smaller system that works from real observation through analysis,
decision, action, and attestation is better than a large interface full
of inactive controls.

------------------------------------------------------------------------

## 3. Product experience and visual direction

Aim for a premium geospatial operations terminal: - dark navy / graphite
foundation, - restrained cyan or teal or neon yellow for active and positive states, -
amber for caution and investigation, - red for urgent or adverse
states, - precise typography and compact information hierarchy, - crisp
borders, subtle depth, restrained motion, - high map legibility and
accessible contrast.

Avoid generic SaaS cards, excessive glow, decorative sci-fi effects, and
meaningless charts. It should feel like serious climate-monitoring
software.try to use three.js.

### Main application shell

The reference composition suggests:

**Global navigation** - Archen identity and short product promise. -
Main destinations such as Global View, Events, Analytics, Action Ledger,
Evidence / Blockchain, and About. - Visible data freshness, system
status, and current data mode.

**Global map workspace** - Real methane observations / native
footprints. - Candidate events and event regions. - Wind / transport
context when available. - Geographic boundaries and optional
infrastructure context. - Event selection and clear spatial distinction
between observation footprint, candidate region, and inferred search
corridor.

**Event / Decision panel** - Current decision and its meaning. -
Observation and quality summary. - Evidence supporting the signal. -
Tests performed and their outcomes. - Uncertainty and limitations. -
Defensible attribution level. - Recommended next action. - Evidence
attestation status.

**Analysis workspace** - Observation details. - Enhancement and spatial
extent where supported. - Wind / transport context. - Background
comparison. - Retrieval / artefact checks. - Sensitivity results. -
Time-series context when available. - Claim progression.

**Action and evidence workspace** - Recommended and created actions. -
Status, owner, and history where configured. - Evidence attached to
actions. - Event history and package hash. - Blockchain transaction /
attestation status. - Reproducibility details.

The agent may improve the information architecture. These are product
needs, not mandatory page names.

### Data-driven UI

The reference image contains illustrative values, dates, identifiers,
map markers, and statuses. Treat them as composition cues only. Never
hardcode them as live facts.

Populate the interface from real backend results or clearly labelled
demonstration fixtures. If a metric is unavailable, show "Not
available," "Not assessed," or omit it. Every visible control must work;
unimplemented features must not be presented as operational.

------------------------------------------------------------------------

## 4. Core analytical capability

The agent should design the internal modules and interfaces. The
following defines required behavior, not exact algorithms, classes, API
routes, or folder structure.

### 4.1 Real observation ingestion

Use real **Sentinel-5P / TROPOMI methane observations** as the primary
MVP data source.

The ingestion capability should: - retrieve or load supported real
product files, - parse relevant geospatial and methane variables, -
preserve product metadata and acquisition time, - retain native
footprint / pixel geometry, - apply documented quality screening, -
expose provenance, - handle missing, malformed, or unavailable inputs
gracefully.

Use current authoritative product documentation to select variables,
quality flags, and assumptions. Record product / processor version. Do
not assume variable names or conventions are identical across product
versions.

A cached real-data replay path is important for a deterministic
demonstration. Live retrieval can be added where feasible, but the
application must remain useful if remote sources are unavailable.

### 4.2 Observability and quality

Before making a claim, assess whether the scene can support the
requested analysis. Consider available factors such as valid-pixel
coverage, retrieval quality, spatial coverage, missing data, surface /
scene conditions, and known retrieval limitations.

Do not invent a universal observability percentage. Explain the criteria
and expose reasons for downgrade or abstention.

Keep these meanings distinct: - **NOT OBSERVABLE:** available data
cannot support the requested analysis. - **OBSERVABLE:** data is usable
for the stated screening task. - **NO ANOMALY:** an observable scene did
not produce a qualifying anomaly. - **ABSTAIN:** evidence is
insufficient, conflicting, or too sensitive to assumptions.

### 4.3 Candidate detection

Identify potential anomalies with a defensible, explainable method
suitable for the data resolution and available time.

The first detection pass should be independent of source attribution. It
asks whether a local observation is unusual enough to investigate---not
where a facility is or who is responsible.

Select and document a method appropriate to the product, native
footprints, and spatial sampling. Do not describe a simple residual as a
validated methane-plume detector unless it has been validated.

### 4.4 Atmospheric challenge

After candidate formation, evaluate atmospheric consistency using
available meteorological data.

Show the wind source, timestamp, spatial resolution, and vertical level.
Explain how wind is used. Distinguish a transport-consistency proxy from
a fully modelled atmospheric transport calculation.

If using 10 m wind, label it explicitly as a 10 m wind proxy. Do not
call it PBL-weighted transport unless pressure-level winds and
appropriate weighting are actually implemented.

### 4.5 Background analysis

Keep current-event background comparison separate from historical
unusualness:

-   **Event background:** whether the observation is elevated relative
    to a defensible background for that scene.
-   **Historical comparison:** whether it is unusual relative to a
    suitable historical baseline.

Do not collapse these into a single maximum-background operation. A
large climatology archive must not be a prerequisite for the first
useful decision.

Expose background assumptions and test whether the candidate is
sensitive to reasonable alternatives.

### 4.6 Falsification Engine

This is Archen's signature capability.

Challenge each candidate using tests genuinely supported by available
data. Likely families:

1.  **Wind sensitivity:** does interpretation change under plausible
    wind perturbations?
2.  **Background sensitivity:** does the anomaly persist under
    reasonable alternative background choices?
3.  **Retrieval / artefact sensitivity:** do relevant retrieval variants
    or spatial artefact checks materially alter the candidate?

Produce a **Falsification / Sensitivity Envelope** that communicates: -
what was varied and why, - what remained stable, - what changed or
failed, - how the result affects the permitted claim.

Use deterministic seeds or reproducible settings where stochastic
sampling is used. Report sensitivity, not a confidence interval, unless
statistical calibration supports it.

Provide a prominent **STRESS TEST** interaction. It must run real
backend analysis or retrieve a real computed result---not animate
fabricated outcomes.

### 4.7 Evidence families

Organize evidence into understandable families instead of hiding it
inside one opaque score:

-   **QUALITY** --- is the observation usable?
-   **SIGNAL** --- is there a meaningful anomaly?
-   **TRANSPORT** --- is the pattern consistent with stated wind
    assumptions?
-   **EXTERNAL** --- is there independent corroboration?
-   **CONTEXT** --- what geographic or infrastructure context matters?
-   **TEMPORAL** --- optional when repeated observations can be properly
    linked.

Context is never detection evidence. Show both supporting and
contradictory evidence.

### 4.8 Claim engine

Translate evidence into a defensible statement. A useful conceptual
progression:

`OBSERVATION → ANOMALY → TRANSPORT-CONSISTENT ANOMALY → REGIONAL ATTRIBUTION → INDEPENDENT CORROBORATION`

The implementation may choose a better state model, but must preserve
these distinctions.

Possible outcomes: - **NO ANOMALY** - **ABSTAIN** - **PROBABLE** -
**VERIFIED** --- only when independent corroboration or a genuinely
rigorous verification pathway supports it.

A TROPOMI-only candidate must not become verified facility attribution.
"Artifact suspected" is better represented as a reason / warning than as
an interchangeable decision outcome.

Show: - what is supported, - what is not supported, - what evidence is
missing, - what would change the decision.

Avoid false precision and arbitrary confidence percentages.

### 4.9 Resolution-adaptive escalation

Acknowledge what each sensor can and cannot resolve.

Intended workflow:

`Wide-area satellite screening → candidate challenge → regional search corridor → higher-resolution / independent observation → corroboration if available`

Do not imply an external source has been queried or corroboration exists
unless the integration actually returns it. When unavailable, say
corroboration is required and recommend the next observation or
investigation step.

### 4.10 Quantification boundaries

For the MVP, prefer supported observational quantities: - methane
enhancement, - spatial extent, - residual magnitude, - sensitivity
range, - observation coverage.

Area-integrated enhancement may be a later capability if rigorous. Do
not output tonnes/hour or another emission rate unless the necessary
atmospheric, spatial, temporal, and uncertainty model is implemented and
documented. Otherwise state that Archen is performing screening, not
emission-rate quantification.

------------------------------------------------------------------------

## 5. Climate action workflow

Archen must not stop at displaying a candidate.

A decision should be able to produce a structured follow-up action, for
example: - request higher-resolution observation, - inspect an upwind
search corridor, - seek independent corroboration, - review a repeated
observation, - assign an investigation, - record that no action is
justified yet.

Design a minimal usable action lifecycle. It may include proposed,
assigned, in progress, evidence submitted, resolved, and closed / not
substantiated.

An action record must link to the event and evidence package that
motivated it. Updates should preserve history rather than silently
overwrite the original decision.

For the MVP, an action can be created and updated inside Archen without
external organization integrations. Make clear that this is an internal
workflow record---not proof that a real-world mitigation intervention
occurred.

------------------------------------------------------------------------

## 6. Blockchain and evidence integrity

Blockchain has one narrow purpose:

> **Attest that a specific version of an evidence package and/or action
> record existed at a particular point in time, and make later tampering
> detectable.**

It does not prove the underlying observation is correct, that a methane
source exists, or that mitigation occurred.

### Evidence package

Create a canonical, versioned package containing appropriate references
to: - event identifier, - observation / product identifier and
acquisition time, - source data reference and cryptographic hash where
practical, - processing / analysis version, - configuration and
parameters, - evidence-family results, - falsification inputs and
outputs, - claim and limitations, - recommended action, -
reproducibility metadata.

Keep the full package and large data files off-chain.

### Attestation

Hash the canonical package and submit a minimal attestation to an
EVM-compatible test network or another suitable network selected by the
agent.

The design should allow a user to: - retrieve the referenced package, -
recompute its hash, - compare it with the on-chain hash, - inspect
transaction and attestation metadata.

A simple contract is preferable to a token economy. Potential operations
include attesting a package, registering an action record / update, and
retrieving an attestation. Select the schema and network based on
feasibility, security, cost, and tooling.

### Honest blockchain UX

Distinguish: - not attested, - awaiting wallet / network, - transaction
submitted, - confirmed, - verification mismatch / failed.

Do not show "Blockchain Verified" before confirmation and hash
verification. If the network is unavailable, the application must still
work and label the record honestly as not attested or locally hashed.

Do not put raw satellite files, personal data, sensitive operational
details, or large payloads on-chain. Never invent transaction hashes or
explorer links.

------------------------------------------------------------------------

## 7. Reproducibility and provenance

For every decision, preserve enough information to reconstruct the
analysis: - source data identity, - product / processor version, -
observation time, - software version, - configuration, - input hashes
where feasible, - selected method and parameters, - sensitivity settings
/ random seed, - resulting decision and reason codes.

Provide a **REPRODUCE** action that reruns or reconstructs the result.
If exact reproduction is impossible because a remote source or
dependency changed, explain why and preserve the original result.

Distinguish original result, later re-analysis, superseding observation,
and action update.

------------------------------------------------------------------------

## 8. Data modes and demo integrity

Design clear data modes. A sensible default is deterministic replay
using cached real observations, with live ingestion optional.

Possible modes: - **REAL REPLAY:** cached real source observations
processed through the real pipeline. - **LIVE:** fresh retrieval where
available; show source latency and provisional status. - **TEST
FIXTURE:** controlled test inputs, visibly marked and never confused
with live or real replay results.

The agent may choose different labels, but users must always know
whether they are viewing real observations, replayed real observations,
or test fixtures.

The product must remain functional if live retrieval or blockchain is
unavailable.

------------------------------------------------------------------------

## 9. Demo narrative

Build around one compelling, traceable event---not many disconnected
features.

1.  Open the global observation view.
2.  Select a real, preloaded candidate in a suitable methane-observation
    region.
3.  Inspect the original observation and quality.
4.  Run or inspect falsification tests.
5.  Show what survives and what remains uncertain.
6.  Present the strongest defensible claim and what cannot yet be
    claimed.
7.  Generate a next action, such as requesting independent
    high-resolution corroboration.
8.  Create an evidence package and attest its hash on the test network.
9.  Verify that the package hash matches the attestation.
10. Show how action updates remain linked to the original evidence.

A small set of carefully selected scenes is enough: - a relatively
strong / localized candidate, - a difficult or mixed urban scene, - a
degraded / low-observability scene.

These are demo and regression examples, not a scientific validation
dataset. Do not claim model performance from a handful of handpicked
scenes.

------------------------------------------------------------------------

## 10. Implementation freedom

The agent is expected to make engineering decisions independently.

Do not treat this brief as a prescription for exact folders, classes,
routes, database tables, state libraries, map libraries, or deployment
topology.

Choose a coherent architecture based on the repository and actual
implementation needs. It must support: - reliable real-data ingestion, -
reproducible scientific processing, - a responsive geospatial
interface, - event and action persistence, - evidence package
generation, - blockchain attestation, - graceful failure and
deterministic demo behavior.

A Python scientific backend and modern web frontend with a geospatial
map may be a reasonable starting direction, but validate rather than
blindly follow it.

Avoid premature microservices, distributed queues, and fashionable
technologies that do not improve the user journey.

### Agent responsibilities

**Before implementation** 1. Inspect the repository, files, runtime, and
available integrations. 2. Identify what already works and what must be
replaced or extended. 3. Research current authoritative data-product
documentation and relevant blockchain tooling. 4. Identify scientific
assumptions and integration risks. 5. Choose an architecture and briefly
explain key decisions. 6. Define staged implementation with a working
vertical slice first.

**During implementation** 1. Build the complete product flow, not
isolated screens. 2. Keep data models and API contracts coherent. 3.
Populate UI from backend results or visibly marked fixtures. 4. Make
controls functional. 5. Test scientific and integrity behavior. 6. Keep
the application runnable and document setup. 7. Do not stop at a plan or
scaffold if the environment permits implementation.

If credentials, wallet access, RPC endpoints, or data access are
unavailable, implement the integration boundary and a clearly labelled
local/development path. Never fabricate a successful external
transaction or live data fetch.

------------------------------------------------------------------------

## 11. Non-negotiable constraints

1.  No fabricated environmental measurements presented as real.
2.  No fabricated live counts, event totals, dates, transaction hashes,
    or confirmations.
3.  No facility-level attribution from coarse satellite observations
    alone.
4.  No emission-rate claims without a defensible implemented model.
5.  No fake confidence scores or uncalibrated probability language.
6.  No context layer used to manufacture detection evidence.
7.  No blockchain claim beyond what hash attestation proves.
8.  No fake mitigation completion or external notification.
9.  No inactive controls presented as functional.
10. No synthetic fixture presented as a real observation.
11. No arbitrary scientific thresholds without rationale and tests.
12. No excessive architecture complexity before the end-to-end workflow
    works.

When evidence is insufficient, abstention is a valid and valuable
outcome.

------------------------------------------------------------------------

## 12. Definition of done

The MVP is complete only when a user can:

-   Open Archen and understand its purpose immediately.
-   View at least one real, reproducible methane observation on the map.
-   Select a candidate and inspect native observation context and
    quality.
-   See how the anomaly was derived.
-   Inspect supported, reproducibly computed wind, background, and
    artefact sensitivity tests.
-   Understand the claim level and limitations.
-   See a concrete next action.
-   Create and update an action record linked to the event.
-   Generate a canonical evidence package.
-   Hash and attest it on the selected test network when configured.
-   Verify the on-chain hash against the off-chain package.
-   Reproduce or reconstruct the analysis from recorded inputs.
-   Continue using the application honestly when live data, wallet
    access, or blockchain connectivity is unavailable.

### Quality gates

**Scientific** - Product variables and quality flags are documented. -
Native footprints are preserved. - Assumptions are visible. -
Unsupported attribution and quantification are absent. - Tests cover
analytical edge cases and abstention.

**Technical** - Application starts from documented instructions. - Core
API and UI paths work. - Errors are visible and handled. - Important
calculations and evidence serialization have automated tests. - No
critical button is decorative.

**Blockchain** - Hash serialization is deterministic and versioned. -
Confirmed transactions can be independently checked. - Failure and
unconfigured states are handled. - On-chain data is minimal.

**Product** - Main event journey is understandable without a verbal
explanation. - Map and decision panel are readable. - Observation,
inference, claim, action, and attestation are distinct. - Demo runs
reliably from a clean start.

------------------------------------------------------------------------

## 13. Priorities

Treat these as outcome priorities, not a rigid task checklist.

### P0 --- Complete vertical slice

-   Real observation replay and provenance.
-   Native-footprint map.
-   Quality / observability assessment.
-   Candidate detection.
-   Supported falsification tests.
-   Claim / decision presentation.
-   Event detail and next action.
-   Action record persistence.
-   Evidence package and deterministic hash.
-   Working test-network attestation path, with honest fallback.
-   Reproduction path.
-   Polished, coherent interface.

### P1 --- Strengthen usefulness

-   More real scenes and geographic coverage.
-   Better external corroboration integration.
-   Improved temporal comparisons.
-   More capable action assignment and evidence updates.
-   Better historical context and evaluation.
-   More complete data-health monitoring.

### P2 --- Advanced capabilities

-   More sophisticated atmospheric transport.
-   Stronger sensor prioritization and resolution-adaptive workflows.
-   Advanced spatial / temporal analysis.
-   Optional 3D scientific visualization based on real backend data.
-   Additional organizational integrations.

Do not start P1 or P2 while P0 is incomplete.

------------------------------------------------------------------------

## 14. Judging criteria: make each criterion demonstrable

  -----------------------------------------------------------------------
  Criterion                           Product proof
  ----------------------------------- -----------------------------------
  **Climate Impact**                  Real methane observations,
                                      understandable event
                                      prioritization, and a credible
                                      follow-up / mitigation workflow

  **Innovation & Creativity**         Falsification-first analysis,
                                      explicit claim boundaries,
                                      resolution-aware escalation, and
                                      evidence-to-action traceability

  **Technical Execution**             Real environmental data pipeline,
                                      defensible scientific processing,
                                      working application,
                                      reproducibility, and real
                                      smart-contract attestation

  **Practical Usefulness**            Usable workflow for screening,
                                      prioritizing, assigning,
                                      documenting, and reviewing
                                      environmental investigations
  -----------------------------------------------------------------------

The strongest demo is not the largest feature count. It is a convincing
chain in which every step works and the judge can inspect why it
happened.

------------------------------------------------------------------------

## 15. Pitch

### Short pitch

**Archen is a verifiable methane intelligence platform that turns
satellite observations into stress-tested environmental decisions and
traceable climate actions.**

### Expanded pitch

Methane monitoring is not just a detection problem. A satellite anomaly
is not automatically a confirmed leak, and environmental action requires
a defensible understanding of what the evidence supports. Archen
analyzes real satellite observations, challenges candidate anomalies
against atmospheric and retrieval uncertainties, communicates the
strongest defensible claim, and guides the next investigation or
corroboration step. It then creates a reproducible evidence package and
a tamper-evident blockchain record connecting the observation, decision,
and follow-up action.

### What makes Archen different

-   It does not merely display methane data; it explains what the data
    supports.
-   It does not hide uncertainty; it tests whether a claim survives.
-   It does not stop at detection; it routes evidence toward a practical
    next step.
-   It does not use blockchain as decoration; it uses cryptographic
    attestation to preserve evidence and action history.

------------------------------------------------------------------------

## 16. Final instruction to the coding agent

You are the autonomous technical team responsible for turning this brief
into a complete, working application.

**Use this document as the product contract, not as a pre-written
implementation.**

Exercise independent judgement: - inspect the actual repository, -
choose and justify the architecture, - verify data and protocol
assumptions, - design the domain model, - build the end-to-end
workflow, - test it, - refine the interface, - document how to run and
demonstrate it.

Challenge this brief when a requirement is scientifically invalid,
technically infeasible, redundant, or harmful. Explain the trade-off and
implement the strongest honest alternative.

Do not ask for approval on routine engineering choices. Make sensible
decisions and continue. Ask only when a genuinely blocking external
dependency or irreversible product decision cannot be resolved from
available context.

> **The goal is not to reproduce a mockup. The goal is to build the real
> system that the mockup promises.**

------------------------------------------------------------------------

# Appendix A --- Three-pass professional refinement log

This blueprint was refined through three deliberate review passes. The
log records the main weaknesses found and the changes made.

## Pass 1 --- Product and judging alignment

**Review question:** Does the brief directly answer all four judging
criteria, or is it still primarily a methane analytics concept?

**Weakness found:** A technically impressive detection dashboard could
score well on execution but leave climate impact and practical
usefulness implicit. Blockchain could also become an ornamental add-on.

**Changes made:** - Reframed the product around the full
observation-to-action journey. - Made the action workflow a core
capability rather than a future feature. - Gave blockchain a narrow,
verifiable evidence-attestation role. - Added a
judging-criteria-to-product-proof mapping. - Made the demo narrative end
with a verifiable evidence record and action history.

## Pass 2 --- Scientific and trust review

**Review question:** Could a domain expert identify overclaiming, false
precision, or misleading blockchain language?

**Weakness found:** Satellite anomalies can be overstated as confirmed
leaks; coarse observations can be presented as facility attribution;
sensitivity can be mislabelled as confidence; blockchain can be mistaken
for proof that the environmental claim is true.

**Changes made:** - Explicitly separated observation, anomaly, regional
attribution, corroboration, and mitigation. - Required native footprint
preservation and visible data provenance. - Distinguished event
background from historical comparison. - Defined falsification outputs
as sensitivity evidence, not automatically calibrated probability. -
Restricted verified claims to independent corroboration or a rigorous
verification path. - Clarified that blockchain attests to a specific
package hash, not the truth of the underlying claim. - Added explicit
no-fabrication and no-false-quantification constraints.

## Pass 3 --- Agentic buildability and scope review

**Review question:** Does the document give an autonomous coding agent
enough direction to build the product while preserving freedom to solve
the architecture?

**Weakness found:** A conventional specification can over-prescribe
frameworks, file structures, APIs, and algorithms, while a vague "build
this idea" prompt can produce a beautiful but non-functional mockup. A
long feature list can also encourage breadth over a working system.

**Changes made:** - Defined required product behavior and acceptance
criteria, not a fixed implementation architecture. - Added repository
inspection, independent architecture selection, research, and staged
execution responsibilities. - Made a complete vertical slice the P0
requirement. - Required functional controls, automated tests,
reproducibility, and documented startup. - Added honest fallback
behavior for missing credentials, live data, or blockchain
connectivity. - Explicitly instructed the agent to build the real system
rather than merely reproduce the screenshot.

## Final professional assessment

The strongest strategy is **constrained autonomy**:

-   Be prescriptive about the problem, user journey, scientific
    integrity, trust model, and definition of done.
-   Be deliberately flexible about frameworks, internal architecture,
    algorithms where alternatives are defensible, and implementation
    details.
-   Require the agent to inspect, plan, build, test, and
    demonstrate---not simply generate a scaffold.

This gives an agent enough room to make good engineering decisions
without allowing it to reinterpret Archen into a generic dashboard or a
superficial blockchain demo.
