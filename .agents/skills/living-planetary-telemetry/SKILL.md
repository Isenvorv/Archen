---
name: living-planetary-telemetry
description: Guides the implementation, shader setup, camera choreography, and verification of high-fidelity NASA Eyes-style 3D planetary interfaces and forensic climate observation systems.
---

# Living Planetary Telemetry Implementation Guide

This skill documents the technical architecture, Three.js shaders, orbital propagation formulas, and automated testing patterns used in Archen's Living Planetary Telemetry system.

---

## 1. Three.js PBR Planetary Stack

- **Geometry:** `SphereGeometry(100, 128, 128)`
- **Renderer Setup:**
  ```typescript
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.15;
  ```
- **Shader Pipeline:**
  A custom ShaderMaterial combines:
  - `tDay`: NASA Blue Marble 2048 equirectangular day map.
  - `tNight`: Earth city lights night radiance map.
  - `tSpecular`: Ocean specular reflection mask.
  - `sunDirection`: Normalized dynamic sun vector.
- **Fragment Shader Twilight & Glint Blend:**
  ```glsl
  float dayFactor = smoothstep(-0.15, 0.20, sunDot);
  if (sunDot > 0.0 && specFactor > 0.08) {
    vec3 halfVector = normalize(sunDirection + viewDir);
    float spec = pow(max(dot(worldNormal, halfVector), 0.0), 28.0);
    dayColor.rgb += vec3(0.9, 0.96, 1.0) * spec * specFactor * 1.4;
  }
  vec3 surface = mix(nightGlow, dayColor.rgb, dayFactor);
  ```
- **Atmospheric Rayleigh Halo:** Inverted sphere at `radius * 1.035` with additive blending and `pow(0.72 - dot(vNormal, vec3(0,0,1.0)), 3.2)` falloff.
- **Independent Clouds Layer:** Semi-transparent cloud sphere (`radius * 1.005`) rotating with additive blending.

---

## 2. Satellite Orbit Propagation Math

Given altitude $h\text{ (km)}$, orbital inclination $i\text{ (deg)}$, and period $T\text{ (min)}$:
$$r = R_{\text{earth}} + \frac{h}{824} \times 8.5$$
$$u = \left(\text{clock} \times \frac{1}{T} \times 2.5 + \text{phaseOffset}\right) \pmod{2\pi}$$
$$x = r \cos(u),\quad y = r \sin(u)\sin(i),\quad z = r \sin(u)\cos(i)$$

- Sensor swath cone (viewing frustum) updates position to nadir ground track when in satellite intercept mode.

---

## 3. Signature Camera Dive & Marker Occlusion Rule

- **Camera Modes:**
  - `GLOBAL`: Hemispheric overview with slowly revolving Earth.
  - `INTERCEPT_SATELLITE`: Ride-along camera locked at 824 km with viewing cone downlinked to Earth surface.
  - `SPECTRAL_DIVE_GROUND`: Camera plunges to 2.5 km directly above target facility.
- **Marker Occlusion Invariant:**
  - Global 3D marker stems (which are 2.4 units tall) **must be hidden** (`markersGroup.visible = false`) when in `SPECTRAL_DIVE_GROUND` mode so they never obstruct the 20m high-resolution facility orthophoto.
- **Plume Advection:**
  - Volumetric methane particle system drifting downwind along the exact ERA5 wind vector (e.g., 248° WSW @ 6.4 m/s).

---

## 4. Forensic Falsification Lenses

- **Optical RGB:** High-resolution true color basemap orthophoto.
- **SWIR False-Color CH4 Ramp:** Plasma/inferno gradient mapped to methane column absorption over wellpad infrastructure.
- **Verification Split:** Interactive before/after split slider comparing active leak (`18.4 t/h`) vs. post-mitigation baseline (`0.0 t/h`).
- **Three-Gate Scientific Verification Checklist:**
  - Gate 1: Spatial coherence test (matches facility footprint & ERA5 wind).
  - Gate 2: Spectroscopic ratio test (SWIR B11/B12 CH4 absorption validated).
  - Gate 3: Cross-sensor confirmation (S5P + S2A/EMIT multi-pass positive).

---

## 5. Automated Verification Pattern

Before delivering any frontend build, run a headless Playwright verification script:
1. Verify HTTP 200 on `http://localhost:5173/`.
2. Confirm zero page errors and zero severe console errors.
3. Test clicks on Story Rail stages (01 Discover $\to$ 02 Intercept $\to$ 03 Dive $\to$ 04 Act $\to$ 05 Verify).
4. Verify interactive lens switching and slider.
5. Capture and inspect screenshot artifacts across all stages.
