import React from "react";
import { useArchenStore } from "../state/useArchenStore";

interface StageInfo {
  index: number;
  label: string;
  tagline: string;
  description: string;
  telemetry: string;
}

const STAGES: StageInfo[] = [
  {
    index: 0,
    label: "01 DISCOVER",
    tagline: "Orbital Swath Scanning",
    description: "Sentinel-5P TROPOMI spectrometer sweeps a 2,600 km swath, flagging a 385 ppb column methane anomaly over the Caspian basin.",
    telemetry: "SWATH: 2600 km · SENSOR: S5P/TROPOMI · SAMPLES: 1.4M/day",
  },
  {
    index: 1,
    label: "02 INTERCEPT",
    tagline: "Orbital Frustum Lock",
    description: "Lock camera into Sentinel-5P orbital plane at 824 km altitude. Downlink raw SWIR Band 3 radiance profiles along the nadir ground track.",
    telemetry: "ALT: 824.1 km · VEL: 7.44 km/s · INC: 98.7° SUN-SYNC",
  },
  {
    index: 2,
    label: "03 CHALLENGE",
    tagline: "Spectral Dive & Falsification",
    description: "Plunge from space down to 2.5 km. Target Buzachi Neft #303. Falsify artifacts: cross-check with 20m Sentinel-2 SWIR and ERA5 wind vectors.",
    telemetry: "SURFACE LAT: 43.6532° N · LON: 51.1601° E · FLUX: 18.4 t/h",
  },
  {
    index: 3,
    label: "04 ACT",
    tagline: "Operator Notice & Containment",
    description: "Direct forensic chain-of-custody dossier routed to Kazakh Ministry of Energy and site operator for immediate flaring/wellhead shut-in.",
    telemetry: "DISPATCH: URGENT // CONFIDENCE: 99.4% · PROTOCOL: UNEP-IMEO",
  },
  {
    index: 4,
    label: "05 VERIFY",
    tagline: "Multi-Pass Persistent Proof",
    description: "Four consecutive orbital passes confirm non-detection. Sensor baseline returns to ambient atmospheric background.",
    telemetry: "POST-PASSES: 4/4 ZERO ANOMALY · NET FLUX REDUCTION: -18.4 t/h",
  },
];

export const StoryRailPanel: React.FC = () => {
  const { currentStageIndex, setStageIndex, isStoryRailOpen } = useArchenStore();

  if (!isStoryRailOpen) return null;

  return (
    <aside className="hud-panel story-rail-panel" aria-label="Mission Narrative Rail">
      {/* Corner Ticks */}
      <div className="corner-tick tick-tl" />
      <div className="corner-tick tick-tr" />
      <div className="corner-tick tick-bl" />
      <div className="corner-tick tick-br" />

      {/* Header */}
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "16px" }}>
        <div>
          <span
            style={{
              fontFamily: "var(--font-mono)",
              fontSize: "10px",
              color: "#7CC4FA",
              letterSpacing: "0.15em",
              textTransform: "uppercase",
            }}
          >
            Mission Trajectory
          </span>
          <h2 style={{ fontSize: "14px", fontWeight: 700, color: "#FFF", marginTop: "2px" }}>
            Planetary Response Loop
          </h2>
        </div>
        <div
          style={{
            fontFamily: "var(--font-mono)",
            fontSize: "11px",
            color: "var(--ink-secondary)",
            background: "rgba(255,255,255,0.06)",
            padding: "2px 6px",
            borderRadius: "2px",
          }}
        >
          {currentStageIndex + 1} / {STAGES.length}
        </div>
      </div>

      {/* Progress Track */}
      <div
        style={{
          width: "100%",
          height: "2px",
          background: "rgba(255,255,255,0.1)",
          marginBottom: "16px",
          position: "relative",
        }}
      >
        <div
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            height: "100%",
            width: `${((currentStageIndex + 1) / STAGES.length) * 100}%`,
            background: "linear-gradient(90deg, #7CC4FA, #10B981)",
            transition: "width 0.3s ease",
          }}
        />
      </div>

      {/* Stage Cards */}
      <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
        {STAGES.map((stage) => {
          const isActive = stage.index === currentStageIndex;
          const isPast = stage.index < currentStageIndex;

          return (
            <div
              key={stage.index}
              className={`rail-stage-item ${isActive ? "active" : ""}`}
              onClick={() => setStageIndex(stage.index)}
              style={{
                borderColor: isActive ? "var(--border-active)" : isPast ? "rgba(16, 185, 129, 0.35)" : undefined,
                position: "relative",
              }}
            >
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "4px" }}>
                <span
                  style={{
                    fontFamily: "var(--font-mono)",
                    fontSize: "11px",
                    fontWeight: 700,
                    color: isActive ? "#7CC4FA" : isPast ? "#6EE7B7" : "var(--ink-secondary)",
                    letterSpacing: "0.08em",
                  }}
                >
                  {stage.label}
                </span>
                <span
                  style={{
                    fontFamily: "var(--font-mono)",
                    fontSize: "10px",
                    color: isPast ? "#10B981" : isActive ? "#7CC4FA" : "var(--ink-muted)",
                  }}
                >
                  {isPast ? "✓ COMPLETED" : isActive ? "● LIVE IN VIEW" : "○ QUEUED"}
                </span>
              </div>

              <div style={{ fontSize: "12px", fontWeight: 600, color: "#FFF", marginBottom: "4px" }}>
                {stage.tagline}
              </div>

              <p style={{ fontSize: "11px", color: "var(--ink-secondary)", lineHeight: 1.45, marginBottom: "8px" }}>
                {stage.description}
              </p>

              <div
                style={{
                  fontFamily: "var(--font-mono)",
                  fontSize: "9px",
                  color: isActive ? "#93C5FD" : "var(--ink-muted)",
                  background: "rgba(0, 0, 0, 0.3)",
                  padding: "4px 6px",
                  borderRadius: "2px",
                  borderLeft: `2px solid ${isActive ? "#7CC4FA" : isPast ? "#10B981" : "rgba(255,255,255,0.1)"}`,
                }}
              >
                {stage.telemetry}
              </div>
            </div>
          );
        })}
      </div>

      {/* Navigation Buttons */}
      <div style={{ display: "flex", gap: "8px", marginTop: "16px" }}>
        <button
          className="eyes-button-secondary"
          style={{ flex: 1 }}
          disabled={currentStageIndex === 0}
          onClick={() => setStageIndex(currentStageIndex - 1)}
        >
          ← Prev Stage
        </button>
        <button
          className="eyes-button-primary"
          style={{ flex: 1.3 }}
          onClick={() => setStageIndex((currentStageIndex + 1) % STAGES.length)}
        >
          {currentStageIndex === STAGES.length - 1 ? "⟲ Replay Journey" : "Next Stage →"}
        </button>
      </div>
    </aside>
  );
};
