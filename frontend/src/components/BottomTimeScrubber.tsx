import React, { useState, useEffect } from "react";
import { useArchenStore } from "../state/useArchenStore";

export const BottomTimeScrubber: React.FC = () => {
  const { timeWarpSpeed, setTimeWarp, cameraMode, setStageIndex } = useArchenStore();
  const [clockStr, setClockStr] = useState<string>("2025-05-14 08:42:19 UTC");

  useEffect(() => {
    let baseTime = new Date("2025-05-14T08:42:19Z").getTime();
    const timer = setInterval(() => {
      baseTime += 1000 * timeWarpSpeed;
      const d = new Date(baseTime);
      setClockStr(d.toISOString().replace("T", " ").replace(/\.\d+Z$/, " UTC"));
    }, 1000);
    return () => clearInterval(timer);
  }, [timeWarpSpeed]);

  return (
    <div className="bottom-controls-strip">
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: "12px" }}>
        {/* Time-Warp Controls & UTC Clock */}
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
            <span>{clockStr}</span>
          </div>

          <div style={{ display: "flex", gap: "4px" }}>
            <button
              className={`filter-pill ${timeWarpSpeed === 1 ? "active" : ""}`}
              onClick={() => setTimeWarp(1)}
              title="1 second per second"
            >
              1× REALTIME
            </button>
            <button
              className={`filter-pill ${timeWarpSpeed === 60 ? "active" : ""}`}
              onClick={() => setTimeWarp(60)}
              title="1 minute per second"
            >
              60× ORBIT
            </button>
            <button
              className={`filter-pill ${timeWarpSpeed === 300 ? "active" : ""}`}
              onClick={() => setTimeWarp(300)}
              title="5 minutes per second"
            >
              300× SURVEY
            </button>
          </div>
        </div>

        {/* Orbit Pass Milestones */}
        <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
          <span style={{ fontFamily: "var(--font-mono)", fontSize: "10px", color: "var(--ink-muted)" }}>
            KEY SATELLITE PASSES:
          </span>
          <button
            onClick={() => setStageIndex(1)}
            style={{
              background: "none",
              border: "none",
              fontFamily: "var(--font-mono)",
              fontSize: "10px",
              color: "#7CC4FA",
              cursor: "pointer",
              textDecoration: "underline",
            }}
          >
            08:42:19 Sentinel-5P (Buzachi #303)
          </button>
          <span style={{ color: "var(--border-hairline)" }}>|</span>
          <button
            onClick={() => setStageIndex(2)}
            style={{
              background: "none",
              border: "none",
              fontFamily: "var(--font-mono)",
              fontSize: "10px",
              color: "#6EE7B7",
              cursor: "pointer",
              textDecoration: "underline",
            }}
          >
            11:20:45 ISS (EMIT Hassi R'Mel)
          </button>
        </div>

        {/* Camera Readout */}
        <div style={{ display: "flex", alignItems: "center", gap: "8px", fontFamily: "var(--font-mono)", fontSize: "11px" }}>
          <span style={{ color: "var(--ink-secondary)" }}>VIEWPORT:</span>
          <strong style={{ color: "#FFFFFF" }}>
            {cameraMode === "GLOBAL"
              ? "GLOBAL HEMISPHERE"
              : cameraMode === "INTERCEPT_SATELLITE"
              ? "ORBITAL RIDE-ALONG (S5P)"
              : "HIGH-RESOLUTION SURFACE DIVE"}
          </strong>
        </div>
      </div>

      {/* Chain-of-Custody Provenance Strip */}
      <div
        style={{
          borderTop: "1px solid rgba(255, 255, 255, 0.05)",
          paddingTop: "6px",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          fontFamily: "var(--font-mono)",
          fontSize: "9px",
          color: "var(--ink-muted)",
          letterSpacing: "0.04em",
        }}
      >
        <div>
          SENSOR: <span style={{ color: "var(--ink-secondary)" }}>ESA S5P/TROPOMI + NASA EMIT</span> · PRODUCT:{" "}
          <span style={{ color: "var(--ink-secondary)" }}>L2_CH4_V02.06.00</span> · HASH:{" "}
          <span style={{ color: "#7CC4FA" }}>sha256:8f3c91a2e4b09c</span>
        </div>
        <div style={{ color: "#10B981" }}>✓ VERIFIED CRYPTOGRAPHIC RECORD INTEGRITY</div>
      </div>
    </div>
  );
};
