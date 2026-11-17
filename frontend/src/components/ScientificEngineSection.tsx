import React, { useState } from "react";
import { IconCheckCircle } from "./Icons";

export const ScientificEngineSection: React.FC = () => {
  const [activeProofStep, setActiveProofStep] = useState(0);

  const proofSteps = [
    {
      title: "1. What the Satellite Observed",
      subtitle: "Raw Spectral Data Capture",
      summary: "Sentinel-5P Band 7 (2305–2385 nm) and Sentinel-2A SWIR-12 (2190 nm) acquisition footprints intersecting target coordinates.",
      data: "Orbit 29481 · Level-2 Ingestion · Solar Zenith Angle: 28.4°",
      code: "S5P_OFFL_L2__CH4____20230625T081402_020401_029481",
    },
    {
      title: "2. Quality Checks & Cloud Masking",
      subtitle: "Optical Integrity Verification",
      summary: "Evaluates surface pressure, cloud radiance fraction (< 0.05), and detector saturation thresholds. Guarantees zero cloud-gap false positives.",
      data: "Cloud Fraction: 0.00% · Surface Albedo: 0.28 · Status: Passed",
      code: "QA_VALUE = 1.0 (Optimal High-Trust Observation)",
    },
    {
      title: "3. Methane Column Enhancement",
      subtitle: "Statistical Anomaly Discrimination",
      summary: "Computes excess column mixing ratio above the local moving median background box. Isolates localized point sources from regional gradients.",
      data: "Background: 1,842.4 ppb · Plume Peak: 2,091.0 ppb · Enhancement: +248.6 ppb (> 5.8σ)",
      code: "Enhancement_Ratio = (XCH4_obs - XCH4_bg) / sigma_bg = 5.82",
    },
    {
      title: "4. Wind & Background Physics",
      subtitle: "ECMWF Transport Validation",
      summary: "Cross-checks the geometric axis of the plume anomaly against 10m ECMWF ERA5 wind vectors at acquisition timestamp.",
      data: "Plume Heading: 138° · ERA5 Wind Azimuth: 138° · Deviation: Δ 0° (Tolerance: ±35°)",
      code: "Transport_Vector = Vector3(3.2 m/s, -3.5 m/s, 0) | Effective: 4.8 m/s",
    },
    {
      title: "5. Alternative Explanations Tested",
      subtitle: "Adversarial Falsification",
      summary: "Tests whether the anomaly survives replacement of the background model with 3 alternative kernels and verifies spectral band correlation against solar albedo.",
      data: "3/3 Background Models Agree · Albedo Ratio SWIR1/SWIR2: 0.22 (Methane match)",
      code: "Moran_Spatial_Autocorrelation_I = 0.84 (P < 0.001)",
    },
    {
      title: "6. Calibrated Verdict & Responsible Abstention",
      subtitle: "Uncompromising Scientific Truth",
      summary: "Archen verifies high-trust plumes, rejects surface artifacts, and explicitly abstains when calm winds (< 0.5 m/s) prevent physical proof.",
      data: "Verdict: VERIFIED_POINT_SOURCE · Facility: Exploration Well #303 · Flux: 3,082 kg/h",
      code: "DISPOSITION: VERIFIED · SHA-256 Provenance Hash Created",
    },
  ];

  return (
    <section id="science" className="content-section" style={{ borderTop: "1px solid var(--border-subtle)" }}>
      <div className="section-badge">
        <span className="badge-pill badge-emerald">Scientific Integrity</span>
      </div>

      <h2 className="section-title">
        How Archen Proves an Emission is Credible.<br />
        Simple Presentation. Sophisticated Science.
      </h2>

      <p className="section-subtitle">
        Operators and regulators do not need to decipher raw multidimensional matrices by default. Archen provides a clear, 6-step adversarial chain of custody with full underlying physics.
      </p>

      {/* 6-Step Visual Explanation */}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1.4fr", gap: "32px", alignItems: "flex-start" }}>
        {/* Left: Step Selection Rail */}
        <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
          {proofSteps.map((step, idx) => (
            <button
              key={idx}
              onClick={() => setActiveProofStep(idx)}
              className="glass-card"
              style={{
                padding: "16px 20px",
                textAlign: "left",
                cursor: "pointer",
                border: activeProofStep === idx ? "1px solid var(--accent-emerald)" : "1px solid var(--border-subtle)",
                background: activeProofStep === idx ? "rgba(16, 185, 129, 0.08)" : "rgba(15, 23, 42, 0.5)",
              }}
            >
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "4px" }}>
                <span style={{ fontSize: "14px", fontWeight: 600, color: activeProofStep === idx ? "#FFFFFF" : "var(--text-secondary)" }}>
                  {step.title}
                </span>
                <IconCheckCircle className={`w-4 h-4 ${activeProofStep === idx ? "text-emerald-400" : "text-slate-600"}`} />
              </div>
              <div style={{ fontSize: "12px", color: "var(--text-muted)" }}>
                {step.subtitle}
              </div>
            </button>
          ))}
        </div>

        {/* Right: Interactive Scientific Inspector */}
        <div className="glass-panel" style={{ padding: "36px" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "12px" }}>
            <span className="badge-pill badge-emerald">Step 0{activeProofStep + 1} of 06</span>
            <span style={{ fontSize: "12px", fontFamily: "var(--font-mono)", color: "var(--text-muted)" }}>
              {proofSteps[activeProofStep].subtitle}
            </span>
          </div>

          <h3 style={{ fontSize: "22px", fontWeight: 700, color: "#FFFFFF", marginBottom: "16px" }}>
            {proofSteps[activeProofStep].title}
          </h3>

          <p style={{ fontSize: "15px", color: "var(--text-primary)", lineHeight: "1.6", marginBottom: "24px" }}>
            {proofSteps[activeProofStep].summary}
          </p>

          <div
            style={{
              padding: "16px",
              background: "rgba(3, 7, 18, 0.6)",
              borderRadius: "8px",
              border: "1px solid var(--border-subtle)",
              marginBottom: "16px",
            }}
          >
            <div style={{ fontSize: "11px", fontFamily: "var(--font-mono)", color: "var(--text-muted)", marginBottom: "4px" }}>
              OBSERVED TELEMETRY RESULT:
            </div>
            <div style={{ fontSize: "14px", fontWeight: 600, color: "var(--accent-cyan)" }}>
              {proofSteps[activeProofStep].data}
            </div>
          </div>

          <div
            style={{
              padding: "12px 16px",
              background: "rgba(0, 0, 0, 0.5)",
              borderRadius: "8px",
              fontFamily: "var(--font-mono)",
              fontSize: "12px",
              color: "var(--text-muted)",
              border: "1px solid var(--border-subtle)",
            }}
          >
            <code>$ {proofSteps[activeProofStep].code}</code>
          </div>
        </div>
      </div>
    </section>
  );
};
