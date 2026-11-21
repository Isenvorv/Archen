import React from "react";
import { useArchenStore } from "../state/useArchenStore";

export const TopTelemetryHeader: React.FC = () => {
  const cases = useArchenStore((s) => s.cases);
  const stageFilter = useArchenStore((s) => s.stageFilter);
  const setStageFilter = useArchenStore((s) => s.setStageFilter);
  const publicKeyHex = useArchenStore((s) => s.publicKeyHex);
  const showClouds = useArchenStore((s) => s.showClouds);
  const toggleClouds = useArchenStore((s) => s.toggleClouds);
  const showOrbits = useArchenStore((s) => s.showOrbits);
  const toggleOrbits = useArchenStore((s) => s.toggleOrbits);
  const toggleScanModal = useArchenStore((s) => s.toggleScanModal);
  const currentAltitudeKm = useArchenStore((s) => s.currentAltitudeKm);
  const selectCase = useArchenStore((s) => s.selectCase);

  // Stage counts
  const countAll = cases.length;
  const countScreening = cases.filter(
    (c) => c.stage === "SCREENING" || c.stage === "CONFIRMATION"
  ).length;
  const countChallenge = cases.filter(
    (c) => c.stage === "CHALLENGE" || c.stage === "HUMAN_REVIEW"
  ).length;
  const countDispatched = cases.filter(
    (c) => c.stage === "ACTION_RECORDED"
  ).length;
  const countFollowup = cases.filter(
    (c) => c.stage === "FOLLOW_UP"
  ).length;

  return (
    <header className="eyes-header" style={{ padding: "0 16px", gap: "12px", zIndex: 100 }}>
      {/* 1. Brand Mark & Mission Telemetry */}
      <div style={{ display: "flex", alignItems: "center", gap: "10px", flexShrink: 0, whiteSpace: "nowrap" }}>
        <div className="brand-badge">
          <span style={{ color: "#7CC4FA", fontSize: "14px" }}>◉</span>
          <span style={{ fontWeight: 700, letterSpacing: "0.08em" }}>ARCHEN</span>
          <span style={{ color: "var(--ink-muted)", fontWeight: 400 }}>//</span>
          <span style={{ fontSize: "11px", color: "var(--ink-secondary)", letterSpacing: "0.08em" }}>
            ORBITAL OPERATIONS
          </span>
        </div>

        {/* Live Status Indicator */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "5px",
            background: "rgba(16, 185, 129, 0.08)",
            padding: "3px 8px",
            border: "1px solid rgba(16, 185, 129, 0.35)",
            borderRadius: "2px",
            fontFamily: "var(--font-mono)",
            fontSize: "10px",
            color: "#6EE7B7",
            whiteSpace: "nowrap",
          }}
        >
          <span
            style={{
              width: "6px",
              height: "6px",
              borderRadius: "50%",
              backgroundColor: "#10B981",
              boxShadow: "0 0 8px #10B981",
              display: "inline-block",
            }}
          />
          <span>LIVE API CONNECTED</span>
        </div>

        {/* Ed25519 Fingerprint */}
        {publicKeyHex && (
          <div
            title={`Ed25519 Public Key: ${publicKeyHex}`}
            style={{
              fontFamily: "var(--font-mono)",
              fontSize: "10px",
              color: "var(--ink-secondary)",
              background: "rgba(255, 255, 255, 0.04)",
              padding: "3px 7px",
              border: "1px solid var(--border-hairline)",
              borderRadius: "2px",
            }}
          >
            PUBKEY: <strong style={{ color: "#7CC4FA" }}>{publicKeyHex.slice(0, 10)}…</strong>
          </div>
        )}

        <div style={{ fontFamily: "var(--font-mono)", fontSize: "11px", color: "var(--ink-secondary)" }}>
          ALT: <strong style={{ color: "#FFF" }}>{Math.round(currentAltitudeKm).toLocaleString()} km</strong>
        </div>
      </div>

      {/* 2. Operational Stage Filter Pills */}
      <div style={{ display: "flex", alignItems: "center", gap: "5px", flexShrink: 1, overflowX: "auto" }}>
        <button
          className={`filter-pill ${stageFilter === "ALL" ? "active" : ""}`}
          onClick={() => setStageFilter("ALL")}
        >
          ALL ({countAll})
        </button>
        <button
          className={`filter-pill ${stageFilter === "SCREENING" ? "active" : ""}`}
          onClick={() => setStageFilter("SCREENING")}
          style={{ color: stageFilter === "SCREENING" ? "#FFB020" : undefined }}
        >
          1. SCREENING / S2 WAIT ({countScreening})
        </button>
        <button
          className={`filter-pill ${stageFilter === "CHALLENGE" ? "active" : ""}`}
          onClick={() => setStageFilter("CHALLENGE")}
          style={{ color: stageFilter === "CHALLENGE" ? "#FF5722" : undefined }}
        >
          2. CHALLENGE / REVIEW ({countChallenge})
        </button>
        <button
          className={`filter-pill ${stageFilter === "ACTION_RECORDED" ? "active" : ""}`}
          onClick={() => setStageFilter("ACTION_RECORDED")}
          style={{ color: stageFilter === "ACTION_RECORDED" ? "#38BDF8" : undefined }}
        >
          3. DISPATCHED / ACTION ({countDispatched})
        </button>
        <button
          className={`filter-pill ${stageFilter === "FOLLOW_UP" ? "active" : ""}`}
          onClick={() => setStageFilter("FOLLOW_UP")}
          style={{ color: stageFilter === "FOLLOW_UP" ? "#10B981" : undefined }}
        >
          4. FOLLOW-UP MONITOR ({countFollowup})
        </button>
      </div>

      {/* 3. Tactical Viewport Toggles */}
      <div style={{ display: "flex", alignItems: "center", gap: "6px", marginLeft: "auto", flexShrink: 0 }}>
        <button
          onClick={toggleScanModal}
          className="eyes-button-primary"
          style={{
            padding: "4px 10px",
            fontSize: "11px",
            fontWeight: 700,
            background: "#7CC4FA",
            color: "#030508",
            border: "none",
            borderRadius: "2px",
            display: "flex",
            alignItems: "center",
            gap: "5px",
          }}
        >
          <span>+</span>
          <span>Scan Live Coords</span>
        </button>

        <button
          className={`filter-pill ${showOrbits ? "active" : ""}`}
          onClick={toggleOrbits}
          title="Toggle 3D orbital trajectory splines"
        >
          Orbits: {showOrbits ? "ON" : "OFF"}
        </button>

        <button
          className={`filter-pill ${showClouds ? "active" : ""}`}
          onClick={toggleClouds}
          title="Toggle global cloud deck layer"
        >
          Clouds: {showClouds ? "ON" : "OFF"}
        </button>

        <button
          className="eyes-button-secondary"
          onClick={() => selectCase(cases[0]?.case_id || "")}
          style={{ padding: "4px 8px", fontSize: "11px" }}
        >
          Reset Globe
        </button>
      </div>
    </header>
  );
};
