# ARGUS — AI Supply-Chain Assurance Platform

## Final Project Blueprint & Development Plan

| | |
|---|---|
| **Version** | 1.1 (mainstream-tool alignment pass: industry-standard foundations adopted, license landmines removed, baseline-comparison discipline added) |
| **Prototype class** | Hackathon prototype, near-enterprise engineering quality |
| **Hard constraints** | $0 cost · fully offline/air-gappable · no external servers · no paid services · runs on a standard laptop (4-core CPU, 16 GB RAM, no GPU required) |
| **Regulatory frame** | EU AI Act (Art. 9, 12, 15) · NIST AI RMF · SLSA / in-toto provenance model · ISO/IEC 42001 vocabulary |
| **Challenge traceability** | R1 = 2.2.1 Training-Data Integrity · R2 = 2.2.2 Model Integrity · R3 = 2.2.3 Inference Provenance & Output Integrity · R4 = 2.2.4 Distribution Shift & Anomaly Assessment · R5 = 2.2.5 Analyst-Facing Assurance & Governance · R6 = 2.2.6 Remediation (optional) |

---

## Table of Contents

1. [Executive Summary](#1-executive-summary)
2. [Concept Analysis & Feature Optimization](#2-concept-analysis--feature-optimization)
3. [Product Definition](#3-product-definition)
4. [System Architecture](#4-system-architecture)
5. [Core Feature Deep-Dives](#5-core-feature-deep-dives)
6. [Assurance Claims Card](#6-assurance-claims-card)
7. [Hackathon Judging Optimization](#7-hackathon-judging-optimization)
8. [Edge-Case & Hard-Problem Catalog](#8-edge-case--hard-problem-catalog)
9. [Zero-Cost / Offline / Laptop Compliance](#9-zero-cost--offline--laptop-compliance)
10. [Development Plan](#10-development-plan)
11. [Enterprise Frontend & UX Blueprint](#11-enterprise-frontend--ux-blueprint)
12. [Post-Hackathon Roadmap & Modularity](#12-post-hackathon-roadmap--modularity)
- [Appendix A — Capability Traceability Matrix](#appendix-a--capability-traceability-matrix)
- [Appendix B — Research Grounding](#appendix-b--research-grounding)
- [Appendix C — Glossary](#appendix-c--glossary)
- [Appendix D — Repository Layout](#appendix-d--repository-layout)
- [Appendix E — Statistical & Cryptographic Formula Reference](#appendix-e--statistical--cryptographic-formula-reference)

---

# 1. Executive Summary

**One-liner.**
ARGUS is a zero-cost, air-gappable ML supply-chain assurance platform that inspects training data and models for poisoning, backdoors, and tampering; issues cryptographically verifiable provenance for every dataset, model, and inference; watches production streams for drift-versus-attack with anytime-valid statistical guarantees; and compiles everything into an analyst-ready, tamper-evident assurance report — running entirely on one laptop.

**The shape of the product.** After auditing the original concept (roughly 36 candidate capabilities drawn from ~40 research techniques), ARGUS is compressed into **four user-facing core features plus one internal adversary harness**:

| # | Core feature | Fused responsibilities | Covers |
|---|---|---|---|
| F1 | **Integrity Scan Engine** | Training-data poisoning, label errors, near-duplicate flooding, backdoored/substituted/surgically-patched models, input-image forensics — one tiered scan battery with white-box → black-box graceful fallback | R1, R2, parts of R3 |
| F2 | **Provenance Ledger** | Dataset manifests, model passports, per-inference Merkle receipts, forward-secure audit chain, O(log n) universal verifier | R3, audit half of R5 |
| F3 | **Stream Monitor** | Anytime-valid drift/manipulation detection (conformal martingales + e-processes), mandatory null-calibration gate, shift characterization (KS/MMD) | R4 |
| F4 | **Assurance Console** | Contributor risk tribunal (Shapley-proxy + flooding signatures), coverage-matrix honesty reporting, signed assurance report & evidence dossier export, dashboards | R5, R6 (playbook) |
| F5 | **Red-Team Sandbox** *(internal, not user-facing)* | Deterministic attack generator producing labeled ground truth (7 attack classes + drift/manipulation pair) for the evaluation harness and live demo | enables credible R1–R5 metrics |

**Why it wins (scorecard preview).**

| Judging criterion | Weight | ARGUS edge |
|---|---|---|
| Innovation & Uniqueness | 25% | Only toolkit combining anytime-valid monitoring (Ville-bounded false alarms) + cryptographically verifiable per-inference receipts + forensic sensor binding (PRNU) + Benford parameter-seam forensics — none of the mainstream tools (cleanlab, alibi-detect, model-signing) do any two of these together |
| Social Impact & Relevance | 25% | Serves the defenders who cannot use cloud ML-security SaaS: hospitals, grid operators, defense procurement, election infrastructure, budget-zero NGOs, Global-South ML teams — plus regulatory-grade evidence for EU AI Act / NIST AI RMF |
| Technical Implementation | 25% | Live adversarial demo with published TPR/FPR grids from the sandbox; property-tested cryptography; mathematically stated guarantees with declared limitations |
| Feasibility & Scalability | 15% | Runs on the judge's own laptop from a single command; SQLite→Postgres and plugin-registry→distributed-executor scale path already designed |
| Presentation & Coherence | 10% | One metaphor carried end-to-end ("customs & passports for models"), enterprise UI, rehearsal-hardened 5-minute script, pre-recorded fallback |

**Constraint compliance at a glance.** Every dependency is permissively licensed open source (verified per-repo, not assumed — see the license audit notes in 4.2); all downloads happen at build time only; a CI **network guard test fails the build if any runtime code opens a socket**; the heaviest demo artifact (1M-receipt ledger) is pre-baked and verified in seconds.

**Baseline-first principle (v1.1 addition).** v1.0 over-indexed on niche methods. v1.1 corrects this with one rule applied everywhere: *the popular, established tool is the foundation; the niche method is the differentiator layered on top; and every niche layer must be shown beating (or complementing) its mainstream baseline on the shared sandbox grid.* Concretely: `model-signing` (real library) under our canonicalization layer; cleanlab Datalab (one `find_issues()` pass, includes near-dup + outlier + non-IID + object-detection labels) as the D1/D3 data foundation; C2PA Content Credentials alongside PRNU; mainstream drift detectors (online-KS via `river`, MMD) as comparison rows against our martingale; differential agreement testing as the primary model-equivalence check with PCE as the robustness upgrade. Every one of these was verified against its source repo during this revision — including the discovery that two candidate dependencies were license-encumbered and had to be substituted (see 4.2).

---

# 2. Concept Analysis & Feature Optimization

## 2.1 Strengths of the current concept

- A genuinely deep research base: the curated library spans every challenge requirement (R1–R5) with paper↔repo pairings, so every design decision is defensible.
- Several high-novelty, low-cost techniques (conformal martingales, CDC dataset digests, Benford seams, PCE matching, Bloom-filter flooding) that mainstream competitors lack.
- A clear air-gap constraint that, if embraced as a feature rather than a limitation, becomes a differentiator (no competitor works fully offline).

## 2.2 Diagnosed risks

1. **Feature sprawl.** ~36 candidate capabilities → shallow implementations of everything, deep implementations of nothing. Judges consistently punish breadth-without-depth in the Technical and Innovation columns.
2. **Demo diffusion.** 10+ separately demo-able functions means no single demo beat is memorable.
3. **Compute cliffs.** Several techniques (GAN-inversion DeepInspect, meta-neural trojan classifiers, true per-sample Data Shapley, noiseprint Siamese CNNs, RAB certificates) each individually exceed a laptop hackathon budget.
4. **Honesty gaps.** Techniques like conformal martingales have published failure modes (false-firing on non-exchangeable streams; "conformal blindness"). A prototype that hides these collapses under judge Q&A; one that *engineers around them and declares them* gains credibility.

## 2.3 Fusion strategy — "one engine, one ledger, one monitor, one console, and an adversary in the basement"

Three fusion rules were applied:

- **R-Fuse:** Overlapping capabilities with shared inputs, shared infrastructure, or shared failure modes become one internal subsystem exposed through a single surface (e.g., 3 poison cleansers → 1 latent-outlier detector; 4 image-forensics cousins → 1 input-forensics gate).
- **R-Tier:** Capabilities that differ only in cost become depth tiers of the same feature (express/standard/deep), never separate features.
- **R-Park:** Capabilities that are high-value but laptop-infeasible in the hackathon window are parked on a named extension point (Section 12), not deleted — preserving novelty without paying its cost now.

## 2.4 Disposition table (full capability audit)

| # | Original capability cluster | Disposition | Where it lives | Rationale |
|---|---|---|---|---|
| 1 | Confident Learning label errors | **v1 (via cleanlab Datalab)** | F1 / D1 | Industry-standard, offline, one-call audit covering label errors + outliers + near-dups + non-IID + OD labels; niche layers go on top, not instead |
| 2 | SCAn-style source aggregation | **v1 (simplified)** | F4 / C1 | Contributor-level likelihood aggregation; full EM model deferred |
| 3 | Spectral Signatures + Activation Clustering + SPECTRE | **v1 (fused)** | F1 / D2 | Three overlapping cleansers fused into one robust-whitening outlier detector |
| 4 | pHash/dHash dedup, imgdupes ANN, near-dup flooding | **v1 (fused)** | F1 / D3 + F4 | Datalab near-dup detection as base; Bloom + Count-Min adds the contributor-attribution layer (who/when, which Datalab doesn't answer), O(n) |
| 5 | SRM/SPAM steganalysis + ELA + JPEG-table + CFA | **v1 (fused)** | F1 / D4 | Four forensic cousins become one "input-forensics gate" behind a single severity |
| 6 | Influence functions / memorization / AUM / DATAMAPS | **parked** | F1 extension point `data.diagnostics.training_trace` | Needs training-run internals; sandbox owns reference training, so feasible later |
| 7 | Neural Cleanse | **v1 (NC-lite)** | F1 / D8 | Trigger reversal is the demo centerpiece; laptop-feasible on CIFAR-scale |
| 8 | ABS | **parked** | F1 model-track extension point | NC-lite + STRIP-v2 cover the demo; ABS adds marginal value at real cost |
| 9 | STRIP | **v1 (STRIP-v2)** | F1 / D7 | Entropy screen is black-box-compatible — powers the fallback story |
| 10 | Universal Litmus Patterns | **stretch** | F1 / D11 | Needs a pre-trained pattern bank; canary battery (D6) covers substitution in v1 |
| 11 | SentiNet / Grad-CAM saliency | **parked** | F1 model-track extension point | Overlaps D7 + D8 evidence for spatial triggers |
| 12 | Meta-neural trojan detection (meta-classifiers) | **parked** | F1 model-track extension point | Training a meta-classifier exceeds laptop budget |
| 13 | RAB randomized-smoothing certificates | **parked** | F6 future "Certificates" module | Negative guarantees are gold but research-grade; NC-lite anomaly *margin* gives an empirical substitute statement |
| 14 | MetaFinger / MetaV / GanFinger / IBSF / FedTracker / Fit-print | **parked** | F1 model-track extension point | Canary PCE fingerprint (D6) covers substitution/tamper detection in v1; tamper *localization* covered cheaply by Benford seams (D9) |
| 15 | DeepInspect (inversion + cGAN) | **parked** | F1 model-track extension point | GAN training infeasible on laptop; NC-lite + D6 + D7 already detect |
| 16 | ODSCAN-style detection-model backdoor scanning | **parked (partial)** | F1 adapters for YOLO/COCO | v1 supports OD models via canary battery + entropy screens; trigger reversal stays classification-only (declared) |
| 17 | OpenSSF Model Signing (offline key mode) | **v1 — real library, not re-implementation** | F2 / P2 | `model-signing` (Apache-2.0) in key mode: industry-standard signed bundles, fully offline; our canonicalization layer adds re-export digest stability on top |
| 18 | in-toto / SLSA statement schema | **v1** | F2 attestation predicate | Schema reference for report structure |
| 19 | Cosign | **parked** | F2 extension point | OMS-style signing covers it locally |
| 20 | RFC 6962 Merkle transparency / Trillian | **v1 (mini-CT)** | F2 / P3 | Shrunk to pipeline scale: signed tree heads, inclusion/consistency proofs, O(log n) |
| 21 | Forward-secure sealing (Schneier–Kelsey) | **v1 (simplified ratchet)** | F2 / P4 | Hash-chain + key ratchet gives tamper-evidence and backdating resistance |
| 22 | Iterated-hash sequential-work clock | **stretch** | F2 / P4 | Air-gapped backdating bound; cheap but niche — demo-optional |
| 23 | MMD / KS / learned-kernel drift | **v1** | F3 / S4 | Reference-model embeddings give a "learned kernel" for free |
| 24 | Online MMD / E-detectors | **v1** | F3 / S2 | Martingale/e-process core is the differentiator |
| 25 | Conformal martingales + e-values + **null calibration** | **v1 — flagship** | F3 / S2 + S3 | Anytime-valid evidence + the published-failure-mode fix (null-calibration gate) engineered in |
| 26 | Conformal prediction (split) | **v1 (cross-cutting)** | Calibration kernel used by F1 severities and F3 flags | Every number in the UI ships with a finite-sample statement |
| 27 | Model cards / structured predicates | **v1** | F4 / C2 report schema | Directly answers "analyst-facing" requirement |
| 28 | Hash-chained audit + Merkle anchoring | **v1** | F2 / P4 + Audit Log UI | VeritasChain pattern at local scale |
| 29 | Data Shapley + group testing | **v1 (proxy)** / stretch (true group-Shapley) | F4 / C1 | Contributor-level valuation via leave-one-out + last-layer influence proxy; true retraining-based group Shapley as a deep-tier option |
| 30 | Bloom filters + Count-Min sketches | **v1** | F1 / D3 + F4 / C1 | KB-scale memory, one pass, auditable |
| 31 | PRNU + PCE sensor attribution | **v1 (forensic fallback tier)** | F1 / D10 | Two-tier gate: C2PA Content Credentials validated first (mainstream standard, `c2pa-python`), PRNU as court-grade fallback when credentials absent — together they cover both worlds |
| 32 | Noiseprint (Siamese CNN) | **parked** | F1 input-track extension point | CNN training cost; PRNU + forensics gate covers v1 |
| 33 | ABL remediation / retraining | **v1 (playbook only)** / roadmap (actual) | F4 / C2 R6 section | v1 exports quarantined dataset + remediation playbook; actual ABL retraining deferred |
| 34 | ZK / cryptographic inference proofs | **parked** | F2 extension point | Hash-binding subset (receipts) implemented; soundness proofs are out of budget |
| 35 | Palimpsestic provenance / MeFA / dataset watermarking | **parked** | F2 extension point | Fascinating; not needed for demo value |
| 36 | Blockchain-based provenance | **rejected** | — | Violates $0/offline/laptop constraints by design; replaced by local Merkle log with identical linkage properties |

**Net result:** 36 candidate capabilities → **20 implementation units** in v1 → exposed as **4 user-facing features + 1 internal sandbox**. Nothing is deleted; 16 capabilities have named extension points (Section 12).

## 2.5 The absolute minimum core set

If only half the planned time materializes, the irreducible set that still demonstrates full challenge value is:

- **F1 express battery:** D1 (label errors), D3 (flood radar), D5 (substitution diff), D6 (canary fingerprint), D7 (STRIP-v2), D9 (Benford seams) — plus D8 (trigger archaeology) if any time remains, as it is the single most memorable demo beat.
- **F2:** manifests (P1, P2) + receipts with inclusion proofs and the tamper drill (P3, P5).
- **F3:** one monitored stream, martingale + null-calibration gate (S2, S3), KS characterization (S4).
- **F4:** dashboard, contributor tribunal, report export (C1, C2, C4).
- **F5:** BadNets, label-flip, flood, model-patch, substitution, receipt tamper, drift-vs-manipulation pair (A1–A8 subset).

Everything beyond this is explicitly labeled **stretch** in the development plan and can be dropped without redesign.

---

# 3. Product Definition

## 3.1 Vision

> Every dataset is a shipment. Every model is a traveler. Every inference is a border crossing.
> ARGUS is the customs authority for the AI supply chain: it inspects shipments, issues passports, stamps every crossing, and staffs the tribunal — with no cloud, no fees, and no excuses.

**Formal statement.** ARGUS gives an ML organization that operates offline (or wants to) the same four assurances a regulated supply chain demands:

1. **Inspection** — nothing enters the pipeline unexamined (F1).
2. **Provenance** — every artifact and inference is provably attributable and tamper-evident (F2).
3. **Surveillance** — the running pipeline is watched with mathematically bounded false alarms, and operational drift is distinguished from adversarial manipulation (F3).
4. **Accountability** — a named contributor, a quantified risk, a defensible report, a reproducible evidence trail (F4).

## 3.2 Personas (drive UX, demo, and impact narrative)

| Persona | Context | What ARGUS gives them |
|---|---|---|
| **Priya**, ML platform lead, regional hospital | Air-gapped PACS network; models received from vendors and internal teams | Scan vendor models before deployment; receipts for every inference; audit trail for the regulator |
| **Col. Reyes**, defense procurement / model vetting | Receives contributed models and datasets from multiple contractors | Contributor tribunal; substitution/tamper detection; Benford-seam localization of surgical edits |
| **Amara**, NGO ML lead, budget zero | Disaster-response CV models, donated data, no cloud budget | Full assurance stack on a $400 laptop |
| **Jonas**, open-source model-hub maintainer | Community-contributed checkpoints; real-world backdoor incidents on public hubs | Ingestion gate: express scan before publishing; signed manifests |
| **Dana**, AI assurance auditor | Must file EU AI Act / NIST AI RMF evidence | Signed assurance report with coverage matrix, confidence statements, and declared limitations |

## 3.3 What ARGUS is *not* building (v1)

- No retraining/remediation pipeline (only quarantine export + remediation playbook) — R6 is optional per the challenge.
- No cloud, SaaS, blockchain, ZK proofs, or external APIs — by constraint.
- No real-time multi-tenant monitoring cloud — one laptop, one workspace at a time (architecture scales later).
- No novel research contributions requiring GPU clusters — every technique is laptop-tractable or parked.

## 3.4 Feature-fusion maps (how each core feature absorbs many functions without UX bloat)

**F1 Integrity Scan Engine — one surface, five sub-capabilities:**

```
Integrity Scan (user sees ONE button: "Run Scan")
 ├─ ingest & manifest        (shared with F2: digests computed once, reused)
 ├─ embeddings cache         (shared across D1, D2, canary probes)
 ├─ tiered detector battery  (express → standard → deep; cost-estimated up front)
 ├─ calibration kernel       (conformal severities with finite-sample statements)
 ├─ coverage matrix          (what ran / what couldn't and WHY — the honesty surface)
 └─ evidence packaging       (every finding → hash-linked evidence → ledger)
     absorbs: data poisoning, label errors, flooding, backdoors, substitution,
              surgical patching, input tampering, sensor replay
```

**F2 Provenance Ledger — one trust primitive, four instantiations:**

```
Provenance Ledger (user sees ONE concept: "signed, provable records")
 ├─ P1 CDC dataset manifests      (insertion/deletion-stable digests)
 ├─ P2 canonical model passports (format-conversion-proof digests + Ed25519)
 ├─ P3 inference receipts         (Merkle leaves; O(log n) inclusion proofs)
 ├─ P4 audit chain                (forward-secure ratchet + signed tree heads)
 └─ P5 universal verifier         (same verifier for all record types + tamper drill)
     absorbs: dataset integrity manifests, model signing, inference binding,
              audit trail, anti-replay, anti-backdating
```

**F3 Stream Monitor — one chart, three guarantees:**

```
Stream Monitor (user sees ONE line: "martingale wealth vs. Ville threshold")
 ├─ S2 anytime-valid evidence    (conformal martingale / e-process; Ville cap)
 ├─ S3 null-calibration gate      (monitor must pass on ITS OWN stream before arming)
 ├─ S4 shift characterization    (per-feature KS + embedding MMD + drift taxonomy)
 └─ S5 verdict engine             (drift vs. manipulation, with evidence routing)
     absorbs: drift detection, anomaly detection, drift-vs-attack triage,
              shift explanation, alerting
```

**F4 Assurance Console — one workspace, four deliverables:**

```
Assurance Console (user sees dashboards, tribunal, report)
 ├─ C1 contributor risk tribunal (Shapley-proxy + flood signature + poison fraction)
 ├─ C2 assurance report          (coverage, confidence, limitations, R6 playbook)
 ├─ C3 evidence dossier          (no unexplained numbers; everything reproducible)
 └─ C4 posture dashboard         (risk, coverage, ledger health, monitor status)
     absorbs: model cards, governance reporting, audit review, risk aggregation
```

---

# 4. System Architecture

## 4.1 High-level architecture

```mermaid
flowchart TB
  UI["Presentation Layer (React 18 + TS + Ant Design 5 + ECharts)"]
  API["Local API Layer (FastAPI + WebSocket, localhost only)"]
  ISE["F1 Integrity Scan Engine (tiered detector battery)"]
  PL["F2 Provenance Ledger (CDC, canonical digests, Merkle, ratchet, signer)"]
  SM["F3 Stream Monitor (martingales, null-cal, KS/MMD)"]
  AC["F4 Assurance Console svc (risk agg, report gen)"]
  RTS["F5 Red-Team Sandbox (deterministic attack generator)"]
  REG["Detector / Plugin Registry"]
  CAL["Calibration Kernel (split-conformal)"]
  EVB["Evidence Bus (findings, artifacts, receipts)"]
  STO["Storage: SQLite (WAL) + content-addressable blob store"]
  ADP["Model Adapters (ONNX Runtime, Torch CPU, sealed black-box adapter)"]
  VER["Standalone Verifier CLI (zero-dependency proof checker)"]

  UI --> API
  API --> ISE & PL & SM & AC
  RTS --> ISE
  RTS --> SM
  ISE & PL & SM & AC --> REG & CAL & EVB & STO & ADP
  PL --> VER
```

Layered textually: **UI (browser) → localhost API (REST + WebSocket) → core services (F1–F5) → shared kernel (registry, calibration, evidence bus, storage, adapters) → standalone verifier CLI (importable by third parties with zero ARGUS dependencies).**

**Design invariants:**

1. **API-first:** every feature is fully operable via CLI and REST; the UI is a window on the same API (demo resilience: if UI stumbles, CLI carries the pitch).
2. **One artifact, one digest:** manifests, scan evidence, and ledger leaves share digest objects computed once at ingest.
3. **Everything reproducible:** fixed seeds, pinned versions, golden-file tests; a finding carries the exact code path + parameters + input hashes that produced it.
4. **Air-gap as a tested property, not a claim:** the network-guard test monkeypatches sockets and fails the suite on any outbound connection.

## 4.2 Technology stack (all $0, all permissive, all offline at runtime)

*Every row below was license-verified against the upstream repo/PyPI during the v1.1 research pass — two popular candidates were **rejected on license grounds** and substituted (see footnotes).*

| Layer | Choice | License | Why |
|---|---|---|---|
| Backend | Python 3.11+, FastAPI, uvicorn (localhost) | MIT/BSD | Fast to build, async progress streaming, zero cost |
| ML runtime | ONNX Runtime (CPU) + PyTorch (CPU) | MIT/BSD | ONNX = model-agnostic universal inference path; Torch for sandbox training-side work |
| Data/ML utils | NumPy, SciPy, scikit-learn, Pillow | BSD/MIT | Core numerics |
| Data integrity | **cleanlab Datalab** (one `find_issues()` pass: label errors + outliers + near-duplicates + non-IID + class imbalance) | MIT | Replaces our hand-rolled D1+D3 core with the industry standard; adds `object_detection` module for COCO/YOLO labels we would have proxied |
| Perceptual hashing | `imagehash` | MIT (GPL-ok) | Used *inside* D3 only for the flood-signature layer on top of Datalab's near-dup detection |
| Model signing | **`model-signing` (sigstore/model-transparency), key mode** | Apache-2.0 | **The real industry-standard library** (NVIDIA signs NGC models with it). Key/certificate mode is fully offline. We layer our canonicalization (P2) on top rather than reinventing crypto — the exact opposite of v1.0's homebrew plan |
| Input provenance | **`c2pa-python`** (read + verify Content Credentials) | Apache-2.0/MIT | Industry-standard deployed image provenance (Adobe CAI ecosystem). D10 becomes two-tier: C2PA validation when credentials present, PRNU as the forensic fallback when absent — the answer to "why not just check the Content Credential?" |
| CDC chunking | **`fastcdc`** (FastCDC, pure Python + optional Cython) | MIT | Replaces our hand-rolled Rabin–Karp; battle-tested insertion/deletion-stable chunking with a published USENIX ATC pedigree |
| Drift baseline | **`river`** (online KS / drift detectors, streaming stats) | BSD-3 | The mainstream online-ML baseline our martingale must beat or match on the sandbox grid; also supplies streaming infrastructure primitives |
| Statistics (differentiators) | own implementations: conformal martingales, e-processes, split-conformal calibration, null-cal gate, PCE (~300 LOC total) | — | Kept in-house deliberately — this IS the novelty; property-tested |
| ~~alibi-detect~~ | **rejected** | ~~BSD~~ → **Business Source License 1.1** | ⚠️ License landmine found during verification: alibi-detect moved to BSL (non-production use only unless licensed; 4-year change date per version). Not vendable in our stack. Its MMD/KS/online-MMD ideas remain *cited baselines*, reimplemented offline against `river` + SciPy where needed |
| ~~BackdoorBench / backdoor-toolbox~~ | **rejected as dependencies** | CC BY-NC 4.0 / no LICENSE file | ⚠️ Second landmine: BackdoorBench is CC BY-NC (non-commercial only); backdoor-toolbox ships no license at all. Both remain **evaluation-only references** — attack generators stay in-house (F5), their published method lists inform our coverage statement |
| Crypto | `cryptography` (Ed25519, SHA-256, HMAC) + own Merkle/ratchet composition | BSD/Apache | No hand-rolled primitives, only composition |
| Storage | SQLite (WAL mode) + content-addressable blob dir | Public domain | Zero-ops, single-file workspace portability |
| Frontend | React 18, TypeScript, Vite, Ant Design 5, Apache ECharts, TanStack Query/Router, Zustand, Lucide icons, bundled Inter + JetBrains Mono | MIT/Apache/OFL/ISC | Enterprise look without design budget |
| Packaging | Single launcher script (`argus serve`); optional Tauri wrapper on roadmap | — | Judges run one command |
| Testing | pytest, hypothesis (property-based), Playwright (UI smoke) | MIT/Apache | Crypto and chunking correctness by construction |

## 4.3 Detector plugin interface (the modularity contract)

```python
class Detector(Plugin):
    id: str                       # e.g. "f1.d9.benford_seams"
    label: str                    # "Benford Seam Analysis"
    box: Literal["white", "black", "data"]
    tier: Literal["express", "standard", "deep"]
    covers: list[RequirementID]   # ["R2"]
    requires: ArtifactCapabilities
    est_cost: Callable[[BundleStats], CostEstimate]

    def run(self, ctx: ScanContext) -> Iterable[Finding]: ...
    def coverage_note(self, ctx) -> CoverageNote: ...   # what this run can/cannot claim
```

Adding a parked capability later (noiseprint, IBSF, ULP bank, ODSCAN port, RAB certificates) = **implement `Detector`, register, zero core changes**. The same registry pattern applies to ledger leaf types (versioned), monitor nonconformity scorers, and sandbox attack generators.

## 4.4 Core data model (SQLite entities)

| Entity | Key fields |
|---|---|
| `Workspace` | id, name, created_at, contributors[], datasets[], models[], streams[] |
| `DatasetArtifact` | id, path, kind, cdc_merkle_root, n_chunks, n_files, per-contributor chunk maps |
| `ModelArtifact` | id, path, format (pt/onnx), canonical_digest, ed25519_signature, declared_reference_id |
| `ScanRun` | id, workspace, depth, detector_config (JSON), status, timings, seed |
| `Finding` | id, run_id, detector_id, severity_raw, severity_band (S1–S5), alpha (conformal), affected_refs[], evidence_ids[], coverage_note |
| `Evidence` | id, kind (image, heatmap, logits, table, receipt), content_hash, blob_path, reproduce_params (JSON) |
| `LedgerEntry` | seq, type (manifest/receipt/anchor/event), leaf_hash, prev_hash, payload_ref, epoch, signature |
| `Receipt` | input_digest, model_digest, config_digest, output_digest, monotonic_counter, ts, session_id |
| `Contributor` | id, shapley_delta, flood_score, poison_fraction, poison_fraction_ci, risk_band, history[] |
| `MonitorSession` | stream_ref, alpha, null_cal_pass, null_fp_rate, wealth_series_ref, verdicts[] |

## 4.5 API surface (abbreviated)

| Endpoint | Purpose |
|---|---|
| `POST /workspaces` · `GET /workspaces/{id}` | Workspace lifecycle |
| `POST /scans` · `GET /scans/{id}` · `GET /findings?scan_id=&severity=` | Run/inspect scans |
| `GET /coverage?scan_id=` | Coverage matrix data |
| `POST /ledger/manifests` · `POST /ledger/receipts/batch` · `GET /ledger/sth` | Ledger writes |
| `POST /ledger/verify` · `POST /ledger/tamper-drill` | Proof check + one-bit-flip drill |
| `POST /monitor/sessions` · `WS /monitor/{id}/stream` | Monitoring |
| `GET /contributors` · `GET /contributors/{id}` | Tribunal data |
| `POST /reports` · `GET /reports/{id}` (PDF/JSON/HTML) | Assurance report |
| `GET /audit` · `GET /evidence/{id}` · `GET /keys` | Audit, evidence, key mgmt |

## 4.6 Air-gap enforcement architecture

- **Build time:** dependencies are vendored (`pip download` → `wheels/`, npm ci → committed lockfile). After build, no network is ever needed.
- **Runtime:** the launcher sets `ARGUS_OFFLINE=1`; a socket-guard middleware asserts no outbound connections (localhost bound only).
- **CI:** the network-guard test runs the full suite with sockets monkeypatched to raise — the air-gap claim is *tested*, which is itself a demo beat.
- **Assets:** fonts, icons, docs bundled; no CDN, no telemetry, no update checks.

---

# 5. Core Feature Deep-Dives

## 5.1 F1 — Integrity Scan Engine

**Purpose.** One command ("Run Scan") examines an artifact bundle (datasets + models + optional streams + contributor metadata) and returns: a findings ledger, a coverage matrix, and packaged evidence.

**Input.** An ARGUS workspace bundle: images + labels + contributor map, model file(s), optional declared reference model/data, optional inference log.

**Pipeline.**

```
Stage A  Ingest & Manifest       → digests (CDC / canonical), schema & metadata validation, EXIF/QF extraction
Stage B  Capability Probe        → white-box if weights loadable; else sealed black-box adapter (predict-only)
Stage C  Tiered Battery          → express (seconds–minutes) → standard → deep (per-detector progress + ETA)
Stage D  Calibration & Fusion    → split-conformal severity bands; multi-detector correlation into clusters
Stage E  Evidence Packaging      → findings → evidence blobs → ledger entries (hash-linked)
```

**Detector battery (v1.1 — mainstream foundation, niche differentiation).**

| ID | Detector | Box | Tier | Covers | Method summary | Est. cost (10k imgs, CPU) |
|---|---|---|---|---|---|---|
| D1 | Data-Quality Audit | data | express | R1 | **cleanlab Datalab** `find_issues()` — label errors, outliers, near-duplicates, non-IID ordering, class imbalance in one pass (mainstream foundation); classification labels get full Confident Learning guarantees, **COCO/YOLO labels via cleanlab's `object_detection` module** | ~40 s |
| D2 | Poison-Outlier Scan | white (ref-model embeddings) | standard | R1 | Robust covariance + whitening + quantum-entropy-style outlier score (SPECTRE-lite), per-class — run on the same embeddings Datalab cached (niche depth on top of D1) | ~90 s |
| D3 | Near-Dup Flood Radar | data | express | R1 | Datalab near-dup clusters as the base layer + Bloom filter / Count-Min per-contributor insert-rate z-score (niche attribution layer: *which contributor* is flooding, which Datalab doesn't answer) | ~20 s |
| D4 | Input-Forensics Gate | data | express | R1/R3 | SRM filter banks + SPAM features (trigger artifacts); ELA; JPEG quantization-table inconsistency; CFA periodicity — one composite gate | ~60 s |
| D5 | Substitution Diff | any | express | R2 | Canonical digest vs. declared reference (via `model-signing` digest machinery); **on mismatch → differential agreement testing first** (run both models on ~500 probes → disagreement rate + binomial CI — the obvious practitioner check), then PCE equivalence for quantize/prune cases | <1 s (+~10 s agreement) |
| D6 | Canary Behavioral Fingerprint | black | express | R2 | Fixed probe battery → logit maps → PCE correlation vs. reference battery (robust to quantize/prune; niche upgrade over raw cosine/agreement when models are re-quantized) | ~10 s |
| D7 | Perturbation-Entropy Screen (STRIP-v2 + SCALE-UP) | black | express | R2/R3 | STRIP blended-input entropy **fused with SCALE-UP scaled-prediction-consistency** (ICLR 2023, the newer, more robust black-box detector from our corpus) — one screen, two complementary signals | ~30 s |
| D8 | Trigger Archaeology (NC-lite) | white | deep | R2 | Per-class minimal-patch optimization; anomalous trigger norms; **renders the reverse-engineered trigger as evidence** | ~15 min |
| D9 | Benford Seam Analysis | white | express | R2 | First-digit distribution per parameter group vs. Benford PMD; χ²/KL deviation; layer-group heatmap **localizing surgical edits** | <5 s |
| D10 | Input Provenance Gate | data | standard | R1/R3 | **Two-tier: (a) `c2pa-python` Content Credential validation when present (mainstream standard); (b) PRNU + PCE sensor correlation when absent (niche forensic fallback).** Catches replayed/substituted inputs from wrong device | (a) ~50 ms/img; (b) ~1.5 s/img (subset) |
| D11 | ULP Pattern Screen *(stretch)* | black | standard | R2 | Pre-trained universal-litmus bank, few forward passes | ~5 s |

**Baseline-comparison grid (mandatory v1.1 addition).** The sandbox evaluation harness (F5) now reports, for every niche detector, the mainstream baseline it must beat or complement:

| Niche layer | Mainstream baseline row in the grid | Success criterion |
|---|---|---|
| Martingale/e-process monitor (F3) | river online-KS / batch MMD (permutation) | Martingale detects manipulation at equal-or-lower false-fire rate, AND provides the anytime-valid guarantee baselines lack — both columns published |
| D3 Bloom flood attribution | Datalab near-dup alone (tells you *what*, not *who/when*) | Attribution precision per contributor ≥ 90% on A3 |
| D6 PCE fingerprint | Raw cosine similarity + agreement rate | PCE maintains verification under quantization/pruning where cosine collapses (A6 variant) |
| D9 Benford seams | Layer-wise weight-norm statistics | Benford localizes the edited layer group; norm stats only flag "different" |
| D10 PRNU | C2PA present-case (trivially strong) and no-signal case (both fail) | PRNU wins exactly when C2PA absent — the coverage story |

**Severity model.** Every raw score is calibrated by split-conformal against clean reference history (owned by the workspace, or sandbox-generated):

| Band | α threshold | Meaning shown to analyst |
|---|---|---|
| S5 | p < 0.001 | "A clean artifact produces a score this extreme ≤ 0.1% of the time (finite-sample, under exchangeability)" |
| S4 | p < 0.01 | ≤ 1% |
| S3 | p < 0.05 | ≤ 5% |
| S2 | p < 0.10 | ≤ 10% |
| S1 | p ≥ 0.10 | informational |

Cold start (no clean history): scores shown **uncalibrated with an explicit warning badge** — the system refuses to fake confidence it doesn't have (honesty invariant H1).

**Coverage matrix (the honesty surface).** Every run ends with a grid: detector × requirement, each cell `ran` / `skipped(reason)`. Example reasons: "model is query-only → white-box detectors unavailable (fallback battery ran)", "stream absent", "insufficient calibration data". This turns graceful degradation from a hidden weakness into a visible, judgeable property.

**Acceptance criteria.**

- Express scan on 10k-image bundle < 90 s on 4-core CPU.
- Sandbox grid (Section 5.5): BadNets 5% poisoning detected with TPR ≥ 90% at FPR ≤ 2% (D2+D8 combined); label-flip 8% TPR ≥ 85% (D1); flood 3% near-dup TPR ≥ 95% (D3); model-patch localized to correct layer group ≥ 80% (D9); substitution detected at 100% with zero false substitution flags on benign re-export (D5+D6).
- Every finding links ≥ 1 evidence artifact; every skipped detector has a reason.

**Edge notes.** Small datasets/classes → per-class calibration with minimum-n thresholds; below threshold → verdict "insufficient evidence", never silent negative (see E4). YOLO/COCO models: D5–D7 run on detection outputs (entropy proxies); D8 classification-only (declared in coverage matrix); **D1 label audit uses cleanlab's `object_detection` module so detection labels get first-class handling, not a heuristic proxy**.

## 5.2 F2 — Provenance Ledger

**Purpose.** Make every artifact and every inference *provable*: attributable, tamper-evident, replay-proof, and backdating-resistant — all offline.

**Primitives.**

| ID | Primitive | Design |
|---|---|---|
| P1 | CDC dataset manifests | **`fastcdc` (MIT)** content-defined chunking (min/avg/max chunk bounds; small files = single chunk). Chunk digests → Merkle root. **Insertion/deletion-stable:** provable subset/superset relations between contributed dataset and declared reference (one added file does not invalidate the manifest) |
| P2 | Model passports | **Built on `model-signing` (sigstore/model-transparency, Apache-2.0, key mode — the library NVIDIA uses for NGC models).** Our added layer: canonical serialization (sorted tensor names, dtype-normalized, exact float bit-format, ONNX topological sort) so the *same* model always yields the same digest across re-exports; `model-signing` then produces its standard in-toto/DSSE signed bundle offline. We sign industry-standard artifacts instead of inventing our own format — our contribution is digest *stability*, not new crypto |
| P3 | Inference receipts | Leaf = SHA-256(input_digest ‖ model_digest ‖ config_digest ‖ output_digest ‖ monotonic_counter ‖ prev_leaf_hash). Leaves batched into RFC-6962-style Merkle trees per session; signed tree head (STH); **inclusion proof O(log n)**; replay defeated by monotonic counters |
| P4 | Audit chain | Forward-secure hash-chain (h_t = H(h_{t−1} ‖ entry)) + key ratchet (seal key evolves; old keys destroyed) + periodic STH anchoring. Optional stretch: iterated-hash sequential-work timestamps bound how far back an attacker could backdate (H^n(seed) takes n sequential steps — an air-gapped clock) |
| P5 | Universal verifier | Standalone CLI + UI panel verifying manifests, passports, receipts, and chain integrity; batch verification; the **Tamper Drill** flips one bit in a 1M-record log and pinpoints the corrupted record in O(log n) while proving every other record intact |

**Key management (laptop-grade, offline).** Ed25519 keypair generated locally, passphrase-encrypted PEM; public key exported as the verification root for third parties (e.g., a regulator's copy). Workspace key hierarchy: root signing key + per-session log-sealing keys under the ratchet. No network KMS, ever.

**Acceptance criteria.**

- Canonical digest idempotence: property test — shuffled state_dict keys, ONNX re-export, dtype round-trip all yield identical digests.
- CDC stability: property test — random insertion/deletion of files alters only affected proof paths; subset/superset proofs verify.
- 1M synthetic receipts: tree build < 60 s; single inclusion proof verify < 5 ms; full-chain audit < 30 s; tamper drill pinpoints the flipped record and proves the rest intact.
- Merkle inclusion & consistency proofs property-tested against a reference implementation.

## 5.3 F3 — Stream Monitor

**Purpose.** Answer the challenge's hardest analytical question — *"is this distribution shift operational drift or targeted manipulation?"* — with mathematically bounded false alarms.

**Pipeline.**

```
S1 Nonconformity scorers (pluggable): prediction loss · embedding distance (ref-model) · predictive entropy
S2 Anytime-valid evidence: online conformal test martingale over p-values (Vovk betting f(p)=η·p^(η−1));
   e-process wealth with Ville's inequality cap: P(∃n: M_n ≥ 1/α) ≤ α
S3 Null-Calibration Gate (MANDATORY pre-arming): replay the monitor on permutations/bootstrap resamples of
   the stream's own clean history; measure ITS false-fire rate on THIS stream; arm only if empirical FP ≤ α
S4 Shift characterization: per-feature KS tests (scipy + river online variants) + embedding MMD (permutation p,
   in-house RBF implementation — alibi-detect is BSL-licensed and excluded) + drift taxonomy mapping
   (covariate / label / concept, per Huyen's classification)
S5 Verdict engine: evidence-weighted decision → "operational drift (localized, gradual, seasonal profile)"
   vs. "suspected manipulation (abrupt, forensic artifacts present, receipts/PRNU anomalies)" — with routing:
   manipulation verdicts auto-open a deep F1 scan on the implicated window
```

**Mainstream baseline channel (v1.1).** Every monitor session runs *in parallel*: (a) our martingale/e-process channel (the differentiator) and (b) a mainstream drift channel — `river`'s online detectors and batch KS/MMD — displayed as the comparison row in the session header. The report publishes both columns: if the martingale beats the baseline, that's measured innovation; if they tie, the martingale still carries the only anytime-valid guarantee; if the baseline wins somewhere, that's published too and the verdict engine weighs both. This converts "why not just use alibi-detect/river?" from a judge attack into a feature of the product.

**Why S3 exists (the differentiator).** Recent results (Han & Qu 2026) show anytime-valid monitors false-fire 135/135 times on clean *real* (non-exchangeable) streams; conformal blindness (Szabadváry 2026) shows shifts invisible to a given conformity measure. ARGUS engineers around both: the null-calibration gate measures the monitor's own false-fire rate *on the actual deployment stream* before arming, and the monitor runs an **ensemble of nonconformity scorers** so no single blind spot is silent. Both residual risks are *declared in the report* rather than hidden (honesty invariant H2) — this is precisely the kind of self-aware rigor that separates winners.

**Acceptance criteria.**

- On exchangeable synthetic streams: false-fire ≤ 1/60 runs at α = 0.05 (matching published behavior).
- Null-cal gate: on the sandbox "seasonal drift" stream, empirical FP measured and displayed; monitor refuses to arm if it fails (with explanation).
- On "manipulation disguised as drift" sandbox pair: martingale explodes orders of magnitude past the Ville threshold while KS profile shows smooth feature shifts → verdict "manipulation", evidence dossier auto-assembled.
- Per-inference monitor overhead < 5 ms.

## 5.4 F4 — Assurance Console

**Purpose.** Turn F1–F3 outputs into governance: quantified contributor risk, an honest report, and a defensible evidence trail.

**C1 — Contributor Risk Tribunal.** Per contributor:

```
risk_band = f(
  shapley_delta,        # group-Shapley proxy: leave-one-out + last-layer influence on clean-validation
                        # utility (true retraining group-Shapley available as deep-tier option)
  flood_score,          # Bloom/Count-Min insert-rate anomaly from D3
  poison_fraction,      # confirmed/flagged fraction with Wilson 95% CI
  provenance_status     # signed manifest present? receipts consistent? PRNU alibi pass rate?
)
→ tribunal view: ACCEPT / QUARANTINE / ESCALATE with evidence links per contributor
```

Demo beat: poison one contributor's batch in the sandbox → that contributor's card collapses to ESCALATE while innocent contributors' cards are unchanged (the "Contributor Court" moment).

**C2 — Assurance Report.** Signed (Ed25519), exportable PDF/JSON/HTML; structure aligned to SLSA/in-toto vocabulary:

1. Scope & artifacts (with digests)
2. Coverage matrix (attack classes covered; techniques with guarantees; techniques empirical; **explicitly not covered + why**)
3. Findings with conformal confidence statements
4. Contributor risk table
5. Monitor session summaries (anytime-valid evidence, null-cal status)
6. Declared limitations (conformal blindness, PRNU caveats, adaptive-attack disclaimer)
7. R6 Remediation playbook (quarantined dataset export + recommended actions incl. ABL-style retraining recipe for later execution)

**C3 — Evidence dossier.** Policy: **no unexplained numbers.** Every metric in the UI/report popovers to its formula, assumption, calibration set size, and the hash of the code+params that produced it.

**C4 — Posture dashboard.** See UX blueprint (Section 11).

## 5.5 F5 — Red-Team Sandbox (internal)

**Purpose.** Reproducible ground truth for (a) honest published metrics, (b) the live demo, (c) regression tests. All generators are seeded and deterministic.

| ID | Attack/scenario | Produces |
|---|---|---|
| A1 | BadNets patch trigger (5% poison, configurable) | Poisoned dataset + ground-truth poison labels |
| A2 | Systematic label flipping | Corrupted labels + truth map |
| A3 | Near-duplicate flooding (one contributor) | Flooded batch + per-file truth |
| A4 | Clean-label-lite (feature-aligned weak trigger) | Stealth poisons |
| A5 | Surgical model patch (fine-tune head / transplant block on reference model) | Tampered model + edited-layer-group truth (Benford-seam target) |
| A6 | Model substitution (independently fine-tuned "vendor" model) | Substitute model |
| A7 | Receipt tamper + replay log | Corrupted ledger for the Tamper Drill |
| A8 | Drift/manipulation pair (seasonal covariate shift vs. manipulation mimicking it) | Two matched inference streams |

**Evaluation harness.** Attack grid (attack × rate × detector) → auto-generated TPR/FPR/precision table → embedded in the report and shown on a slide. **v1.1: the grid now includes the mainstream-baseline column for every niche detector (Section 5.1 grid)**, plus comparison runs against the published BackdoorBench leaderboard numbers (evaluation-only reference — their CC BY-NC license forbids vendoring, but citing their published results as an external yardstick is exactly how a serious tool positions itself). Publishing our own honest error bars *with baseline rows* is a deliberate technical-credibility play.

---

# 6. Assurance Claims Card

The card below is printed as a slide AND embedded in every report. Judges may attack any row; every cell is defensible.

| Claim | Class | Precise statement |
|---|---|---|
| Monitoring false-alarm bound | **Theorem-backed** | Under exchangeability of the monitored score stream, P(any-time alarm) ≤ α by Ville's inequality; finite-sample, distribution-free |
| Detector severities | **Finite-sample, conditional** | "p < 0.01" = clean-history exchangeability assumption + calibration set of size n; assumption displayed with every number |
| Null-calibrated stream FP | **Empirical, measured** | The gate reports the monitor's own false-fire rate on this stream (m permutation replays), before arming |
| Ledger integrity | **Cryptographic** | Any alteration to any sealed record breaks its inclusion proof (SHA-256 + Ed25519); replay defeated by monotonic counters |
| Dataset subset relations | **Cryptographic** | CDC manifest proves contributed ⊆ declared reference (or superset) under chunk-level proofs |
| Model equivalence | **Cryptographic + behavioral** | Byte-identical under canonicalization (strong); otherwise behavioral equivalence via canary PCE (declared weaker) |
| Backdoor absence | **Empirical only** | NC-lite anomaly margin reported as evidence, **not** a certificate; RAB-style certified negatives are on the roadmap and stated as such |
| Benford seam = tampering | **Forensic signal** | Deviations localize *candidates* for surgical edits; corroborated via D5/D6 before any verdict |
| PRNU alibi | **Court-grade, conditional** | Valid when capture pipeline preserves residuals; gate checks format/EXIF first and reports N/A otherwise (cited pitfalls: Maier et al. RAID 2020; Iuliani et al. 2021). C2PA tier: cryptographic validation when Content Credentials present — the standard, strongest-signal path |
| Adaptive adversaries | **Not covered (declared)** | An attacker with full knowledge of our battery is out of scope for v1; layered detectors raise cost but no adaptive-attack claim is made |
| Conformal blindness | **Not covered (declared)** | A shift invisible to all three of our nonconformity scorers would go unflagged by the martingale (Szabadváry 2026); mitigated, not eliminated, by the ensemble |

---

# 7. Hackathon Judging Optimization

## 7.1 Innovation & Uniqueness (25%) — "the four unowned intersections"

| Intersection | Who owns it today | ARGUS move |
|---|---|---|
| Anytime-valid statistics × ML security monitoring | Academic papers only (Vovk 2021; Han & Qu 2026); no deployed tool | Ship a monitor whose false-alarm rate is *theorem-bounded*, plus the null-calibration gate that fixes the papers' own discovered failure mode |
| CT-log architecture × single-laptop inference logs | Certificate Transparency (planet-scale) | Shrink RFC 6962 to pipeline scale: per-inference receipts with O(log n) inclusion proofs and a live tamper drill |
| Sensor forensics × ML input provenance | Courtrooms (PRNU is Daubert-accepted) | Bind inference inputs to declared capture devices — an "alibi" concept absent from every ML-security tool |
| Forensic accounting × model weights | Fraud auditors (Benford's law) | Detect *which layer group* of a vendor model was surgically edited, in < 5 s, format-independently |

Secondary novelty (cheap, visible): CDC-stable dataset digests (rsync-industry trick, never applied to ML datasets), PCE-matched behavioral fingerprints, Bloom-filter flooding radar.

**The baseline-first discipline (v1.1).** Innovation claims are only credible when the mainstream alternative sits next to them as a measured row. Every intersection above ships with its baseline comparison in the sandbox grid: martingale vs. river/KS-MMD drift detectors; PCE vs. cosine/agreement; Benford vs. weight-norm stats; PRNU vs. C2PA-only. "We beat/komplement the standard, here are the numbers, and here is where we don't" is a stronger Innovation story than any unbenchmarked novelty — and it pre-answers the "did you reinvent X?" question the v1.0 plan would have lost points on.

**Demo-able uniqueness test:** every one of the four intersections is shown live in the 5-minute demo, each as a 30–60 s beat with an adversarial trigger (Section 7.6).

## 7.2 Social Impact & Relevance (25%) — "assurance for the offline world"

| Stakeholder | Pain | ARGUS answer |
|---|---|---|
| Air-gapped hospitals / critical infrastructure | Must accept vendor models with zero cloud security tooling | Full stack, laptop, offline |
| Regulators & auditors (EU AI Act Art. 9/12/15) | Need machine-verifiable evidence, not marketing PDFs | Signed reports + O(log n) verifier |
| Open-source model hubs | Real backdoors found in public checkpoints | Ingestion gate: express scan before publishing |
| NGOs / Global-South teams | Zero budget for DataRobot-scale governance SaaS | $0, runs on donated hardware |
| Federated-learning coalitions | Malicious-contributor attribution is unsolved in practice | Contributor tribunal with quantified risk bands |

Narrative frame for judges: *"The AI industry is shipping brains it cannot customs-inspect. The people who most need inspection — hospitals, grid operators, auditors — are exactly the people cloud security tools cannot reach. ARGUS is the first assurance stack designed for the offline 90%."*

## 7.3 Technical Implementation (25%)

Credibility comes from verifiable artifacts, not adjectives:

1. **Published attack/detection grid** (auto-generated from sandbox): TPR/FPR per attack class × detector. Own your error bars.
2. **Property-based tests** for cryptography and chunking (hypothesis): canonical-digest idempotence, CDC stability, Merkle proof validity — shown in the repo README badge.
3. **Network-guard CI test** proving air-gap: the constraint is a test, not a slogan.
4. **Reproducibility:** every finding carries seed + params + input hashes; `argus reproduce <finding-id>` replays it.
5. **Deterministic sandbox:** any judge can regenerate every demo artifact from one command.

## 7.4 Feasibility & Scalability (15%)

- **Runs on the judges' laptops:** single command, no accounts, no keys to configure (demo keypair generated on first run).
- **Designed scale-out (stated, not built):** SQLite → Postgres (DAO layer isolated); plugin registry → distributed executor (registry interface is already async-ready); per-workspace key hierarchy → org KMS adapter via the same `Signer` interface.
- **Honest limits slide:** 10k-image scans in seconds-to-minutes; deep tiers are per-batch, not fleet-scale — with the roadmap for each.

## 7.5 Presentation & Coherence (10%)

- **One metaphor everywhere:** customs & passports — Scan = inspection; Ledger = passport stamps; Monitor = border surveillance; Console = tribunal. UI copy, demo script, and slide titles all use the metaphor.
- **5-minute demo script** (rehearsed; timings enforced):
  1. 0:00–0:30 Hook: "A hospital accepts a vendor model. Nobody can inspect it. Watch this." (persona slide)
  2. 0:30–1:15 Scan: express battery on poisoned bundle → findings + coverage matrix; flip one contributor's batch guilty live.
  3. 1:15–2:00 Archaeology: reverse-engineered trigger rendered; Benford heatmap localizes the surgical edit.
  4. 2:00–2:45 Tamper drill: flip one bit in a 1M-receipt log → O(log n) pinpoint; verify the rest intact.
  5. 2:45–3:30 Drift-vs-attack: two matched streams; martingale explodes on manipulation only; null-cal gate shown.
  6. 3:30–4:15 Tribunal + report: guilty contributor collapses, innocents untouched; export signed report.
  7. 4:15–5:00 Close: claims card (guarantees vs. declared limits), impact one-liner, Q&A baton.
- **Resilience:** pre-recorded 5-minute fallback video; CLI path for every beat; golden workspace committed to the repo.

## 7.6 Anticipated judge Q&A (prepared answers)

| Question | Answer posture |
|---|---|
| "What if the attacker knows your detectors?" | Adaptive adversaries are explicitly out of scope (claims card); layered detection raises cost; RAB certificates + meta-detectors are the roadmap answer |
| "Isn't Benford's law on weights shaky?" | It's a *forensic signal* used for localization candidates, always corroborated by D5/D6 behavioral checks before verdicts |
| "PRNU fails on social-media-compressed images" | Correct — the gate checks EXIF/format first and reports N/A with the citation (Maier et al.); honesty is the feature |
| "How is this different from cleanlab + model-signing + river glued together?" | Those are exactly the foundations we build on — deliberately, with their real libraries. The unowned intersections (anytime-valid monitor + null-cal gate, per-inference Merkle receipts, C2PA+PRNU two-tier alibi, Benford seam localization, contributor tribunal) exist in none of them; and our sandbox grid shows each niche layer against its mainstream baseline row |
| "Why not alibi-detect for drift?" | Verified its license during research: it's Business Source License — not open enough to vendor and it moved away from open source. We cite its methods as baselines and use `river` (BSD) + in-house MMD instead; our license audit is published in THIRD_PARTY.md |
| "Why not BackdoorBench?" | Same answer: CC BY-NC — evaluation-only for us, never a dependency. Our attacks are in-house (F5) and cross-checked against their published leaderboard |
| "Why should anyone trust a local Merkle log vs. a blockchain?" | The threat model is tamper-evidence and post-hoc verifiability, not decentralized consensus; CT logs secure the web's PKI with the same architecture |
| "Conformal martingales false-fired in a 2026 paper" | Yes — which is why S3 (null-calibration gate) exists; we cite the failure paper in the UI panel that implements the fix |

---

# 8. Edge-Case & Hard-Problem Catalog

Every row has an owner (M# milestone) and a test. This catalog *is* the engineering plan for "every minute problem."

| ID | Edge case / hard problem | Handling | Where tested |
|---|---|---|---|
| E1 | Model provided as query-only black box (no weights) | Capability probe → sealed black-box adapter; white-box detectors auto-skip with reason in coverage matrix; D5–D7 battery still runs | Sandbox A6 via sealed adapter |
| E2 | ONNX ↔ PyTorch re-export changes digest benignly | Canonical serialization (sorted tensors, topological sort, dtype normalization) → digest stable; property test with shuffled keys + re-exports | Property suite M4 |
| E3 | Non-image tabular or text bundles | Stage A kind-probe; D1/D2/D3 run (embedding-agnostic); D4/D10 auto-skip with reason; no crash, honest coverage | Unit tests M3 |
| E4 | Tiny dataset / class with n < calibration minimum | Per-class minimum-n thresholds; below threshold → "insufficient evidence" verdict, never silent negative; UI badge explains | Unit tests M5 |
| E5 | Innocent contributor has legitimately similar images (flood false positive) | D3 uses per-contributor *history* z-score, not absolute counts; tribunal requires ≥ 2 independent signals before ESCALATE (dual-signal rule) | Sandbox A3 with benign-similarity control |
| E6 | Detector disagreement (D2 flags, D1 doesn't) | Fusion stage clusters by affected-ref overlap; verdict "conflicting evidence" surfaces both with severities; no forced consensus | Fusion unit tests M5 |
| E7 | Poison rate below detection floor (e.g., 0.5%) | Detection-floor experiment in sandbox grid quantifies the floor per attack class; floor printed in report coverage notes | Sandbox grid M6 |
| E8 | Trigger reversal fails / no anomaly (NC-lite negative) | Absence of anomaly is *evidence*, not exoneration: report states empirical-only backdoor coverage; RAB roadmap noted | Claims card |
| E9 | Attacker backdates log entries | Forward-secure ratchet + monotonic counters + STH anchors; (stretch) sequential-work timestamps bound backdating depth | Property tests M4 |
| E10 | Key compromise mid-deployment | Ratchet means post-compromise forging of *past* epochs is computationally infeasible; re-anchoring procedure documented | M4 docs + test |
| E11 | 1M-receipt scale demo on laptop | Pre-baked artifact; incremental tree append; batch verification; memory-bounded Merkle cache | Perf test M4 |
| E12 | Stream is non-exchangeable (autocorrelated) | Null-calibration gate (S3) measures the monitor's own FP on *this* stream; refuses to arm past α; ensemble scorers reduce blind spots | Sandbox A8 M6 |
| E13 | Shift invisible to all scorers (conformal blindness) | Declared limitation; ensemble mitigates; S4 KS/MMD characterization runs independently as a second channel | Claims card + M6 |
| E14 | JPEG-destroyed PRNU (social-media images) | D10 gate checks format/EXIF/quality-factor first; N/A verdict with citation instead of false confidence | D10 unit tests |
| E15 | Same image content, different sensor (replay attack) | PRNU correlation distinguishes devices even when content matches — the "Sensor Alibi" demo beat | Sandbox replay scenario |
| E16 | Attacker deletes files post-hoc | CDC deletion-stability: manifest subset/superset proofs still verify w.r.t. reference | Property tests M4 |
| E17 | Duplicate hash collision in Bloom filter | False-positive rate bounded (sized at 1e-6) and *stated* in the finding; Count-Min counts give the corroboration | D3 unit tests |
| E18 | YOLO/COCO detection models (no logits vector) | D5–D7 adapted via entropy/consistency proxies over detection outputs; D8 classification-only (declared) | OD adapter tests M3 |
| E19 | Scan takes too long on 50k images | Tiered battery with per-detector cost estimates shown BEFORE run; user picks tier; progress + ETA over WebSocket | Perf tests M7 |
| E20 | Zero-day / novel attack outside sandbox classes | Coverage matrix states covered attack taxonomy explicitly; unknown-unknowns are declared out of coverage — honesty over theater | Claims card |
| E21 | Two contributors conspire (multi-attacker) | Tribunal aggregates per-contributor but poison-fraction CI accounts for cross-contributor overlap; BaDLoss-style simultaneous attacks noted on roadmap | M6 grid includes dual-poison variant |
| E22 | RNG / nondeterminism breaks reproducibility | Global seed registry; every stored artifact carries seed + params; `argus reproduce` CLI | Golden-file tests M3+ |
| E23 | Disk-full / interrupted scan | WAL-mode SQLite transactions; scans resumable; partial findings never enter the ledger unsealed | Crash tests M7 |
| E24 | Browser demo machine lacks node build tools | Frontend is pre-built static bundle served by FastAPI; only Python needed on the demo machine | Packaging M7 |
| E25 | Judge attacks the honesty surface ("why is X skipped?") | Every skip has a machine-generated reason string, visible in UI and report — the answer *is* the product | UX M5–M7 |

---

# 9. Zero-Cost / Offline / Laptop Compliance

## 9.1 Cost audit

| Resource | ARGUS usage | Cost |
|---|---|---|
| Compute | 4-core CPU laptop; deep tiers optional; no GPU path required (Torch CPU + ORT) | $0 |
| Data | Sandbox bundles generated locally (GTSRB/MNIST-scale subsets); no licensed datasets | $0 |
| Libraries | All permissive open source (MIT/BSD/Apache/OFL) — audited per-repo in `THIRD_PARTY.md`; two popular candidates (alibi-detect: BSL; BackdoorBench: CC BY-NC; backdoor-toolbox: unlicensed) **rejected during the v1.1 license verification pass** and substituted or kept evaluation-only | $0 |
| Services | None at runtime; DNS/telemetry/update checks disabled by design | $0 |
| Fonts & assets | Bundled Inter/JetBrains Mono (OFL), Lucide (ISC), no CDNs | $0 |

## 9.2 Runtime hardware budget (target laptop)

| Operation | Budget | Notes |
|---|---|---|
| Workspace cold start | < 3 s | SQLite WAL, lazy loads |
| Express scan (10k images, 9 detectors express tier) | < 90 s | Parallelized per-detector; cached embeddings |
| Deep scan (adds D8 on CIFAR-10-scale model) | ~15 min | Runs in background; UI streams progress |
| 1M-receipt tamper drill | < 30 s | Pre-baked tree; batch verification |
| Stream monitor | < 5 ms/inference overhead | Pure NumPy state updates |
| RAM ceiling | < 4 GB steady state | Chunked pipelines; mmap for blobs |

## 9.3 Air-gap discipline (enforced)

- Vendor everything at build time (`wheels/`, lockfile, pre-built frontend bundle).
- `ARGUS_OFFLINE=1` default; socket-guard middleware; network-guard CI test fails on any outbound socket.
- No model downloads, no auto-updates, no crash reporting. Documentation ships offline (bundled static docs).
- All cryptography local: Ed25519 keypairs generated and stored on-device (passphrase-encrypted).

---

# 10. Development Plan

## 10.1 Timeline (10-week program, 2 builders + 1 designer assumed; scales linearly)

| Milestone | Weeks | Deliverables | Exit criteria (all tested) |
|---|---|---|---|
| **M0 — Foundations** | 1 | Repo scaffold, vendored deps, SQLite schema + DAO layer, FastAPI skeleton, CI (lint/type/test/network-guard), design tokens + app shell (nav, layout, empty states) | `pytest -q` green; network-guard test red-when-socket-open; UI shell renders |
| **M1 — Sandbox first (adversaries before defenders)** | 2 | F5 generators A1–A8, seed registry, evaluation-harness skeleton, golden fixtures | `argus sandbox --all --seed 42` reproduces bit-identical fixtures |
| **M2 — F2 Ledger core** | 2–3 | P1 CDC manifests (`fastcdc`), P2 canonicalization + `model-signing` key-mode passports, P3 receipts + Merkle, P4 ratchet, P5 verifier CLI + tamper drill | Property tests: digest idempotence, CDC stability, Merkle proofs; 1M-receipt perf budgets met; model-signing bundle verifies with upstream `model_signing verify` CLI |
| **M3 — F1 Engine core** | 3–5 | Ingest/manifest stage, adapters (ONNX/Torch/black-box), registry, D1 (cleanlab Datalab), D3 (Datalab + Bloom/CM attribution), D5 (+ agreement testing), D6 (canary+PCE), D9 (Benford), coverage matrix, findings model | Sandbox A1–A3, A5–A6 detection floors hit; every finding carries evidence + reason; Datalab issue types mapped to finding schema |
| **M4 — F2 polish + F3 core** | 5–6 | Key mgmt UI, audit chain UI, receipt wallet demo data; F3 S1–S5 (martingale, null-cal gate, KS/MMD, verdict engine) **+ river baseline channel** | Sandbox A8: drift vs. manipulation verdict correct; false-fire ≤ 1/60 on exchangeable runs; martingale-vs-baseline comparison columns populated |
| **M5 — F4 Console** | 6–7 | Tribunal (Shapley-proxy + fusion), report generator (PDF/JSON/HTML + signing), evidence dossier popovers, posture dashboard | Report opens in 3 formats; no unexplained number (audit script checks) |
| **M6 — Detection depth + hardening** | 7–8 | D2 (SPECTRE-lite), D4 (forensics gate), D7 (STRIP-v2 + SCALE-UP), D8 (NC-lite trigger archaeology), D10 (C2PA tier + PRNU tier); full attack grid **with baseline rows (river/KS/MMD, cosine, weight-norms)**; E-catalog rows closed | Sandbox grid TPR/FPR targets (Section 5.1) published incl. baseline comparisons |
| **M7 — Demo package + freeze** | 8–9 | Demo script + rehearsal recordings, golden workspace, pre-baked 1M ledger, fallback video, README/badges, judge-laptop dry run | Full 5-minute run < 5:00 wall-clock on target laptop, 3 consecutive times |
| **M8 — Buffer & polish** | 9–10 | Bug triage, perf passes, UX text pass, claims-card review vs. code truth | Freeze tag v1.0 |

## 10.2 Parallel tracks (run concurrently with milestones)

- **Design track:** tokens (M0) → shell + scan flow (M3) → ledger/monitor visuals (M4) → report + dashboard (M5) → polish (M7). Design stays one milestone ahead of engineering.
- **Research-integrity track:** every implemented technique gets a one-paragraph *theory note* in-repo (what guarantee, what assumption, what citation) — feeds both the claims card and Q&A prep.

## 10.3 Risk register

| Risk | Likelihood | Impact | Mitigation |
|---|---|---|---|
| D8 (NC-lite) too slow on laptop | Medium | Demo beat lost | Pre-computed trigger images as fallback evidence; CIFAR-10-scale model; deep tier is optional in demo script |
| D10 PRNU weak on compressed inputs | High | Feature mocked | Format gate + honest N/A verdicts; demo uses native-quality captures; claims card already conditional |
| Conformal martingale false-fires on demo stream | Medium | Flagship credibility | S3 gate is *the* fix and *the* story; pre-verify demo stream; ensemble scorers |
| Report generation (PDF) offline complexity | Low | Report HTML-only | HTML + JSON are primary; PDF via bundled wkhtmltopdf-style renderer; if it slips, HTML export is acceptable |
| Frontend scope creep | High | Timeline | Component budget fixed at Section 11 list; any addition must displace an equal item |
| Judge-laptop environment differences | Medium | Demo fails | Static-served UI (no node needed), Python 3.11 static binaries option, pre-recorded video fallback |
| Team bandwidth | — | — | Minimum core set (Section 2.5) is the protected scope; stretch items have named owners and drop-dead dates |

## 10.4 Definition of done (v1.0 freeze)

- [ ] All Section 5 acceptance criteria pass on target laptop, three consecutive runs
- [ ] Sandbox grid published (TPR/FPR per attack × detector) with seeds
- [ ] Network-guard CI green; `THIRD_PARTY.md` cost/license audit complete
- [ ] 5-minute demo executed live 3× under time; fallback video recorded
- [ ] Claims card reviewed line-by-line against actual code behavior
- [ ] Every E-catalog row has a passing test or documented disposition
- [ ] README reproduces the full demo from one command on a clean machine

---

# 11. Enterprise Frontend & UX Blueprint

## 11.1 Design philosophy

**"Bloomberg terminal, not a startup landing page."** Dense, calm, instrument-like. The system treats the analyst as a professional who tolerates complexity but not chaos. Concretely:

- **Information-dense tables over card grids** (sort/filter/select on every table; keyboard row navigation).
- **Muted, low-chroma palette** with semantic accents only (severity red/amber, verify green, neutral slate blues); dark-mode-first with a light theme toggle. A single accent hue (deep indigo) for brand continuity.
- **Monospace numerics** (tabular figures) for every digest, score, and metric — right-aligned, copyable, truncatable-with-tooltip.
- **No decorative animation.** Motion is reserved for meaning: streaming progress, wealth-line updates, verdict transitions (150–250 ms, eased).
- **Enterprise conventions:** breadcrumbs, command palette (⌘K), global search over findings/receipts/evidence, keyboard shortcuts (g-then-key navigation, `?` cheat sheet), bulk actions with undo, empty states that explain *why* empty and *what next*.

## 11.2 Design tokens

| Token group | Values |
|---|---|
| Color (dark) | bg-base `#0B1220` · bg-surface `#111A2C` · bg-raised `#182335` · border-subtle `#223049` · text-primary `#E6EDF7` · text-secondary `#9DB0C9` · accent `#4F7CFF` · severity S5 `#E5484D` · S4 `#F5A524` · S3 `#8FBD34` · ok `#3DD68C` · verify-blue `#59B7FF` |
| Color (light) | bg-base `#F5F7FA` · bg-surface `#FFFFFF` · bg-raised `#F0F4F9` · border `#D7DEE9` · text-primary `#17212E` · text-secondary `#51617A` · same semantic hues darkened for contrast |
| Typography | Inter (UI) 13/14px base, 12px secondary, 11px meta · JetBrains Mono (data) 12.5px, tabular-nums |
| Spacing | 4px grid; table rows 40px; section padding 24px; max content width 1600px (dense OK) |
| Elevation | Flat + 1px borders; shadow only for modals/drawers (no "floating card" aesthetics) |
| Severity chips | S5 `CRITICAL` → S1 `INFO`: filled 10% tint + 1px border + mono label — readable, printable |

## 11.3 Information architecture (8 pages, fixed component budget)

```
ARGUS (top bar: workspace switcher · global search · ⌘K · settings · theme)
├─ Overview        — posture dashboard (C4)
├─ Integrity Scan  — runs, findings, evidence, coverage matrix (F1)
├─ Ledger          — datasets / models / receipts / audit chain + verifier + tamper drill (F2)
├─ Stream Monitor  — sessions, wealth charts, null-cal panel, verdicts (F3)
├─ Contributors    — tribunal table + per-contributor drawers (F4/C1)
├─ Reports         — report list, generator, exports (F4/C2)
├─ Audit Log      — hash-chained event stream + chain-health strip (F2/P4)
└─ Settings       — keys, thresholds, plugins, offline status, about
Global: Command palette · Finding drawer · Evidence viewer (omni-modal)
```

## 11.4 Page-level UX contracts (the behaviors that make it feel enterprise)

**Overview (posture dashboard).**
- KPI strip: open findings by severity (sparkline 14d) · coverage % (last scan) · ledger health (chain OK/epoch) · monitor status (armed/calibrating/standby) · contributors at risk.
- Two primary panels: *Risk Posture* (severity × contributor heatmap, drill-through to findings) and *Assurance Coverage* (requirement coverage bars with skip-reasons on hover).
- Right rail: recent activity (audit-chained events, mono timestamps) — every activity row links to its ledger entry (the UI *is* the proof-of-work view).

**Integrity Scan.**
- Run composer: bundle summary (file counts, digests, model capability probe result) → tier selector with per-detector cost estimates → confirmation runs with progress table (detector × status × ETA × findings-so-far) streaming over WebSocket.
- Findings table (dense): severity chip · detector · affected refs (mono, hover-preview thumbnails) · p-value (conformal, with assumption popover) · evidence link · status (new/triaged/resolved). Saved views, bulk triage, keyboard sort/filter.
- Finding drawer: evidence gallery (trigger render, Benford heatmap, flood histogram), method popover (formula, assumption, calibration n, code hash), "reproduce" button → `argus reproduce` receipt.
- Coverage matrix as a final tab: requirement × detector grid, green `ran` / amber `skipped: reason`; exportable.

**Ledger.**
- Tabs: Datasets / Models / Receipts / Audit. Each row: mono digest (truncated, click-to-copy full + QR-ish fingerprint block for visual identification), signature status chip (verified/expired-key/unsigned), epoch.
- Receipts: 1M-row virtualized table (server-side pagination) + single-receipt inclusion-proof viewer (proof path rendered as an indented hash tree, each node mono + copyable).
- Verifier panel: paste/export any proof → verdict banner; **Tamper Drill button** — flips a bit in a sandboxed copy, then walks the proof failure live, pinpointing the corrupted record (this is a deliberate demo surface).
- Audit: chain health strip (epoch blocks with STH signatures), consistency-proof status, ratchet key age.

**Stream Monitor.**
- Session header: stream ref · α · status chip (STANDBY → CALIBRATING → ARMED) · null-cal result card ("monitor FP on this stream: 2.1% at α=5% — ARMED" or "…8.4% > α — REFUSED, see diagnosis").
- Main chart: martingale wealth (log scale) vs. Ville threshold `1/α` (horizontal rule); stream-level annotations at verdicts; hover crosshair with mono readouts.
- Secondary panel: KS-per-feature bar profile + embedding-MMD stat + drift taxonomy classification (covariate/label/concept).
- Verdict ribbon: DRIFT (blue) vs. MANIPULATION (red) with evidence dossier link; manipulation verdicts show "auto-opened deep scan" action.

**Contributors (Tribunal).**
- Table: contributor · risk band chip (ACCEPT/QUARANTINE/ESCALATE) · Shapley-Δ (sparkline over time) · flood score · poison fraction + Wilson CI (mono) · provenance status icons (manifest signed · receipts consistent · PRNU alibi) · "n signals active" (dual-signal rule indicator).
- Row drawer: signal breakdown, affected findings, evidence, history; "Export contributor dossier" (goes into report appendix).

**Reports.**
- Report composer: scope picker (scans, monitor sessions, contributors) → template sections with live preview → generate (signed) → export PDF/JSON/HTML; each export carries the Ed25519 signature + STH anchor.
- Viewer: paginated report with in-page anchors to evidence; coverage matrix and claims card embedded.

**Global patterns.**
- Command palette: fuzzy search across entities + actions ("run express scan", "verify proof", "open finding S4").
- Evidence viewer (omni-modal): image/logits/heatmap/table renderers; each shows content-hash + reproduce params; watermark "EVIDENCE — <digest>".
- Toasts minimal; destructive actions require typed confirmation only for key destruction.
- Accessibility: WCAG AA contrast in both themes, full keyboard operability, `prefers-reduced-motion` honored, all charts have data-table fallbacks.

## 11.5 Component budget (v1 hard ceiling)

Navigation (top bar, side rail) · KPI strip · dense data table (sort/filter/select/virtualized) · severity chip · method popover · evidence viewer · coverage-matrix grid · martingale chart (ECharts, log scale) · KS/MMD profile chart · heatmap (risk posture) · sparkline · hash block (mono digest + copy) · inclusion-proof tree · verdict ribbon · status chips · run composer (stepper) · progress table · finding drawer · contributor drawer · report viewer/composer · command palette · toast · empty state · settings forms (keys, thresholds, plugins) · tamper-drill panel · null-cal card. **~24 components total** — displacement rule applies for any addition.

## 11.6 Frontend engineering standards

- React 18 + TypeScript strict; TanStack Query (server state) + Zustand (UI state); no global fetch outside the query client.
- All data tables virtualized past 1k rows; WebSocket streams update query caches via patch messages.
- ECharts for finance-grade charts (log axes, crosshairs, annotations); theming via tokens only.
- Bundle budget: initial < 900 KB gzipped total, route-level code-splitting; fonts self-hosted subsets.
- Playwright smoke: each page loads with seeded workspace; finding drawer, tamper drill, and wealth chart interactions asserted.

---

# 12. Post-Hackathon Roadmap & Modularity

## 12.1 Extension points (every parked capability has a named socket)

| Socket | Interface | Parked capabilities ready to plug in |
|---|---|---|
| `Detector` registry (F1) | `run(ctx) → findings`, `coverage_note()` | Noiseprint, IBSF tamper localization, ULP bank, ODSCAN port, SentiNet, ABS, meta-neural trojan detectors, DeepInspect-style inversion, influence/AUM/DATAMAPS training-trace diagnostics |
| `LeafType` registry (F2) | versioned payload schema + proof builder | Cosign-compatible attestations, ZK inference proofs (subset), palimpsestic provenance queries, dataset ownership watermarks |
| `Scorer` registry (F3) | streaming nonconformity scorer | Learned-kernel MMD scorers, online-MMD windows, task-specific losses |
| `Attack` registry (F5) | seeded generator + ground-truth map | WaNet, BppAttack, clean-label full, TrojanNN, adaptive-attacker red-team suite |
| `Certificate` module (F6 future) | `certify(model, ε) → statement` | RAB randomized-smoothing trigger-size certificates — the certified-negative upgrade to D8's empirical margins |
| `Signer` interface (F2) | keygen/sign/verify | HSM/org-KMS adapters, threshold signatures for multi-party tribunals |
| `Executor` abstraction | async job runner | Process pool (v1) → Ray/distributed for fleet scans |

**Zero-redesign guarantee:** the v1 core (registry, calibration kernel, evidence bus, ledger) does not change when any socket is filled; this is enforced by contract tests that pin the interfaces.

## 12.2 Phased roadmap

- **Phase 1 (post-win, ~1 month):** hardening from E-catalog residuals; packaging (Tauri app, Python static binaries); true group-Shapley deep tier; first external pilot (model hub ingestion gate).
- **Phase 2 (~quarter):** ODSCAN-class detection-model scanning; ABL retraining remediation (R6 full); multi-workspace org mode; Postgres migration path exercised.
- **Phase 3 (~semester+):** RAB certificates module; adaptive red-team suite and published adversarial robustness results; FL coalition deployments (tribunal is natively contributor-centric); standards engagement (in-toto/SLSA predicate contributions; EU AI Act conformity artifacts).

## 12.3 Open-source posture

Permissive license (Apache-2.0), `THIRD_PARTY.md` audit, reproducibility README, published sandbox fixtures — designed so judges or auditors can independently verify every claim on their own machines. The verifier CLI is deliberately dependency-free so it can be air-shipped to any auditor.

---

# Appendix A — Capability Traceability Matrix

| Challenge requirement | ARGUS feature(s) | Detectors/primitives | Guarantee class |
|---|---|---|---|
| R1 (2.2.1) training-data integrity | F1, F4 | D1 (cleanlab Datalab incl. OD labels), D2 (SPECTRE-lite), D3 (Datalab near-dup + Bloom/CM attribution), D4 (forensics gate), D10 (C2PA/PRNU); C1 tribunal aggregation | Empirical + finite-sample conformal severities; Datalab issues carry their own quality scores |
| R2 (2.2.2) model integrity | F1 | D5 (canonical diff), D6 (canary PCE), D7 (STRIP-v2), D8 (NC-lite), D9 (Benford seams) | Cryptographic + behavioral + forensic |
| R3 (2.2.3) inference provenance & output integrity | F2 | P1–P5 (fastcdc manifests, model-signing passports, receipts, chain, verifier), D10 input binding (C2PA + PRNU) | Cryptographic |
| R4 (2.2.4) distribution shift & anomaly | F3 | S1–S5 (martingales, null-cal gate, KS/MMD, verdict engine) + river/online-KS mainstream baseline channel | Theorem-backed (Ville) + measured empirical FP + baseline comparison rows |
| R5 (2.2.5) analyst-facing assurance & governance | F4 | C1 tribunal, C2 report, C3 dossier, C4 dashboard, coverage matrix, claims card | Governance artifacts, signed |
| R6 (2.2.6) remediation (optional) | F4/C2 §7 | Quarantine export + ABL-style playbook | Playbook in v1; execution on roadmap |

# Appendix B — Research Grounding (primary citations per technique)

| Technique | Citation |
|---|---|
| Confident Learning | Northcutt et al., JAIR 2021 (cleanlab; Datalab API incl. `object_detection` module) |
| SPECTRE robust statistics | Hayase et al., ICML 2021 |
| Spectral Signatures / Activation Clustering | Tran et al. 2018 / Chen et al. 2018 |
| BadNets attack repertoire | Gu et al., IEEE Access 2019; Li et al. survey, TNNLS 2022 |
| Neural Cleanse | Wang et al., IEEE S&P 2019 |
| STRIP | Gao et al., ACSAC 2019 |
| SCALE-UP | Guo et al., ICLR 2023 |
| Universal Litmus Patterns | Kolouri et al., NeurIPS 2019 |
| DeepInspect black-box trojan detection | Chen et al., IJCAI 2019 |
| ODSCAN (detection-model backdoors) | IEEE S&P 2024 |
| Anti-Backdoor Learning | Li et al., NeurIPS 2021 |
| BackdoorBench (evaluation reference ONLY — CC BY-NC) | Wu et al., NeurIPS 2022 D&B / IJCV 2025; published leaderboard used as external yardstick; not vendored |
| Conformal test martingales | Vovk et al. 2021 ("Retrain or not retrain") |
| Anytime-valid monitoring failure on real streams | Han & Qu, 2026 (135/135 clean-stream fires; null-calibration controls) |
| Conformal blindness | Szabadváry, 2026 (A-cryptic change-points) |
| Benford's law on NN weights | forensic-accounting literature; applied to weights/activations (per research notes) |
| PRNU sensor fingerprints / PCE | Korus & Memon, TIFS 2022; Maier et al., RAID 2020 (pitfalls); Iuliani et al. 2021 (uniqueness leak) |
| C2PA Content Credentials | C2PA specification; `contentauth/c2pa-python` (Apache-2.0/MIT) |
| SRM/SPAM steganalysis features | Fridrich & Kodovský classic rich models |
| FastCDC chunking | Xia et al., USENIX ATC 2016; `fastcdc` PyPI package (MIT) |
| RFC 6962 Merkle transparency | Certificate Transparency; Trillian |
| Forward-secure audit logs | Schneier & Kelsey, USENIX Sec 1998 |
| Model signing (offline key mode) | OpenSSF Model Signing — `sigstore/model-transparency` (Apache-2.0), key mode; NVIDIA NGC production use |
| in-toto/SLSA provenance | in-toto Attestation Framework; SLSA v1.0 |
| Data Shapley / group testing | Ghorbani & Zou, ICML 2019; Jia et al., 2019; Fast-DataShapley 2026 |
| SAM-amplified poison detection | Zhang et al., ICLR 2026 |
| Meta-Sift | Zeng et al., USENIX Sec 2023 |
| Black-box dataset ownership watermarking | Li et al., TIFS 2023 |
| River (online ML / drift baselines) | Montiel et al., JMLR 2021 (BSD-3) |
| ZK verifiable ML (inspiration, parked) | Peng et al. survey 2026; Anchuri et al. 2026 |
| End-to-end pipeline verifiability blueprint | Balan et al., ACM AISec 2025 |

*(Full raw search corpus: the 10 CSV files + master notes shipped alongside this blueprint.)*

# Appendix C — Glossary

| Term | Meaning |
|---|---|
| CDC | Content-Defined Chunking — rolling-hash chunk boundaries stable under insert/delete |
| C2PA | Coalition for Content Provenance and Authenticity — the industry-standard Content Credentials format (Adobe CAI ecosystem); validated offline via `c2pa-python` |
| STH | Signed Tree Head — the signed Merkle root of an epoch (from RFC 6962) |
| PCE | Peak-to-Correlation Energy — robust correlation statistic from camera forensics |
| ULP | Universal Litmus Patterns — tiny patterns that expose backdoors in a few forward passes |
| Ville bound | P(martingale ever crosses 1/α) ≤ α — the anytime-valid false-alarm guarantee |
| e-process / e-value | anytime-valid alternative to p-values; evidence multiplicative under the null |
| Null-calibration gate | ARGUS S3: measure the monitor's own FP rate on its own stream before arming |
| Canary battery | fixed probe inputs whose logit responses fingerprint a model's behavior |
| Benford seam | first-digit-distribution discontinuity between parameter groups — signature of surgical edits |
| Wilson CI | binomial confidence interval used for poison-fraction reporting |
| Coverage matrix | detector × requirement grid stating ran/skipped+why — the honesty surface |
| Dual-signal rule | tribunal escalation requires ≥ 2 independent signals (anti-false-positive) |
| Ratchet | forward-secure key evolution: seal key derives next; past keys destroyed |

# Appendix D — Repository Layout

```
argus/
├─ apps/
│  ├─ server/            # FastAPI app: routers, ws, socket-guard, static UI serving
│  └─ web/               # React 18 + TS + AntD + ECharts (pre-built into server static)
├─ packages/            # pure-python core (pip-installable, UI-free)
│  ├─ argus-core/        # workspace, entities, evidence bus, calibration kernel
│  ├─ argus-ledger/      # CDC, canonical digests, Merkle, ratchet, signer, verifier
│  ├─ argus-scan/        # adapters, registry, detectors D1–D11
│  ├─ argus-monitor/     # scorers, martingales, null-cal gate, verdict engine
│  ├─ argus-report/      # report templates, claims card, exporters
│  └─ argus-sandbox/     # F5 generators A1–A8, eval harness, fixtures
├─ cli/                  # argus: serve / scan / verify / tamper-drill / reproduce / sandbox / report
├─ verifier/             # zero-dependency standalone proof-checker (stdlib-only)
├─ wheels/               # vendored dependencies for air-gap install (license-verified only)
├─ tests/                # unit / property (hypothesis) / perf / network-guard / golden
├─ docs/                 # offline docs, theory notes per technique, THIRD_PARTY.md (incl. license-audit: alibi-detect/BackdoorBench/backdoor-toolbox rejections documented)
└─ demo/                 # golden workspace, pre-baked 1M ledger, scripts, fallback video
```

# Appendix E — Statistical & Cryptographic Formula Reference

| Object | Formula / statement |
|---|---|
| Conformal p-value | p_t = (r_t + 0.5)/(n + 1), where r_t = rank of current nonconformity among calibration n |
| Martingale wealth (Vovk betting) | M_t = M_{t−1} · η·p_t^{η−1}, η ∈ (0,1), start M_0 = 1 |
| Ville's inequality | P(∃t: M_t ≥ 1/α) ≤ α under the null (exchangeable scores) |
| Split-conformal quantile | q̂ = ⌈(n+1)(1−α)⌉-th order statistic of calibration scores; flag if score > q̂ |
| Wilson interval (poison fraction) | (p̂ + z²/2n ± z√(p̂(1−p̂)/n + z²/4n²)) / (1 + z²/n), z = 1.96 |
| KS statistic | D = max_x |F_1(x) − F_0(x)|; p via asymptotic or permutation |
| MMD² | ‖μ_P − μ_Q‖²_H over RKHS; permutation p-values; linear-time estimators |
| Receipt leaf | H = SHA-256(d_in ‖ d_model ‖ d_cfg ‖ d_out ‖ ctr ‖ prev_leaf) |
| Merkle inclusion proof | sibling-hash path a_i; verify root by folding H(node ‖ sibling) up to STH |
| CDC chunk cut | FastCDC gear-mask normalization (MIT `fastcdc` package): cut when masked rolling window hash has k trailing zeros, bounded [min,max] chunk sizes; digests per chunk → Merkle root |
| Forward-secure ratchet | k_{t+1} = HMAC(k_t, "evolve"); destroy k_t; chain h_t = SHA-256(h_{t−1} ‖ entry_t) |
| Ed25519 passport | sig = Sign(sk, SHA-256(canonical_bytes)); verify with exported public root |
| Sequential-work clock (stretch) | T_n = H^n(seed); depth n provably costs n sequential hashes → backdating bound |
| Benford PMD | P(d) = log₁₀(1 + 1/d), d ∈ 1..9; deviation via χ² or KL on per-group weights |
| PCE | peak normalized cross-correlation of residual vs. fingerprint, divided by residual energy of secondary peak |

---

*End of blueprint. ARGUS: inspect every shipment, passport every model, stamp every crossing, staff the tribunal — no cloud, no fees, no excuses.*









