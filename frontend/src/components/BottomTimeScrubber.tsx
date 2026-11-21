import React, { useState, useEffect } from "react";
import { useArchenStore } from "../state/useArchenStore";

export const BottomTimeScrubber: React.FC = () => {
  const cases = useArchenStore((s) => s.cases);
  const selectedCaseId = useArchenStore((s) => s.selectedCaseId);
  const timeWarpMultiplier = useArchenStore((s) => s.timeWarpMultiplier);
  const setTimeWarpMultiplier = useArchenStore((s) => s.setTimeWarpMultiplier);
  const simulationTimeOffsetSec = useArchenStore((s) => s.simulationTimeOffsetSec);
  const setSimulationTimeOffsetSec = useArchenStore((s) => s.setSimulationTimeOffsetSec);
  const verifiedSignatures = useArchenStore((s) => s.verifiedSignatures);

  const [clockStr, setClockStr] = useState<string>("");

  useEffect(() => {
    const timer = setInterval(() => {
      const now = new Date(Date.now() + simulationTimeOffsetSec * 1000);
      setClockStr(now.toISOString().replace("T", " ").replace(/\.\d+Z$/, " UTC"));
    }, 1000);
    return () => clearInterval(timer);
  }, [simulationTimeOffsetSec]);

  const activeCase = cases.find((c) => c.case_id === selectedCaseId) || cases[0];
  const isVerified = activeCase && verifiedSignatures[activeCase.case_id] !== false;

  return (
    <div
      className="bottom-controls-strip"
      style={{
        position: "absolute",
        bottom: 0,
        left: 0,
        width: "100%",
        background: "rgba(3, 5, 8, 0.92)",
        backdropFilter: "blur(12px)",
        borderTop: "1px solid var(--border-hairline)",
        padding: "8px 16px",
        zIndex: 100,
        display: "flex",
        flexDirection: "column",
        gap: "6px",
      }}
    >
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: "12px" }}>
        {/* Left: UTC Clock & Speed Controls */}
        <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
          <div
            style={{
              fontFamily: "var(--font-mono)",
              fontSize: "12px",
              fontWeight: 600,
              color: "#FFFFFF",
              letterSpacing: "0.05em",
              display: "flex",
              alignItems: "center",
              gap: "6px",
            }}
          >
            <span style={{ color: "#7CC4FA" }}>⏱</span>
            <span>{clockStr || "SYNCING LIVE UTC…"}</span>
          </div>

          <div style={{ display: "flex", gap: "4px" }}>
            <button
              className={`filter-pill ${timeWarpMultiplier === 1 ? "active" : ""}`}
              onClick={() => setTimeWarpMultiplier(1)}
              title="1x Real-time UTC"
            >
              1× LIVE
            </button>
            <button
              className={`filter-pill ${timeWarpMultiplier === 60 ? "active" : ""}`}
              onClick={() => setTimeWarpMultiplier(60)}
              title="60x Orbital speed"
            >
              60× ORBIT
            </button>
            <button
              className={`filter-pill ${timeWarpMultiplier === 300 ? "active" : ""}`}
              onClick={() => setTimeWarpMultiplier(300)}
              title="300x Survey speed"
            >
              300× SURVEY
            </button>
          </div>
        </div>

        {/* Center: Timeline Scrubber (-12h to +12h) */}
        <div style={{ display: "flex", alignItems: "center", gap: "10px", flex: 1, maxWidth: "500px" }}>
          <span style={{ fontSize: "10px", fontFamily: "var(--font-mono)", color: "var(--ink-muted)" }}>-12h</span>
          <input
            type="range"
            min={-43200}
            max={43200}
            step={300}
            value={simulationTimeOffsetSec}
            onChange={(e) => setSimulationTimeOffsetSec(parseInt(e.target.value, 10))}
            style={{ flex: 1, accentColor: "#7CC4FA", cursor: "pointer" }}
          />
          <span style={{ fontSize: "10px", fontFamily: "var(--font-mono)", color: "var(--ink-muted)" }}>+12h</span>

          {simulationTimeOffsetSec !== 0 && (
            <button
              onClick={() => setSimulationTimeOffsetSec(0)}
              className="eyes-button-secondary"
              style={{ padding: "2px 6px", fontSize: "10px" }}
            >
              Return to Live
            </button>
          )}
        </div>

        {/* Right: Security Status */}
        <div style={{ display: "flex", alignItems: "center", gap: "8px", fontSize: "10px", fontFamily: "var(--font-mono)" }}>
          <span style={{ color: "var(--ink-muted)" }}>SECURITY:</span>
          <span style={{ color: isVerified ? "#6EE7B7" : "#FCA5A5", fontWeight: 700 }}>
            {isVerified ? "ED25519 SEALED ✓" : "UNVERIFIED"}
          </span>
        </div>
      </div>

      {/* Bottom: Defensible Provenance Strip */}
      {activeCase && (
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "14px",
            fontSize: "9px",
            fontFamily: "var(--font-mono)",
            color: "var(--ink-secondary)",
            borderTop: "1px solid rgba(255,255,255,0.05)",
            paddingTop: "4px",
            overflowX: "auto",
            whiteSpace: "nowrap",
          }}
        >
          <span>
            CASE: <strong style={{ color: "#FFF" }}>{activeCase.case_id}</strong>
          </span>
          <span>
            GRANULE: <strong style={{ color: "#BAE6FD" }}>{activeCase.screening?.granule_id || "N/A"}</strong>
          </span>
          <span>
            CONFIRM SCENE: <strong style={{ color: "#BAE6FD" }}>{activeCase.confirmation?.scene_id || "Awaiting S2 Pass"}</strong>
          </span>
          <span>
            SHA-256: <strong style={{ color: "#6EE7B7" }}>{activeCase.signed_manifest?.canonical_sha256?.slice(0, 16)}…</strong>
          </span>
          <span>
            ED25519 SIG: <strong style={{ color: "#7CC4FA" }}>{activeCase.signed_manifest?.ed25519_signature_hex?.slice(0, 16)}…</strong>
          </span>
        </div>
      )}
    </div>
  );
};
