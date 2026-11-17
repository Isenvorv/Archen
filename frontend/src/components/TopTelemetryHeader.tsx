import React from "react";
import { useArchenStore } from "../state/useArchenStore";

export const TopTelemetryHeader: React.FC = () => {
  const {
    activeFilter,
    setActiveFilter,
    cameraMode,
    setStageIndex,
    isStoryRailOpen,
    toggleStoryRail,
    isDrawerOpen,
    toggleDrawer,
    currentAltitudeKm,
  } = useArchenStore();

  return (
    <header className="eyes-header" style={{ padding: "0 16px", gap: "10px" }}>
      {/* 1. Brand Mark & Mission Telemetry */}
      <div style={{ display: "flex", alignItems: "center", gap: "12px", flexShrink: 0, whiteSpace: "nowrap" }}>
        <div className="brand-badge">
          <span style={{ color: "#7CC4FA", fontSize: "15px" }}>◉</span>
          <span>ARCHEN</span>
          <span style={{ color: "var(--ink-muted)", fontWeight: 400 }}>//</span>
          <span style={{ fontSize: "11px", color: "var(--ink-secondary)", letterSpacing: "0.08em" }}>
            TELEMETRY
          </span>
        </div>

        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "6px",
            background: "rgba(16, 185, 129, 0.08)",
            padding: "3px 7px",
            border: "1px solid rgba(16, 185, 129, 0.3)",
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
          <span>STREAM LIVE</span>
        </div>

        <div style={{ fontFamily: "var(--font-mono)", fontSize: "11px", color: "var(--ink-secondary)", whiteSpace: "nowrap" }}>
          ALT: <strong style={{ color: "#FFF" }}>{Math.round(currentAltitudeKm).toLocaleString()} km</strong>
        </div>
      </div>

      {/* 2. Global Filter Pills */}
      <div style={{ display: "flex", alignItems: "center", gap: "4px", flexShrink: 1, overflowX: "auto" }}>
        <button
          className={`filter-pill ${activeFilter === "ALL" ? "active" : ""}`}
          onClick={() => setActiveFilter("ALL")}
        >
          ALL (8)
        </button>
        <button
          className={`filter-pill ${activeFilter === "ACTIVE_LEAK" ? "active" : ""}`}
          onClick={() => setActiveFilter("ACTIVE_LEAK")}
          style={{ color: activeFilter === "ACTIVE_LEAK" ? "#FF8A65" : undefined }}
        >
          ● LEAKS (3)
        </button>
        <button
          className={`filter-pill ${activeFilter === "MITIGATION_PENDING" ? "active" : ""}`}
          onClick={() => setActiveFilter("MITIGATION_PENDING")}
          style={{ color: activeFilter === "MITIGATION_PENDING" ? "#7DD3FC" : undefined }}
        >
          ◐ PENDING (2)
        </button>
        <button
          className={`filter-pill ${activeFilter === "VERIFIED_RESOLVED" ? "active" : ""}`}
          onClick={() => setActiveFilter("VERIFIED_RESOLVED")}
          style={{ color: activeFilter === "VERIFIED_RESOLVED" ? "#6EE7B7" : undefined }}
        >
          ✓ RESOLVED (3)
        </button>
        <button
          className={`filter-pill ${activeFilter === "SATELLITES" ? "active" : ""}`}
          onClick={() => setActiveFilter("SATELLITES")}
          style={{ color: activeFilter === "SATELLITES" ? "#BAE6FD" : undefined }}
        >
          🛰 ORBITERS (5)
        </button>
      </div>

      {/* 3. Camera Quick Jumps & Panel Toggles */}
      <div style={{ display: "flex", alignItems: "center", gap: "6px", flexShrink: 0 }}>
        <button
          className={`eyes-button-secondary ${cameraMode === "GLOBAL" ? "active" : ""}`}
          onClick={() => setStageIndex(0)}
          title="Return to global 3D planetary view"
        >
          ⟲ Global
        </button>
        <button
          className={`eyes-button-secondary ${cameraMode === "INTERCEPT_SATELLITE" ? "active" : ""}`}
          onClick={() => setStageIndex(1)}
          title="Lock onto Sentinel-5P at 824 km"
        >
          🛰 Ride S5P
        </button>
        <button
          className={`eyes-button-primary`}
          onClick={() => setStageIndex(2)}
          title="Plunge into Mangystau wellhead orthophoto"
        >
          🎯 Dive →
        </button>

        <div style={{ width: "1px", height: "18px", background: "var(--border-hairline)", margin: "0 2px" }} />

        <button
          className={`eyes-button-secondary ${isStoryRailOpen ? "active" : ""}`}
          onClick={toggleStoryRail}
          title="Toggle Mission Narrative Stages"
        >
          ☰ Stages
        </button>
        <button
          className={`eyes-button-secondary ${isDrawerOpen ? "active" : ""}`}
          onClick={toggleDrawer}
          title="Toggle Forensic Inspector Drawer"
        >
          ⓘ Dossier
        </button>
      </div>
    </header>
  );
};
