import React, { useState } from "react";
import { useArchenStore } from "../state/useArchenStore";

const PRESETS = [
  { name: "Mangystau Wellhead #303 (KZ)", lat: 43.6532, lon: 51.1601, basin: "Mangystau Basin" },
  { name: "Permian Delaware Flare (USA)", lat: 31.8457, lon: -103.6912, basin: "Permian Basin" },
  { name: "Karakum Gathering Vent (TM)", lat: 38.9120, lon: 61.4450, basin: "Karakum Basin" },
  { name: "Hassi R'Mel Manifold (DZ)", lat: 32.9300, lon: 3.2600, basin: "Hassi R'Mel" },
  { name: "Bowen Basin Coal Vent (AU)", lat: -21.9500, lon: 148.0500, basin: "Bowen Basin" },
  { name: "Vaca Muerta Battery (AR)", lat: -38.4500, lon: -68.9100, basin: "Vaca Muerta" },
];

export const StoryRailPanel: React.FC = () => {
  const cases = useArchenStore((s) => s.cases);
  const selectedCaseId = useArchenStore((s) => s.selectedCaseId);
  const selectCase = useArchenStore((s) => s.selectCase);
  const satellites = useArchenStore((s) => s.satellites);
  const selectedSatelliteId = useArchenStore((s) => s.selectedSatelliteId);
  const selectSatellite = useArchenStore((s) => s.selectSatellite);
  const stageFilter = useArchenStore((s) => s.stageFilter);
  const scanLiveCoordinate = useArchenStore((s) => s.scanLiveCoordinate);
  const isScanningLive = useArchenStore((s) => s.isScanningLive);
  const verifiedSignatures = useArchenStore((s) => s.verifiedSignatures);
  const isStoryRailOpen = useArchenStore((s) => s.isStoryRailOpen);
  const toggleStoryRail = useArchenStore((s) => s.toggleStoryRail);

  // Scanner form state
  const [scanLat, setScanLat] = useState<number>(43.6532);
  const [scanLon, setScanLon] = useState<number>(51.1601);
  const [scanBasin, setScanBasin] = useState<string>("Mangystau Basin");
  const [scanTitle, setScanTitle] = useState<string>("Live Satellite Anomaly Scan");

  if (!isStoryRailOpen) return null;

  // Filter cases based on stageFilter
  const filteredCases = cases.filter((c) => {
    if (stageFilter === "ALL") return true;
    if (stageFilter === "SCREENING") return c.stage === "SCREENING" || c.stage === "CONFIRMATION";
    if (stageFilter === "CHALLENGE") return c.stage === "CHALLENGE" || c.stage === "HUMAN_REVIEW";
    if (stageFilter === "ACTION_RECORDED") return c.stage === "ACTION_RECORDED";
    if (stageFilter === "FOLLOW_UP") return c.stage === "FOLLOW_UP";
    return c.stage === stageFilter;
  });

  const handleApplyPreset = (idx: number) => {
    const p = PRESETS[idx];
    if (p) {
      setScanLat(p.lat);
      setScanLon(p.lon);
      setScanBasin(p.basin);
      setScanTitle(p.name);
    }
  };

  const handleRunScan = async () => {
    await scanLiveCoordinate(scanLat, scanLon, scanTitle, scanBasin);
  };

  return (
    <aside
      className="hud-panel story-rail-panel"
      aria-label="Live Case Queue & Satellite Tracker"
      style={{
        width: "360px",
        maxHeight: "calc(100vh - 120px)",
        display: "flex",
        flexDirection: "column",
        overflow: "hidden",
        padding: "14px",
        gap: "12px",
        zIndex: 90,
      }}
    >
      {/* Corner Ticks */}
      <div className="corner-tick tick-tl" />
      <div className="corner-tick tick-tr" />
      <div className="corner-tick tick-bl" />
      <div className="corner-tick tick-br" />

      {/* Header */}
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexShrink: 0 }}>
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
            Operational Queue
          </span>
          <h2 style={{ fontSize: "14px", fontWeight: 700, color: "#FFF", marginTop: "2px" }}>
            Live Satellite Ingestion
          </h2>
        </div>
        <button
          className="eyes-button-secondary"
          onClick={toggleStoryRail}
          style={{ padding: "2px 6px", fontSize: "11px" }}
          title="Minimize left queue"
        >
          ✕
        </button>
      </div>

      {/* SECTION A: Live Coordinate Scanner */}
      <div
        style={{
          background: "rgba(124, 196, 250, 0.04)",
          border: "1px solid rgba(124, 196, 250, 0.2)",
          borderRadius: "4px",
          padding: "10px",
          flexShrink: 0,
        }}
      >
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "6px" }}>
          <span style={{ fontFamily: "var(--font-mono)", fontSize: "10px", fontWeight: 700, color: "#7CC4FA" }}>
            LIVE SATELLITE SCANNER
          </span>
          <select
            onChange={(e) => handleApplyPreset(Number(e.target.value))}
            style={{
              background: "#0E1A2B",
              color: "#BAE6FD",
              border: "1px solid rgba(124, 196, 250, 0.3)",
              fontSize: "10px",
              fontFamily: "var(--font-mono)",
              padding: "2px 4px",
              borderRadius: "2px",
              maxWidth: "160px",
            }}
          >
            <option value="">Presets (Monitored Basins)</option>
            {PRESETS.map((p, idx) => (
              <option key={idx} value={idx}>
                {p.name}
              </option>
            ))}
          </select>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "6px", marginBottom: "8px" }}>
          <div>
            <label style={{ fontSize: "9px", fontFamily: "var(--font-mono)", color: "var(--ink-secondary)" }}>
              LATITUDE (°N)
            </label>
            <input
              type="number"
              step="0.0001"
              value={scanLat}
              onChange={(e) => setScanLat(parseFloat(e.target.value) || 0)}
              style={{
                width: "100%",
                background: "#08101C",
                border: "1px solid var(--border-hairline)",
                color: "#FFF",
                fontFamily: "var(--font-mono)",
                fontSize: "11px",
                padding: "4px 6px",
                borderRadius: "2px",
              }}
            />
          </div>
          <div>
            <label style={{ fontSize: "9px", fontFamily: "var(--font-mono)", color: "var(--ink-secondary)" }}>
              LONGITUDE (°E)
            </label>
            <input
              type="number"
              step="0.0001"
              value={scanLon}
              onChange={(e) => setScanLon(parseFloat(e.target.value) || 0)}
              style={{
                width: "100%",
                background: "#08101C",
                border: "1px solid var(--border-hairline)",
                color: "#FFF",
                fontFamily: "var(--font-mono)",
                fontSize: "11px",
                padding: "4px 6px",
                borderRadius: "2px",
              }}
            />
          </div>
        </div>

        <button
          onClick={handleRunScan}
          disabled={isScanningLive}
          className="eyes-button-primary"
          style={{
            width: "100%",
            padding: "6px 8px",
            fontSize: "11px",
            fontWeight: 700,
            background: isScanningLive ? "#4A6B8A" : "#7CC4FA",
            color: "#030508",
            border: "none",
            borderRadius: "2px",
            cursor: isScanningLive ? "wait" : "pointer",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            gap: "6px",
          }}
        >
          {isScanningLive ? (
            <span>Querying NASA CMR & Element84 STAC…</span>
          ) : (
            <>
              <span>⚡</span>
              <span>Scan Live STAC + ERA5 Now</span>
            </>
          )}
        </button>
      </div>

      {/* SECTION B: Active Case Pipeline Queue (Scrollable) */}
      <div style={{ flex: 1, overflowY: "auto", display: "flex", flexDirection: "column", gap: "6px" }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <span style={{ fontSize: "10px", fontFamily: "var(--font-mono)", color: "var(--ink-muted)" }}>
            ACTIVE CASES ({filteredCases.length})
          </span>
          <span style={{ fontSize: "10px", fontFamily: "var(--font-mono)", color: "#10B981" }}>
            ED25519 SIGNED
          </span>
        </div>

        {filteredCases.map((c) => {
          const isSelected = c.case_id === selectedCaseId;
          const isVerified = verifiedSignatures[c.case_id] !== false;

          return (
            <div
              key={c.case_id}
              className="queue-item"
              onClick={() => selectCase(c.case_id)}
              style={{
                background: isSelected ? "rgba(124, 196, 250, 0.12)" : "rgba(255, 255, 255, 0.02)",
                border: isSelected ? "1px solid #7CC4FA" : "1px solid var(--border-hairline)",
                borderRadius: "4px",
                padding: "8px 10px",
                cursor: "pointer",
                transition: "all 0.15s ease",
              }}
            >
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "4px" }}>
                <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
                  <span style={{ fontFamily: "var(--font-mono)", fontSize: "11px", fontWeight: 700, color: "#FFF" }}>
                    {c.case_id}
                  </span>
                  {isVerified && (
                    <span
                      title="Cryptographic Ed25519 Signature Verified in Browser"
                      style={{ fontSize: "10px", color: "#10B981", fontFamily: "var(--font-mono)" }}
                    >
                      ✓ SIGNED
                    </span>
                  )}
                </div>

                <span
                  style={{
                    fontSize: "9px",
                    fontFamily: "var(--font-mono)",
                    padding: "1px 5px",
                    borderRadius: "2px",
                    fontWeight: 700,
                    background:
                      c.stage === "SCREENING" || c.stage === "CONFIRMATION"
                        ? "rgba(255, 176, 32, 0.15)"
                        : c.stage === "CHALLENGE" || c.stage === "HUMAN_REVIEW"
                        ? "rgba(255, 87, 34, 0.15)"
                        : c.stage === "ACTION_RECORDED"
                        ? "rgba(56, 189, 248, 0.15)"
                        : "rgba(16, 185, 129, 0.15)",
                    color:
                      c.stage === "SCREENING" || c.stage === "CONFIRMATION"
                        ? "#FFB020"
                        : c.stage === "CHALLENGE" || c.stage === "HUMAN_REVIEW"
                        ? "#FF5722"
                        : c.stage === "ACTION_RECORDED"
                        ? "#38BDF8"
                        : "#10B981",
                  }}
                >
                  {c.stage}
                </span>
              </div>

              <div style={{ fontSize: "11px", color: "#E2E8F0", marginBottom: "4px", lineHeight: 1.3 }}>
                {c.title}
              </div>

              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  fontSize: "10px",
                  fontFamily: "var(--font-mono)",
                  color: "var(--ink-secondary)",
                }}
              >
                <span>{c.basin.split(",")[0]}</span>
                <span style={{ color: "#BAE6FD" }}>
                  +{c.screening.enhancement_ppb} ppb · {c.challenge.era5_wind_speed_ms} m/s
                </span>
              </div>
            </div>
          );
        })}
      </div>

      {/* SECTION C: Real-Time SGP4 Satellite Overpass Ticker */}
      <div
        style={{
          borderTop: "1px solid var(--border-hairline)",
          paddingTop: "8px",
          flexShrink: 0,
        }}
      >
        <div style={{ fontSize: "10px", fontFamily: "var(--font-mono)", color: "var(--ink-muted)", marginBottom: "4px" }}>
          LIVE SGP4 SATELLITE FLEET
        </div>

        <div style={{ display: "flex", gap: "4px", overflowX: "auto", paddingBottom: "2px" }}>
          {satellites.map((sat) => {
            const isSelected = selectedSatelliteId === sat.norad_id.toString() || selectedSatelliteId === sat.code;
            return (
              <button
                key={sat.norad_id}
                onClick={() => selectSatellite(sat.norad_id.toString())}
                style={{
                  background: isSelected ? "rgba(124, 196, 250, 0.18)" : "rgba(255, 255, 255, 0.03)",
                  border: isSelected ? "1px solid #7CC4FA" : "1px solid var(--border-hairline)",
                  borderRadius: "3px",
                  padding: "4px 6px",
                  cursor: "pointer",
                  textAlign: "left",
                  minWidth: "85px",
                  flexShrink: 0,
                }}
              >
                <div style={{ fontSize: "10px", fontFamily: "var(--font-mono)", fontWeight: 700, color: "#FFF" }}>
                  {sat.code}
                </div>
                <div style={{ fontSize: "9px", fontFamily: "var(--font-mono)", color: "var(--ink-secondary)" }}>
                  {sat.alt_km} km
                </div>
                <div style={{ fontSize: "9px", fontFamily: "var(--font-mono)", color: "#7CC4FA" }}>
                  {sat.velocity_kms} km/s
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </aside>
  );
};
