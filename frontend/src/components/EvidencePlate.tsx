import React, { useState } from "react";

interface EvidencePlateProps {
  isOpen: boolean;
  onClose: () => void;
  provenanceHash?: string;
}

export const EvidencePlate: React.FC<EvidencePlateProps> = ({
  isOpen,
  onClose,
  provenanceHash = "7f8a9b1c",
}) => {
  const [activeTab, setActiveTab] = useState<"EVIDENCE" | "TESTS" | "MODELS" | "RECORD" | "TRANSCRIPT">("EVIDENCE");

  return (
    <aside className={`evidence-plate ${isOpen ? "open" : ""}`} aria-label="Evidence Plate">
      <div className="plate-header">
        <div className="plate-title">Evidence Dossier · S5P-29481</div>
        <button
          className="instrument-action"
          onClick={onClose}
          style={{ padding: "4px 10px", fontSize: "10px" }}
          aria-label="Close Evidence Plate"
        >
          Close [×]
        </button>
      </div>

      {/* Navigation Ticks */}
      <div
        style={{
          display: "flex",
          borderBottom: "1px solid var(--hairline)",
          backgroundColor: "rgba(4, 6, 10, 0.4)",
        }}
      >
        {(["EVIDENCE", "TESTS", "MODELS", "RECORD", "TRANSCRIPT"] as const).map(tab => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            style={{
              flex: 1,
              padding: "10px 0",
              background: "transparent",
              border: "none",
              borderBottom: activeTab === tab ? "2px solid var(--instrument)" : "none",
              color: activeTab === tab ? "var(--ink)" : "var(--ink-2)",
              fontFamily: "var(--font-mono)",
              fontSize: "10px",
              letterSpacing: "0.08em",
              cursor: "pointer",
            }}
          >
            {tab}
          </button>
        ))}
      </div>

      <div className="plate-content">
        {activeTab === "EVIDENCE" && (
          <div className="plate-section">
            <div className="plate-section-title">1. Primary Sensor Observations</div>
            <table className="plate-data-table">
              <tbody>
                <tr>
                  <th>Target Event</th>
                  <td>Buzachi Neft Well #303 (Blowout)</td>
                </tr>
                <tr>
                  <th>Coordinates</th>
                  <td>45.2412° N, 54.1208° E</td>
                </tr>
                <tr>
                  <th>Spine Sensor</th>
                  <td>Sentinel-5P / TROPOMI (Band 7 SWIR)</td>
                </tr>
                <tr>
                  <th>High-Res Verification</th>
                  <td>Sentinel-2A / MSI (20 m SWIR-12)</td>
                </tr>
                <tr>
                  <th>Orbit / Product</th>
                  <td>Orbit 29481 / L2__CH4___ 02.04.01</td>
                </tr>
                <tr>
                  <th>Local Background</th>
                  <td>1,842.4 ppb (100 km box median)</td>
                </tr>
                <tr>
                  <th>Column Enhancement</th>
                  <td>+248.6 ppb (&gt; 5.8σ over background)</td>
                </tr>
                <tr>
                  <th>Acquisition Time</th>
                  <td>2023-06-25T08:14:02 UTC</td>
                </tr>
                <tr>
                  <th>Solar Zenith Angle</th>
                  <td>28.4° (Optimal QA threshold)</td>
                </tr>
              </tbody>
            </table>
          </div>
        )}

        {activeTab === "TESTS" && (
          <div className="plate-section">
            <div className="plate-section-title">2. Adversarial Science & Physics Tests</div>
            <p style={{ color: "var(--ink-2)", fontSize: "11px", marginBottom: "16px" }}>
              Every candidate must clear four adversarial tests before claim elevation. States read fully in grayscale glyphs.
            </p>
            <table className="plate-data-table">
              <thead>
                <tr>
                  <th>Test</th>
                  <th>Metric / Threshold</th>
                  <th>State</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>Wind Alignment</td>
                  <td>Plume 138° vs ERA5 138° (Δ 0° ≤ 35°)</td>
                  <td><span className="glyph-detected">■</span> PASS</td>
                </tr>
                <tr>
                  <td>Background Invariance</td>
                  <td>Tested under 3 alt-background windows</td>
                  <td><span className="glyph-detected">■</span> PASS</td>
                </tr>
                <tr>
                  <td>Spatial Autocorrelation</td>
                  <td>Moran&apos;s I = 0.84 (P &lt; 0.001)</td>
                  <td><span className="glyph-detected">■</span> PASS</td>
                </tr>
                <tr>
                  <td>Albedo / Glint Rejection</td>
                  <td>SWIR-1 / SWIR-2 ratio &lt; 0.35</td>
                  <td><span className="glyph-detected">■</span> PASS</td>
                </tr>
                <tr>
                  <td>Cloud Gap Integrity</td>
                  <td>0.0% cloud fraction over 20 m plume core</td>
                  <td><span className="glyph-detected">■</span> PASS</td>
                </tr>
              </tbody>
            </table>
          </div>
        )}

        {activeTab === "MODELS" && (
          <div className="plate-section">
            <div className="plate-section-title">3. Model Inversion & Flux Quantification</div>
            <table className="plate-data-table">
              <tbody>
                <tr>
                  <th>Quantification Method</th>
                  <td>Integrated Mass Enhancement (IME)</td>
                </tr>
                <tr>
                  <th>Wind Field Source</th>
                  <td>ECMWF ERA5 10 m reanalysis (U: 3.2, V: -3.5 m/s)</td>
                </tr>
                <tr>
                  <th>Effective Wind Speed</th>
                  <td>4.8 m/s (138° azimuth)</td>
                </tr>
                <tr>
                  <th>Instantaneous Flux</th>
                  <td>3,082 kg/h (± 420 kg/h)</td>
                </tr>
                <tr>
                  <th>Annualized Rate</th>
                  <td>27,000 tonnes / year</td>
                </tr>
                <tr>
                  <th>95% Uncertainty Span</th>
                  <td>2,410 to 3,750 kg/h</td>
                </tr>
                <tr>
                  <th>Confidence Tier</th>
                  <td>Point-Source High-Resolution Confirmed</td>
                </tr>
              </tbody>
            </table>
          </div>
        )}

        {activeTab === "RECORD" && (
          <div className="plate-section">
            <div className="plate-section-title">4. Chain of Custody & Audit Record</div>
            <table className="plate-data-table">
              <tbody>
                <tr>
                  <th>Record Hash</th>
                  <td style={{ color: "var(--instrument)" }}>{provenanceHash}8f9e0b1c2d3a4b</td>
                </tr>
                <tr>
                  <th>Provider Ingest</th>
                  <td>Copernicus Data Space Ecosystem (CDSE)</td>
                </tr>
                <tr>
                  <th>Processing Engine</th>
                  <td>Archen Kernel v1.1.0-prod (Deterministic)</td>
                </tr>
                <tr>
                  <th>Pipeline Integrity</th>
                  <td>SHA-256 Validated · Zero Interpolation</td>
                </tr>
                <tr>
                  <th>State Disposition</th>
                  <td>VERIFIED · POINT_SOURCE_CONFIRMED</td>
                </tr>
                <tr>
                  <th>Mitigation Note</th>
                  <td>Capped on 2023-12-25. 4 follow-up observations clean.</td>
                </tr>
              </tbody>
            </table>
          </div>
        )}

        {activeTab === "TRANSCRIPT" && (
          <div className="plate-section">
            <div className="plate-section-title">5. Sensor Pass Narrative Transcript (Section 12)</div>
            <div style={{ color: "var(--ink-2)", fontSize: "11px", lineHeight: "1.6" }}>
              <p style={{ marginBottom: "12px" }}>
                <strong>0–3s:</strong> Orbit view. Earth&apos;s limb illuminates as a cold physical scattering gradient. Provenance signature types onto the telemetry register.
              </p>
              <p style={{ marginBottom: "12px" }}>
                <strong>3–6s:</strong> Camera tilts to nadir. The orbital track hairline extends south-southwest. Text scan reveals: &quot;From orbit, a leak is a smudge. Archen makes it evidence.&quot;
              </p>
              <p style={{ marginBottom: "12px" }}>
                <strong>6–14s:</strong> Scanlines paint in acquisition order across Kazakhstan. Missing quality-failed pixels remain empty. A warm cluster illuminates over Mangystau.
              </p>
              <p style={{ marginBottom: "12px" }}>
                <strong>Hold:</strong> The sensor locks onto footprint #29481-12. Reticle marks snap into place. 1 second of calibrated stillness.
              </p>
              <p style={{ marginBottom: "12px" }}>
                <strong>Descent:</strong> Quantized resolution snaps from 5.5 km to 20 m Sentinel-2 square pixels. Plume streams downwind along 138° ERA5 wind vector at 4.8 m/s.
              </p>
              <p>
                <strong>Ground:</strong> Plume streams from wellhead. &quot;This is what the evidence looks like. Now try to prove it wrong.&quot;
              </p>
            </div>
          </div>
        )}
      </div>
    </aside>
  );
};
