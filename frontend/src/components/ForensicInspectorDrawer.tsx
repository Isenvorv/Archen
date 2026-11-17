import React, { useState } from "react";
import { useArchenStore } from "../state/useArchenStore";

export const ForensicInspectorDrawer: React.FC = () => {
  const {
    isDrawerOpen,
    toggleDrawer,
    selectedInvestigation,
    selectedSatellite,
    selectInvestigation,
    selectSatellite,
    investigations,
    satellites,
    falsificationLens,
    setFalsificationLens,
    setCameraMode,
    activeTab,
    setActiveTab,
  } = useArchenStore();

  const [sliderPos, setSliderPos] = useState<number>(50); // 0 to 100 for before/after split
  const [mitigationDispatched, setMitigationDispatched] = useState<boolean>(false);

  if (!isDrawerOpen) return null;

  return (
    <aside className="hud-panel inspector-drawer" aria-label="Forensic Telemetry Dossier">
      {/* Corner Ticks */}
      <div className="corner-tick tick-tl" />
      <div className="corner-tick tick-tr" />
      <div className="corner-tick tick-bl" />
      <div className="corner-tick tick-br" />

      {/* Drawer Header */}
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "16px" }}>
        <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
          <span style={{ color: "#7CC4FA", fontFamily: "var(--font-mono)", fontSize: "14px" }}>◈</span>
          <div>
            <div style={{ fontFamily: "var(--font-mono)", fontSize: "10px", color: "var(--ink-secondary)", letterSpacing: "0.12em" }}>
              FORENSIC DOSSIER
            </div>
            <h2 style={{ fontSize: "14px", fontWeight: 700, color: "#FFFFFF", marginTop: "1px" }}>
              {selectedInvestigation ? selectedInvestigation.id : selectedSatellite ? selectedSatellite.code : "ORBITAL TELEMETRY"}
            </h2>
          </div>
        </div>

        <button
          className="eyes-button-secondary"
          onClick={toggleDrawer}
          style={{ padding: "4px 8px", fontSize: "12px", minWidth: "28px" }}
          title="Minimize drawer"
        >
          ✕
        </button>
      </div>

      {/* Target Selector Bar (Quick Switch between Investigations or Satellites) */}
      <div style={{ marginBottom: "14px" }}>
        <div style={{ fontSize: "10px", fontFamily: "var(--font-mono)", color: "var(--ink-muted)", marginBottom: "6px" }}>
          {selectedSatellite ? "SELECT ACTIVE SATELLITE:" : "SELECT RECENT OBSERVATION TARGET:"}
        </div>
        <div style={{ display: "flex", gap: "4px", overflowX: "auto", paddingBottom: "4px" }}>
          {selectedSatellite ? (
            satellites.map((sat) => (
              <button
                key={sat.id}
                className={`filter-pill ${selectedSatellite?.id === sat.id ? "active" : ""}`}
                onClick={() => selectSatellite(sat)}
                style={{ fontSize: "10px", padding: "3px 8px" }}
              >
                {sat.name}
              </button>
            ))
          ) : (
            investigations.slice(0, 4).map((inv) => (
              <button
                key={inv.id}
                className={`filter-pill ${selectedInvestigation?.id === inv.id ? "active" : ""}`}
                onClick={() => selectInvestigation(inv)}
                style={{ fontSize: "10px", padding: "3px 8px" }}
              >
                {inv.id} ({inv.country.split(" ")[0]})
              </button>
            ))
          )}
        </div>
      </div>

      {/* Mode Tabs */}
      <div
        style={{
          display: "flex",
          borderBottom: "1px solid var(--border-hairline)",
          marginBottom: "16px",
          gap: "2px",
        }}
      >
        <button
          className={`filter-pill ${activeTab === "TELEMETRY" ? "active" : ""}`}
          onClick={() => setActiveTab("TELEMETRY")}
          style={{ flex: 1, borderRadius: "2px 2px 0 0", borderBottom: "none" }}
        >
          TELEMETRY
        </button>
        <button
          className={`filter-pill ${activeTab === "EVIDENCE" ? "active" : ""}`}
          onClick={() => setActiveTab("EVIDENCE")}
          style={{ flex: 1, borderRadius: "2px 2px 0 0", borderBottom: "none" }}
        >
          EVIDENCE & LENS
        </button>
        <button
          className={`filter-pill ${activeTab === "WORKFLOW" ? "active" : ""}`}
          onClick={() => setActiveTab("WORKFLOW")}
          style={{ flex: 1, borderRadius: "2px 2px 0 0", borderBottom: "none" }}
        >
          ACTION & MITIGATION
        </button>
      </div>

      {/* TAB 1: TELEMETRY */}
      {activeTab === "TELEMETRY" && (
        <div>
          {selectedInvestigation ? (
            <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
              <div
                style={{
                  background: "rgba(255, 255, 255, 0.02)",
                  border: "1px solid var(--border-hairline)",
                  padding: "12px",
                  borderRadius: "2px",
                }}
              >
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "8px" }}>
                  <span style={{ fontSize: "13px", fontWeight: 700, color: "#FFFFFF" }}>
                    {selectedInvestigation.name}
                  </span>
                  <span
                    className={`status-badge ${
                      selectedInvestigation.status === "ACTIVE_LEAK"
                        ? "badge-leak"
                        : selectedInvestigation.status === "MITIGATION_PENDING"
                        ? "badge-mitigation"
                        : "badge-verified"
                    }`}
                  >
                    {selectedInvestigation.status.replace("_", " ")}
                  </span>
                </div>

                <div style={{ fontSize: "11px", color: "var(--ink-secondary)", marginBottom: "4px" }}>
                  {selectedInvestigation.basin}, {selectedInvestigation.country}
                </div>
                <div style={{ fontFamily: "var(--font-mono)", fontSize: "10px", color: "#7CC4FA" }}>
                  COORD: {selectedInvestigation.coords[0].toFixed(4)}° N, {selectedInvestigation.coords[1].toFixed(4)}° E
                </div>
              </div>

              {/* Physical Quantifications Grid */}
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "8px" }}>
                <div
                  style={{
                    background: "rgba(255, 87, 34, 0.08)",
                    border: "1px solid rgba(255, 87, 34, 0.25)",
                    padding: "10px",
                    borderRadius: "2px",
                  }}
                >
                  <div style={{ fontFamily: "var(--font-mono)", fontSize: "9px", color: "#FF8A65" }}>
                    ESTIMATED FLUX RATE
                  </div>
                  <div style={{ fontSize: "16px", fontWeight: 700, color: "#FFFFFF", marginTop: "2px" }}>
                    {selectedInvestigation.fluxRateTonnesHr} <span style={{ fontSize: "11px", fontWeight: 400 }}>t/h</span>
                  </div>
                  <div style={{ fontFamily: "var(--font-mono)", fontSize: "9px", color: "var(--ink-secondary)" }}>
                    ± {selectedInvestigation.fluxUncertainty} t/h (k=2 95% CI)
                  </div>
                </div>

                <div
                  style={{
                    background: "rgba(124, 196, 250, 0.08)",
                    border: "1px solid rgba(124, 196, 250, 0.25)",
                    padding: "10px",
                    borderRadius: "2px",
                  }}
                >
                  <div style={{ fontFamily: "var(--font-mono)", fontSize: "9px", color: "#7CC4FA" }}>
                    COLUMN ENHANCEMENT
                  </div>
                  <div style={{ fontSize: "16px", fontWeight: 700, color: "#FFFFFF", marginTop: "2px" }}>
                    +{selectedInvestigation.maxEnhancementPpb} <span style={{ fontSize: "11px", fontWeight: 400 }}>ppb</span>
                  </div>
                  <div style={{ fontFamily: "var(--font-mono)", fontSize: "9px", color: "var(--ink-secondary)" }}>
                    Over tropospheric background
                  </div>
                </div>

                <div
                  style={{
                    background: "rgba(255, 255, 255, 0.02)",
                    border: "1px solid var(--border-hairline)",
                    padding: "10px",
                    borderRadius: "2px",
                  }}
                >
                  <div style={{ fontFamily: "var(--font-mono)", fontSize: "9px", color: "var(--ink-secondary)" }}>
                    ERA5 TRANSPORT VECTOR
                  </div>
                  <div style={{ fontSize: "13px", fontWeight: 600, color: "#FFFFFF", marginTop: "2px" }}>
                    {selectedInvestigation.windAzimuthDeg}° @ {selectedInvestigation.windSpeedMs} m/s
                  </div>
                  <div style={{ fontFamily: "var(--font-mono)", fontSize: "9px", color: "var(--ink-muted)" }}>
                    Advection corridor WSW
                  </div>
                </div>

                <div
                  style={{
                    background: "rgba(255, 255, 255, 0.02)",
                    border: "1px solid var(--border-hairline)",
                    padding: "10px",
                    borderRadius: "2px",
                  }}
                >
                  <div style={{ fontFamily: "var(--font-mono)", fontSize: "9px", color: "var(--ink-secondary)" }}>
                    ACQUISITION DATE
                  </div>
                  <div style={{ fontSize: "11px", fontWeight: 600, color: "#FFFFFF", marginTop: "2px" }}>
                    {selectedInvestigation.acqDate.split("T")[0]}
                  </div>
                  <div style={{ fontFamily: "var(--font-mono)", fontSize: "9px", color: "var(--ink-muted)" }}>
                    {selectedInvestigation.acqDate.split("T")[1]}
                  </div>
                </div>
              </div>

              {/* Forensic Notes */}
              <div
                style={{
                  background: "rgba(0, 0, 0, 0.4)",
                  border: "1px solid var(--border-hairline)",
                  padding: "10px",
                  borderRadius: "2px",
                }}
              >
                <div style={{ fontFamily: "var(--font-mono)", fontSize: "9px", color: "#7CC4FA", marginBottom: "4px" }}>
                  EVALUATION NOTES:
                </div>
                <div style={{ fontSize: "11px", color: "var(--ink-secondary)", lineHeight: 1.45 }}>
                  {selectedInvestigation.notes}
                </div>
              </div>

              {/* Action Jump */}
              <button
                className="eyes-button-primary"
                onClick={() => {
                  setCameraMode("SPECTRAL_DIVE_GROUND");
                  setActiveTab("EVIDENCE");
                }}
                style={{ width: "100%", marginTop: "4px" }}
              >
                Inspect High-Res Plume Evidence →
              </button>
            </div>
          ) : selectedSatellite ? (
            <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
              <div
                style={{
                  background: "rgba(124, 196, 250, 0.06)",
                  border: "1px solid rgba(124, 196, 250, 0.3)",
                  padding: "12px",
                  borderRadius: "2px",
                }}
              >
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "6px" }}>
                  <span style={{ fontSize: "14px", fontWeight: 700, color: "#FFFFFF" }}>
                    {selectedSatellite.name}
                  </span>
                  <span className="status-badge badge-satellite">
                    NORAD #{selectedSatellite.noradId}
                  </span>
                </div>
                <div style={{ fontSize: "11px", color: "var(--ink-secondary)" }}>
                  Instrument: <strong style={{ color: "#FFF" }}>{selectedSatellite.sensor}</strong>
                </div>
              </div>

              {/* Spacecraft Render */}
              <div
                style={{
                  width: "100%",
                  height: "140px",
                  borderRadius: "2px",
                  border: "1px solid var(--border-hairline)",
                  overflow: "hidden",
                  background: "#030508",
                  position: "relative",
                }}
              >
                <img
                  src={selectedSatellite.renderImage}
                  alt={selectedSatellite.name}
                  style={{ width: "100%", height: "100%", objectFit: "cover" }}
                />
                <div
                  style={{
                    position: "absolute",
                    bottom: "6px",
                    left: "8px",
                    fontFamily: "var(--font-mono)",
                    fontSize: "9px",
                    background: "rgba(0,0,0,0.7)",
                    padding: "2px 6px",
                    borderRadius: "2px",
                    color: "#7CC4FA",
                  }}
                >
                  SWIR BAND: {selectedSatellite.spectralBand}
                </div>
              </div>

              {/* Orbital Telemetry Grid */}
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "8px" }}>
                <div style={{ background: "rgba(255,255,255,0.02)", border: "1px solid var(--border-hairline)", padding: "8px", borderRadius: "2px" }}>
                  <div style={{ fontFamily: "var(--font-mono)", fontSize: "9px", color: "var(--ink-secondary)" }}>ALTITUDE</div>
                  <div style={{ fontSize: "14px", fontWeight: 700, color: "#FFF" }}>{selectedSatellite.altitudeKm} km</div>
                </div>
                <div style={{ background: "rgba(255,255,255,0.02)", border: "1px solid var(--border-hairline)", padding: "8px", borderRadius: "2px" }}>
                  <div style={{ fontFamily: "var(--font-mono)", fontSize: "9px", color: "var(--ink-secondary)" }}>ORBITAL VELOCITY</div>
                  <div style={{ fontSize: "14px", fontWeight: 700, color: "#FFF" }}>{selectedSatellite.velocityKmS} km/s</div>
                </div>
                <div style={{ background: "rgba(255,255,255,0.02)", border: "1px solid var(--border-hairline)", padding: "8px", borderRadius: "2px" }}>
                  <div style={{ fontFamily: "var(--font-mono)", fontSize: "9px", color: "var(--ink-secondary)" }}>INCLINATION</div>
                  <div style={{ fontSize: "14px", fontWeight: 700, color: "#FFF" }}>{selectedSatellite.inclinationDeg}°</div>
                </div>
                <div style={{ background: "rgba(255,255,255,0.02)", border: "1px solid var(--border-hairline)", padding: "8px", borderRadius: "2px" }}>
                  <div style={{ fontFamily: "var(--font-mono)", fontSize: "9px", color: "var(--ink-secondary)" }}>SWATH WIDTH</div>
                  <div style={{ fontSize: "14px", fontWeight: 700, color: "#FFF" }}>{selectedSatellite.swathWidthKm} km</div>
                </div>
              </div>

              <button
                className="eyes-button-secondary"
                onClick={() => setCameraMode("INTERCEPT_SATELLITE")}
                style={{ width: "100%", marginTop: "4px" }}
              >
                Ride Satellite in Orbit →
              </button>
            </div>
          ) : (
            <div style={{ fontSize: "12px", color: "var(--ink-secondary)", textAlign: "center", padding: "30px 0" }}>
              Select a satellite or ground observation marker on the globe to inspect full telemetry.
            </div>
          )}
        </div>
      )}

      {/* TAB 2: EVIDENCE & FALSIFICATION LENSES */}
      {activeTab === "EVIDENCE" && (
        <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
          {/* Lens Switcher */}
          <div>
            <div style={{ fontFamily: "var(--font-mono)", fontSize: "10px", color: "#7CC4FA", marginBottom: "6px" }}>
              FALSIFICATION SENSOR LENS:
            </div>
            <div style={{ display: "flex", gap: "6px" }}>
              <button
                className={`filter-pill ${falsificationLens === "OPTICAL" ? "active" : ""}`}
                onClick={() => setFalsificationLens("OPTICAL")}
                style={{ flex: 1, textAlign: "center" }}
              >
                1. OPTICAL RGB
              </button>
              <button
                className={`filter-pill ${falsificationLens === "SWIR_CH4" ? "active" : ""}`}
                onClick={() => setFalsificationLens("SWIR_CH4")}
                style={{ flex: 1, textAlign: "center" }}
              >
                2. SWIR CH4 RAMP
              </button>
              <button
                className={`filter-pill ${falsificationLens === "VERIFICATION_SPLIT" ? "active" : ""}`}
                onClick={() => setFalsificationLens("VERIFICATION_SPLIT")}
                style={{ flex: 1, textAlign: "center" }}
              >
                3. VERIFICATION
              </button>
            </div>
          </div>

          {/* Interactive Evidence Preview Frame */}
          <div
            style={{
              position: "relative",
              width: "100%",
              height: "190px",
              borderRadius: "2px",
              overflow: "hidden",
              border: "1px solid var(--border-hairline)",
              background: "#000",
            }}
          >
            {falsificationLens === "OPTICAL" && (
              <img
                src={selectedInvestigation?.basemapImage || "/assets/generated/basemap-mangystau-optical.webp"}
                alt="Optical Base"
                style={{ width: "100%", height: "100%", objectFit: "cover" }}
              />
            )}
            {falsificationLens === "SWIR_CH4" && (
              <img
                src={selectedInvestigation?.activePlumeImage || "/assets/generated/evidence-plume-active.webp"}
                alt="Active Plume"
                style={{ width: "100%", height: "100%", objectFit: "cover" }}
              />
            )}
            {falsificationLens === "VERIFICATION_SPLIT" && (
              <div style={{ position: "relative", width: "100%", height: "100%" }}>
                {/* Resolved Base */}
                <img
                  src={selectedInvestigation?.resolvedPlumeImage || "/assets/generated/evidence-plume-resolved.webp"}
                  alt="Post-Mitigation"
                  style={{ width: "100%", height: "100%", objectFit: "cover" }}
                />
                {/* Active Plume Overlay clipped by slider */}
                <div
                  style={{
                    position: "absolute",
                    top: 0,
                    left: 0,
                    bottom: 0,
                    width: `${sliderPos}%`,
                    overflow: "hidden",
                    borderRight: "2px solid #7CC4FA",
                  }}
                >
                  <img
                    src={selectedInvestigation?.activePlumeImage || "/assets/generated/evidence-plume-active.webp"}
                    alt="Active Plume"
                    style={{ width: "342px", height: "190px", objectFit: "cover", maxWidth: "none" }}
                  />
                </div>
                {/* Slider label */}
                <div
                  style={{
                    position: "absolute",
                    bottom: "6px",
                    left: "8px",
                    fontFamily: "var(--font-mono)",
                    fontSize: "9px",
                    background: "rgba(0,0,0,0.7)",
                    padding: "2px 6px",
                    borderRadius: "2px",
                    color: "#FF8A65",
                  }}
                >
                  PRE: 18.4 t/h
                </div>
                <div
                  style={{
                    position: "absolute",
                    bottom: "6px",
                    right: "8px",
                    fontFamily: "var(--font-mono)",
                    fontSize: "9px",
                    background: "rgba(0,0,0,0.7)",
                    padding: "2px 6px",
                    borderRadius: "2px",
                    color: "#6EE7B7",
                  }}
                >
                  POST: 0.0 t/h
                </div>
              </div>
            )}
          </div>

          {/* Slider for Verification Split */}
          {falsificationLens === "VERIFICATION_SPLIT" && (
            <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
              <span style={{ fontFamily: "var(--font-mono)", fontSize: "9px", color: "var(--ink-secondary)" }}>
                ACTIVE LEAK
              </span>
              <input
                type="range"
                min="0"
                max="100"
                value={sliderPos}
                onChange={(e) => setSliderPos(Number(e.target.value))}
                style={{ flex: 1, accentColor: "#7CC4FA" }}
              />
              <span style={{ fontFamily: "var(--font-mono)", fontSize: "9px", color: "var(--ink-secondary)" }}>
                RESOLVED
              </span>
            </div>
          )}

          {/* Three-Gate Scientific Falsification Checklist */}
          <div
            style={{
              background: "rgba(255, 255, 255, 0.02)",
              border: "1px solid var(--border-hairline)",
              padding: "10px",
              borderRadius: "2px",
            }}
          >
            <div style={{ fontFamily: "var(--font-mono)", fontSize: "10px", color: "#10B981", marginBottom: "8px" }}>
              THREE-GATE SCIENTIFIC VERIFICATION:
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
              <div style={{ display: "flex", alignItems: "center", gap: "8px", fontSize: "11px" }}>
                <span style={{ color: "#10B981", fontWeight: 700 }}>✓</span>
                <span style={{ color: "#FFFFFF" }}>Gate 1: Spatial Coherence:</span>
                <span style={{ color: "var(--ink-secondary)", fontSize: "10px" }}>Matches wellpad & ERA5</span>
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: "8px", fontSize: "11px" }}>
                <span style={{ color: "#10B981", fontWeight: 700 }}>✓</span>
                <span style={{ color: "#FFFFFF" }}>Gate 2: Spectroscopic Ratio:</span>
                <span style={{ color: "var(--ink-secondary)", fontSize: "10px" }}>B11/B12 CH4 absorption validated</span>
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: "8px", fontSize: "11px" }}>
                <span style={{ color: "#10B981", fontWeight: 700 }}>✓</span>
                <span style={{ color: "#FFFFFF" }}>Gate 3: Cross-Sensor Confirmation:</span>
                <span style={{ color: "var(--ink-secondary)", fontSize: "10px" }}>S5P + S2A dual positive</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: WORKFLOW & MITIGATION */}
      {activeTab === "WORKFLOW" && (
        <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
          <div
            style={{
              background: "rgba(56, 189, 248, 0.08)",
              border: "1px solid rgba(56, 189, 248, 0.3)",
              padding: "12px",
              borderRadius: "2px",
            }}
          >
            <div style={{ fontFamily: "var(--font-mono)", fontSize: "10px", color: "#38BDF8", marginBottom: "4px" }}>
              OPERATOR INTERVENTION PROTOCOL
            </div>
            <div style={{ fontSize: "12px", color: "#FFFFFF", fontWeight: 600, marginBottom: "4px" }}>
              Direct Custody Routing to Asset Operator
            </div>
            <p style={{ fontSize: "11px", color: "var(--ink-secondary)", lineHeight: 1.4 }}>
              Dispatches tamper-evident cryptographic proof packet directly to certified on-site remediation crews and ministry regulatory bodies under UNEP-IMEO guidelines.
            </p>
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
            <div style={{ display: "flex", justifyContent: "space-between", fontSize: "11px" }}>
              <span style={{ color: "var(--ink-secondary)" }}>Mitigation Confidence:</span>
              <strong style={{ color: "#10B981" }}>99.4% (Multi-Pass Verified)</strong>
            </div>
            <div style={{ display: "flex", justifyContent: "space-between", fontSize: "11px" }}>
              <span style={{ color: "var(--ink-secondary)" }}>Estimated Annual Impact:</span>
              <strong style={{ color: "#FFFFFF" }}>161,184 t CO2e avoided</strong>
            </div>
            <div style={{ display: "flex", justifyContent: "space-between", fontSize: "11px" }}>
              <span style={{ color: "var(--ink-secondary)" }}>Audit Trail Hash:</span>
              <span style={{ fontFamily: "var(--font-mono)", fontSize: "10px", color: "#7CC4FA" }}>
                sha256:8f3c91a2...
              </span>
            </div>
          </div>

          {mitigationDispatched ? (
            <div
              style={{
                background: "rgba(16, 185, 129, 0.15)",
                border: "1px solid #10B981",
                padding: "10px",
                borderRadius: "2px",
                textAlign: "center",
                fontFamily: "var(--font-mono)",
                fontSize: "11px",
                color: "#6EE7B7",
              }}
            >
              ✓ NOTICE DISPATCHED & LOGGED IN GLOBAL REGISTRY
            </div>
          ) : (
            <button
              className="eyes-button-primary"
              onClick={() => setMitigationDispatched(true)}
              style={{ width: "100%", padding: "10px" }}
            >
              🚀 Dispatch Forensic Mitigation Notice
            </button>
          )}
        </div>
      )}
    </aside>
  );
};
