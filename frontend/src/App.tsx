import React, { useEffect, useState } from "react";
import { useArchenStore } from "./state/useArchenStore";
import { PlanetaryStage } from "./components/PlanetaryStage";
import { TopTelemetryHeader } from "./components/TopTelemetryHeader";
import { StoryRailPanel } from "./components/StoryRailPanel";
import { ForensicInspectorDrawer } from "./components/ForensicInspectorDrawer";
import { BottomTimeScrubber } from "./components/BottomTimeScrubber";

export const App: React.FC = () => {
  const initializeLivePlatform = useArchenStore((s) => s.initializeLivePlatform);
  const isScanModalOpen = useArchenStore((s) => s.isScanModalOpen);
  const toggleScanModal = useArchenStore((s) => s.toggleScanModal);
  const scanLiveCoordinate = useArchenStore((s) => s.scanLiveCoordinate);
  const isScanningLive = useArchenStore((s) => s.isScanningLive);

  // Modal local state
  const [modalLat, setModalLat] = useState<number>(43.6532);
  const [modalLon, setModalLon] = useState<number>(51.1601);
  const [modalTitle, setModalTitle] = useState<string>("Buzachi Neft Well #303 Super-Emitter");
  const [modalBasin, setModalBasin] = useState<string>("Mangystau Basin, Kazakhstan");

  useEffect(() => {
    initializeLivePlatform();
  }, [initializeLivePlatform]);

  const handleGlobeClick = (lat: number, lon: number) => {
    setModalLat(lat);
    setModalLon(lon);
    setModalTitle(`Planetary Target at ${lat.toFixed(4)}°, ${lon.toFixed(4)}°`);
    setModalBasin("Custom Globe Intercept");
    if (!isScanModalOpen) {
      toggleScanModal();
    }
  };

  const handleModalSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await scanLiveCoordinate(modalLat, modalLon, modalTitle, modalBasin);
  };

  return (
    <div style={{ position: "relative", width: "100vw", height: "100vh", overflow: "hidden", background: "#020408" }}>
      {/* 1. Underlying 3D Planetary Telemetry Engine (True-Scale, Telephoto Camera, SGP4 Orbits) */}
      <PlanetaryStage onGlobeClickCoords={handleGlobeClick} />

      {/* 2. Top Tactical Telemetry Header */}
      <TopTelemetryHeader />

      {/* 3. Left Live Case Queue & Satellite Overpass Monitor */}
      <StoryRailPanel />

      {/* 4. Right Forensic 6-Step Operational Lifecycle Console */}
      <ForensicInspectorDrawer />

      {/* 5. Bottom Time Scrubber & Provenance Strip */}
      <BottomTimeScrubber />

      {/* 6. Live Coordinate Scanner Modal */}
      {isScanModalOpen && (
        <div
          style={{
            position: "fixed",
            top: 0,
            left: 0,
            width: "100vw",
            height: "100vh",
            background: "rgba(2, 4, 8, 0.75)",
            backdropFilter: "blur(6px)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            zIndex: 200,
          }}
        >
          <div
            className="hud-panel"
            style={{
              width: "440px",
              padding: "20px",
              background: "#08101C",
              border: "1px solid #7CC4FA",
              borderRadius: "4px",
              boxShadow: "0 8px 32px rgba(0,0,0,0.8)",
            }}
          >
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "14px" }}>
              <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
                <span style={{ color: "#7CC4FA", fontSize: "14px" }}>⚡</span>
                <h3 style={{ fontSize: "14px", fontWeight: 700, color: "#FFF", margin: 0 }}>
                  Scan Live Satellite Pass & Wind
                </h3>
              </div>
              <button
                className="eyes-button-secondary"
                onClick={toggleScanModal}
                style={{ padding: "2px 6px", fontSize: "11px" }}
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleModalSubmit} style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "8px" }}>
                <div>
                  <label style={{ fontSize: "10px", fontFamily: "var(--font-mono)", color: "var(--ink-secondary)" }}>
                    LATITUDE (°N)
                  </label>
                  <input
                    type="number"
                    step="0.0001"
                    value={modalLat}
                    onChange={(e) => setModalLat(parseFloat(e.target.value) || 0)}
                    required
                    style={{
                      width: "100%",
                      background: "#030508",
                      border: "1px solid var(--border-hairline)",
                      color: "#FFF",
                      fontFamily: "var(--font-mono)",
                      fontSize: "12px",
                      padding: "5px 8px",
                      borderRadius: "2px",
                    }}
                  />
                </div>
                <div>
                  <label style={{ fontSize: "10px", fontFamily: "var(--font-mono)", color: "var(--ink-secondary)" }}>
                    LONGITUDE (°E)
                  </label>
                  <input
                    type="number"
                    step="0.0001"
                    value={modalLon}
                    onChange={(e) => setModalLon(parseFloat(e.target.value) || 0)}
                    required
                    style={{
                      width: "100%",
                      background: "#030508",
                      border: "1px solid var(--border-hairline)",
                      color: "#FFF",
                      fontFamily: "var(--font-mono)",
                      fontSize: "12px",
                      padding: "5px 8px",
                      borderRadius: "2px",
                    }}
                  />
                </div>
              </div>

              <div>
                <label style={{ fontSize: "10px", fontFamily: "var(--font-mono)", color: "var(--ink-secondary)" }}>
                  FACILITY / TARGET TITLE
                </label>
                <input
                  type="text"
                  value={modalTitle}
                  onChange={(e) => setModalTitle(e.target.value)}
                  required
                  style={{
                    width: "100%",
                    background: "#030508",
                    border: "1px solid var(--border-hairline)",
                    color: "#FFF",
                    fontSize: "12px",
                    padding: "5px 8px",
                    borderRadius: "2px",
                  }}
                />
              </div>

              <div>
                <label style={{ fontSize: "10px", fontFamily: "var(--font-mono)", color: "var(--ink-secondary)" }}>
                  MONITORED BASIN / REGION
                </label>
                <input
                  type="text"
                  value={modalBasin}
                  onChange={(e) => setModalBasin(e.target.value)}
                  required
                  style={{
                    width: "100%",
                    background: "#030508",
                    border: "1px solid var(--border-hairline)",
                    color: "#FFF",
                    fontSize: "12px",
                    padding: "5px 8px",
                    borderRadius: "2px",
                  }}
                />
              </div>

              <div style={{ fontSize: "10px", fontFamily: "var(--font-mono)", color: "var(--ink-muted)", marginTop: "4px" }}>
                *Will trigger live API queries to Element84 Sentinel-2 STAC and Open-Meteo ERA5, evaluate the Claim Rung, and cryptographically sign the new manifest with Ed25519.
              </div>

              <div style={{ display: "flex", gap: "8px", marginTop: "8px" }}>
                <button
                  type="button"
                  onClick={toggleScanModal}
                  className="eyes-button-secondary"
                  style={{ flex: 1, padding: "8px" }}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isScanningLive}
                  className="eyes-button-primary"
                  style={{
                    flex: 2,
                    padding: "8px",
                    background: "#7CC4FA",
                    color: "#030508",
                    fontWeight: 700,
                    border: "none",
                    borderRadius: "2px",
                  }}
                >
                  {isScanningLive ? "Ingesting Satellite Data…" : "Initiate Live Scan"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default App;
