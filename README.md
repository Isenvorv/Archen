# Archen — Living Planetary Telemetry & Forensic Climate Intelligence

> **See the invisible. Stop the emissions. Verify the cessation.**  
> Archen is an operational climate intelligence platform that transforms multi-mission satellite observations into tamper-evident forensic proof and verified methane mitigation.

---

## 🌍 The Paradigm: "Living Planetary Telemetry"

Archen is not a generic analytics dashboard with disconnected tables and static charts. It is **the view from the sensor's eye** — an interactive, physically-lit 3D planetary telemetry system modeled after **NASA Eyes on the Earth** merged with a forensic scientific verification engine.

Within seconds of opening Archen, operators and environmental monitors interact with:
- **Photorealistic PBR Earth:** Authentic NASA Blue Marble day texture, dynamic ocean specular glint, city lights glowing on the night terminator, rotating atmospheric cloud formations, and Rayleigh limb scattering.
- **Real-Time Orbital Mechanics:** Precision 3D orbital propagation for **Sentinel-5P** (824 km), **ISS / EMIT** (418 km), **MethaneSAT** (586 km), **Sentinel-2A** (786 km), and **Landsat 9** (705 km) with nadir sensor swath cones.
- **The Signature Wow Moment — Orbital Intercept & Spectral Dive:** Seamless camera choreography plunging from 35,000 km in deep space $\to$ locking onto Sentinel-5P at 824 km $\to$ diving to 2.5 km over a target facility (e.g. Buzachi Neft #303) to inspect 20m high-resolution orthophotos with real 3D volumetric methane plumes drifting along ERA5 wind vectors.
- **Forensic Falsification Lenses:** Multi-spectral lens toggling (**Optical RGB**, **SWIR False-Color CH4 Heatmap**, and **Verification Split Before/After Slider**).
- **Three-Gate Scientific Verification Checklist:** Spatial coherence check, surface reflectance / SWIR B11/B12 absorption ratio test, and cross-sensor multi-pass persistence.
- **Tactile Obsidian HUD:** Telemetry glass panels (`rgba(9, 13, 20, 0.76)`, blur 16px), corner registration ticks (`+`), time-warp scrubber (1×, 60×, 300×), and cryptographic provenance strip (`sha256` audit hashes).

---

## 🔄 The 5-Stage Operational Response Loop

Archen closes the loop from space observation to ground action:

| Stage | Mission Objective | Telemetry & Data Products |
| :--- | :--- | :--- |
| **01 DISCOVER** | Orbital Swath Screening | Sentinel-5P TROPOMI regional screening (2,600 km swath) flags methane column enhancements over background. |
| **02 INTERCEPT** | Orbital Frustum Lock | Camera locks into orbital plane (824 km); downlinks raw SWIR Band 3 radiance along the ground track. |
| **03 CHALLENGE** | Spectral Dive & Falsification | 2.5 km surface dive to 20m resolution. Validates spatial coherence against facility wellheads and ERA5 wind vectors. |
| **04 ACT** | Coordinated Operator Dispatch | Direct cryptographic custody dossier routed to certified site operators and UNEP-IMEO / MARS protocols for containment. |
| **05 VERIFY** | Multi-Pass Persistent Proof | Monitors 3–4 subsequent clear satellite passes to prove zero anomaly before transitioning to `VERIFIED RESOLVED`. |

---

## 🛠 Tech Stack & Architecture

### Frontend (Earth Operations Console)
- **Engine:** Three.js (WebGL, ACES Filmic tone mapping, custom PBR day/night/specular shaders, particle advection).
- **Framework:** React 18, TypeScript 5.5, Vite 5.4.
- **Design System:** Obsidian Glass HUD (`nasa_eyes.css`), IBM Plex Mono, semantic color ramps.
- **Testing & Verification:** Headless Playwright automated verification suite (`verify_archen_v2.py`).

### Backend & Trust Pipeline (Python)
- **Framework:** FastAPI, Uvicorn, SQLite WAL.
- **Detection Ensemble:** 3-member consensus (matched filter, morphology, TinyCNN edge model).
- **Trust Engine:** 3-layer artifact rejection (L1 consensus, L2 surface/aerosol artifact classifier, L3 wind physics).
- **Quantification:** Integrated Mass Enhancement (IME) & cross-sectional flux quantification ($Q$ in tonnes/hr with 95% CI).

---

## 🚀 Quickstart

### 1. Launch Frontend (Living Planetary Telemetry)

```bash
cd frontend
npm install
npm run dev
# Or build and preview production bundle:
npm run build
npm run preview -- --port 5173 --host
```
Open **`http://localhost:5173/`** in your browser.

### 2. Launch Backend API (Optional)

```bash
# Run unit & trust tests
python -m pytest tests -q

# Run end-to-end synthetic replay demo
python scripts/demo.py

# Start FastAPI server
python -m uvicorn archen.api.app:create_app --factory --port 8000
```
API documentation available at `http://localhost:8000/docs`.

---

## 🔬 Non-Negotiable Scientific Principles

1. **No fabricated live status:** Every observation, event, and source timestamp is backed by satellite provider records or explicit historical tags.
2. **No facility attribution from TROPOMI alone:** Regional screening (TROPOMI $5.5 \times 3.5\text{ km}^2$) requires high-resolution soundings (EMIT 60m, Sentinel-2 20m) for point-source attribution.
3. **No optical-image methane claims:** Multispectral RGB alone is never treated as methane confirmation.
4. **No emission-rate numbers without validated uncertainty:** Flux quantification requires documented wind inputs and uncertainty bounds.
5. **No causal mitigation claims from non-detection:** Non-detection means only that methane was not detected in that suitable observation; multi-pass confirmation is required before marking resolved.
6. **Abstention is a first-class result:** When cloud cover, calm wind (<0.5 m/s), or QA metrics are insufficient, Archen abstains (`ABSTAIN`).

---

## 📜 License & Provenance
Proprietary & Confidential — All rights reserved. Data products adhere to Copernicus Open Access and NASA Earthdata open data policies.
