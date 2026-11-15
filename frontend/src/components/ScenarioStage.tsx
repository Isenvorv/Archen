import { useState } from "react";

interface Scenario {
  id: string;
  name: string;
  region: string;
  verdict: "VERIFIED" | "KILLED_ARTIFACT" | "ABSTAIN";
  kgHr: number;
  confidence: number;
  sensor: string;
  evidence: string[];
}

const SCENARIOS: Scenario[] = [
  {
    id: "scen-01",
    name: "Barmer Basin Wellpad Flare",
    region: "Rajasthan, India",
    verdict: "VERIFIED",
    kgHr: 1420,
    confidence: 0.92,
    sensor: "Sentinel-5P TROPOMI",
    evidence: [
      "Consistent SWIR 2.3µm absorption dip across 4 consecutive soundings",
      "Plume axis aligns within 8° of ECMWF downwind corridor",
      "IME flux rate: 1,420 kg/hr (±25% uncertainty)",
      "Boundary: Regional Anomaly (Facility attribution prohibited)",
    ],
  },
  {
    id: "scen-02",
    name: "Permian Basin Point Source",
    region: "Delaware Basin, Texas",
    verdict: "VERIFIED",
    kgHr: 2850,
    confidence: 0.96,
    sensor: "NASA EMIT L2B (60m)",
    evidence: [
      "Point-source column enhancement > 850 ppm*m detected",
      "Signal-to-Noise Ratio (SNR): 11.3 >= 3.0 detection floor",
      "Co-located with compressor station manifold",
      "Boundary: Point Source Confirmed",
    ],
  },
  {
    id: "scen-03",
    name: "Saline Playa Reflection Artifact",
    region: "Rann of Kutch",
    verdict: "KILLED_ARTIFACT",
    kgHr: 0,
    confidence: 0.98,
    sensor: "Sentinel-5P TROPOMI",
    evidence: [
      "High surface albedo variability triggered false-positive threshold",
      "Absence of wind-aligned transport corridor",
      "Falsification: Killed by structural-spectral conformal gate",
    ],
  },
  {
    id: "scen-04",
    name: "Caspian Coastal Boundary",
    region: "Turkmenbashi Coast",
    verdict: "ABSTAIN",
    kgHr: 0,
    confidence: 0.45,
    sensor: "Sentinel-5P TROPOMI",
    evidence: [
      "Mixed land-water pixel (land_fraction = 0.42 < 0.8)",
      "Observability below acceptable scientific threshold",
      "Archen abstains rather than asserting false detection",
    ],
  },
];

export default function ScenarioStage() {
  const [active, setActive] = useState<Scenario>(SCENARIOS[0]);

  const verdictColor =
    active.verdict === "VERIFIED"
      ? "var(--rose)"
      : active.verdict === "KILLED_ARTIFACT"
      ? "var(--emerald)"
      : "var(--amber)";

  return (
    <div className="grid" style={{ padding: 0 }}>
      {/* Scenario Rail */}
      <div className="pane">
        <h3>Scenarios & Replay</h3>
        <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
          {SCENARIOS.map((s) => (
            <button
              key={s.id}
              className={`select-input ${active.id === s.id ? "active" : ""}`}
              style={{
                textAlign: "left",
                padding: "8px 12px",
                borderColor: active.id === s.id ? "var(--brass)" : undefined,
                background: active.id === s.id ? "var(--void-lift)" : "transparent",
              }}
              onClick={() => setActive(s)}
            >
              <div style={{ fontWeight: 600, fontSize: "0.8rem", color: "var(--ink)" }}>{s.name}</div>
              <div style={{ fontSize: "0.7rem", color: "var(--ink-faint)", marginTop: 2 }}>{s.region}</div>
            </button>
          ))}
        </div>
      </div>

      {/* Central Visualizer */}
      <div className="pane">
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
          <h3>Multi-Spectral Verification Stage</h3>
          <span className="pill" style={{ color: verdictColor, background: "rgba(255,255,255,0.06)" }}>
            {active.verdict}
          </span>
        </div>

        {/* Canvas / Graphic Simulation Stage */}
        <div
          style={{
            height: 340,
            background: "#080c16",
            borderRadius: 4,
            border: "1px solid var(--hairline-soft)",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            position: "relative",
            overflow: "hidden",
          }}
        >
          {/* Subtle grid */}
          <div
            style={{
              position: "absolute",
              inset: 0,
              backgroundImage: "linear-gradient(rgba(255,255,255,0.03) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.03) 1px, transparent 1px)",
              backgroundSize: "24px 24px",
            }}
          />

          {/* Plume graphic simulation */}
          {active.verdict === "VERIFIED" ? (
            <div style={{ position: "relative", zIndex: 1, textAlign: "center" }}>
              <div
                style={{
                  width: 140,
                  height: 60,
                  borderRadius: "50%",
                  background: "radial-gradient(ellipse at center, rgba(239, 68, 68, 0.8) 0%, rgba(251, 191, 36, 0.3) 50%, transparent 80%)",
                  filter: "blur(8px)",
                  margin: "0 auto",
                  animation: "pulse 2s infinite ease-in-out",
                }}
              />
              <div style={{ marginTop: 16, color: "var(--brass)", fontSize: "0.9rem", fontWeight: 700 }}>
                {active.kgHr.toLocaleString()} kg/hr
              </div>
              <div style={{ color: "var(--ink-faint)", fontSize: "0.75rem" }}>
                {(active.confidence * 100).toFixed(0)}% Conformal Confidence
              </div>
            </div>
          ) : active.verdict === "KILLED_ARTIFACT" ? (
            <div style={{ position: "relative", zIndex: 1, textAlign: "center" }}>
              <div style={{ fontSize: "2rem", color: "var(--emerald)", marginBottom: 8 }}>✓ KILLED</div>
              <div style={{ color: "var(--ink-dim)", fontSize: "0.85rem" }}>
                Falsified by multi-angle reflection gate
              </div>
            </div>
          ) : (
            <div style={{ position: "relative", zIndex: 1, textAlign: "center" }}>
              <div style={{ fontSize: "2rem", color: "var(--amber)", marginBottom: 8 }}>⚠ ABSTAIN</div>
              <div style={{ color: "var(--ink-dim)", fontSize: "0.85rem" }}>
                Data below quality threshold — responsible abstention
              </div>
            </div>
          )}
        </div>

        {/* Evidence List */}
        <div style={{ marginTop: 14 }}>
          <div style={{ fontSize: "0.75rem", color: "var(--ink-faint)", marginBottom: 6 }}>
            EVIDENCE DOSSIER — {active.sensor}
          </div>
          <ul style={{ listStyle: "none", fontSize: "0.75rem", color: "var(--ink-dim)" }}>
            {active.evidence.map((e, idx) => (
              <li key={idx} style={{ padding: "3px 0" }}>• {e}</li>
            ))}
          </ul>
        </div>
      </div>

      {/* Side Telemetry */}
      <div className="pane">
        <h3>Scientific Telemetry</h3>
        <div style={{ display: "flex", flexDirection: "column", gap: 12, fontSize: "0.8rem" }}>
          <div>
            <div style={{ color: "var(--ink-faint)", fontSize: "0.7rem" }}>ESTIMATED EMISSION RATE</div>
            <div style={{ fontSize: "1.1rem", fontWeight: 700, color: "var(--brass)", marginTop: 2 }}>
              {active.kgHr ? `${active.kgHr.toLocaleString()} kg/hr` : "--"}
            </div>
          </div>
          <div>
            <div style={{ color: "var(--ink-faint)", fontSize: "0.7rem" }}>ANNUALIZED CARBON IMPACT</div>
            <div style={{ color: "var(--ink)", marginTop: 2 }}>
              {active.kgHr ? `${((active.kgHr * 8760) / 1000).toLocaleString(undefined, { maximumFractionDigits: 0 })} t/yr` : "--"}
            </div>
          </div>
          <div>
            <div style={{ color: "var(--ink-faint)", fontSize: "0.7rem" }}>CONFORMAL TRUST GATE</div>
            <div style={{ color: "var(--emerald)", marginTop: 2 }}>
              Calibrated Conformal Predictor (α = 0.05)
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
