import React, { useState } from "react";
import { IconSatellite, IconShieldCheck, IconActivity, IconLayers, IconCheckCircle } from "./Icons";

interface StageItem {
  id: string;
  name: string;
  badge: string;
  icon: React.ReactNode;
  summary: string;
  details: string[];
  metrics: string;
}

const STAGES: StageItem[] = [
  {
    id: "DISCOVER",
    name: "1. Automated Orbital Discovery",
    badge: "Ingestion Stage",
    icon: <IconSatellite className="w-5 h-5 text-sky-400" />,
    summary: "Continuous automated ingestion of TROPOMI NRTI swaths and targeted EMIT / Sentinel-2 scenes for customer-defined areas of interest (AOIs).",
    details: [
      "Short-window NRTI ingestion preserves raw products before European CDSE 3-day deletion window closes.",
      "Idempotent spatial indexing tags every acquisition with a cryptographic SHA-256 hash.",
      "Footprints matched against watchlist boundaries with zero human intervention.",
    ],
    metrics: "< 45m from satellite overpass to ingestion",
  },
  {
    id: "SCREEN",
    name: "2. Adversarial Quality Screening",
    badge: "Filtration Gate",
    icon: <IconLayers className="w-5 h-5 text-amber-400" />,
    summary: "Rapidly separates genuine methane absorption from spectral imposters like solar glint, steep terrain shadows, and salt flats.",
    details: [
      "Evaluates cloud fractions, solar zenith angles, and sensor detector saturation.",
      "Two-pass detection screens out surface albedo step-edges using multi-band SWIR band ratios.",
      "Filters out 74% of candidate noise before downstream compute cycles are allocated.",
    ],
    metrics: "95% artifact rejection accuracy",
  },
  {
    id: "CHALLENGE",
    name: "3. Physical & Atmospheric Challenge",
    badge: "Falsification Engine",
    icon: <IconActivity className="w-5 h-5 text-rose-400" />,
    summary: "Tries relentlessly to prove the candidate wrong by varying wind fields, background baselines, and atmospheric transport assumptions.",
    details: [
      "Plume orientation cross-checked against ECMWF ERA5 10m wind azimuths (±35° tolerance).",
      "Tested against 3 alternative local background spatial boxes (100km median, 50km median, circular annulus).",
      "Strict responsible abstention when wind speed drops below 0.5 m/s, preventing unscientific guesses.",
    ],
    metrics: "Zero-noise physics enforcement",
  },
  {
    id: "ASSIGN",
    name: "4. Cryptographic Evidence to Action",
    badge: "Operations Workflow",
    icon: <IconShieldCheck className="w-5 h-5 text-emerald-400" />,
    summary: "Compiles a tamper-evident evidence packet and initiates a tenant-scoped investigation workflow with the asset operator.",
    details: [
      "Generates immutable JSON and Markdown dossiers citing NetworkX knowledge-graph node IDs.",
      "Spatial proximity join attributes the plume to nearest facility with an automatic 20% ambiguity penalty if another asset is within 500m.",
      "Notifies field teams via secure webhook, Slack, or SMS in dry-run or live mode.",
    ],
    metrics: "Court-ready SHA-256 provenance",
  },
  {
    id: "VERIFY",
    name: "5. Subsequent Pass Verification",
    badge: "Climate Outcome",
    icon: <IconCheckCircle className="w-5 h-5 text-emerald-400" />,
    summary: "Monitors subsequent satellite overpasses after reported field repairs to verify whether emissions have genuinely ceased.",
    details: [
      "Enforces the crucial climate rule: 'Non-detection is not mitigation' until subsequent suitable observation confirms clean air.",
      "Tracks weather-permitting follow-up orbits over the target facility.",
      "Independently records environmental outcome in permanent public or tenant audit ledger.",
    ],
    metrics: "Documented real-world abatement",
  },
];

export const ResponseJourneySection: React.FC = () => {
  const [activeStageId, setActiveStageId] = useState("DISCOVER");
  const activeStage = STAGES.find((s) => s.id === activeStageId) || STAGES[0];

  return (
    <section id="journey" className="content-section" style={{ borderTop: "1px solid var(--border-subtle)" }}>
      <div className="section-badge">
        <span className="badge-pill badge-cyan">Operational Architecture</span>
      </div>

      <h2 className="section-title">
        The 5-Stage Response Journey.<br />
        From Raw Pixels to Documented Mitigation.
      </h2>

      <p className="section-subtitle">
        Archen is not a static reporting dashboard. It is an operational pipeline that turns newly discovered orbital signals into verified field action.
      </p>

      {/* Interactive Stepper Navigation */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: "12px", marginBottom: "32px" }}>
        {STAGES.map((s) => (
          <button
            key={s.id}
            onClick={() => setActiveStageId(s.id)}
            className="glass-card"
            style={{
              padding: "16px",
              textAlign: "left",
              cursor: "pointer",
              border: activeStageId === s.id ? "1px solid var(--accent-cyan)" : "1px solid var(--border-subtle)",
              background: activeStageId === s.id ? "rgba(56, 189, 248, 0.1)" : "rgba(15, 23, 42, 0.5)",
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "8px" }}>
              {s.icon}
              <span style={{ fontSize: "11px", fontFamily: "var(--font-mono)", color: "var(--text-muted)" }}>
                {s.badge}
              </span>
            </div>
            <div style={{ fontSize: "14px", fontWeight: 600, color: activeStageId === s.id ? "#FFFFFF" : "var(--text-secondary)" }}>
              {s.id} // {s.name}
            </div>
          </button>
        ))}
      </div>

      {/* Active Stage Detailed Breakdown Panel */}
      <div className="glass-panel" style={{ padding: "40px" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", flexWrap: "wrap", gap: "16px", marginBottom: "20px" }}>
          <div>
            <span className="badge-pill badge-cyan" style={{ marginBottom: "8px" }}>
              {activeStage.badge}
            </span>
            <h3 style={{ fontSize: "24px", fontWeight: 700, color: "#FFFFFF" }}>
              {activeStage.name}
            </h3>
          </div>
          <div style={{ padding: "8px 16px", background: "rgba(16, 185, 129, 0.12)", border: "1px solid rgba(16, 185, 129, 0.3)", borderRadius: "8px", fontFamily: "var(--font-mono)", fontSize: "12px", color: "var(--accent-emerald)" }}>
            ⚡ Benchmark: {activeStage.metrics}
          </div>
        </div>

        <p style={{ fontSize: "16px", color: "var(--text-primary)", lineHeight: "1.6", marginBottom: "28px" }}>
          {activeStage.summary}
        </p>

        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))", gap: "20px" }}>
          {activeStage.details.map((detail, idx) => (
            <div
              key={idx}
              style={{
                padding: "20px",
                background: "rgba(3, 7, 18, 0.5)",
                borderRadius: "10px",
                border: "1px solid var(--border-subtle)",
              }}
            >
              <div style={{ color: "var(--accent-cyan)", fontFamily: "var(--font-mono)", fontSize: "12px", marginBottom: "6px" }}>
                SPECIFICATION 0{idx + 1}
              </div>
              <p style={{ fontSize: "13px", color: "var(--text-secondary)", lineHeight: "1.6" }}>
                {detail}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
