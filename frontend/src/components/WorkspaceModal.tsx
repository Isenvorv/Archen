import React, { useState } from "react";
import { REAL_OBSERVATIONS, MethaneObservation } from "./LivingEarthHero";
import { IconClose, IconGlobe, IconFileText, IconCheckCircle } from "./Icons";

interface WorkspaceModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const WorkspaceModal: React.FC<WorkspaceModalProps> = ({ isOpen, onClose }) => {
  const [selectedObs, setSelectedObs] = useState<MethaneObservation>(REAL_OBSERVATIONS[0]);
  const [filter, setFilter] = useState<string>("ALL");

  if (!isOpen) return null;

  const filteredObservations = REAL_OBSERVATIONS.filter((obs) => {
    if (filter === "ALL") return true;
    if (filter === "VERIFIED") return obs.status === "VERIFIED" || obs.status === "CAPPED_RESOLVED";
    if (filter === "INVESTIGATING") return obs.status === "INVESTIGATING";
    return true;
  });

  return (
    <div
      style={{
        position: "fixed",
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        backgroundColor: "rgba(3, 7, 18, 0.92)",
        backdropFilter: "blur(20px)",
        WebkitBackdropFilter: "blur(20px)",
        zIndex: 200,
        display: "flex",
        flexDirection: "column",
      }}
    >
      {/* Workspace Header */}
      <header
        style={{
          height: "64px",
          borderBottom: "1px solid var(--border-subtle)",
          padding: "0 3vw",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          background: "rgba(11, 15, 25, 0.9)",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
          <IconGlobe className="w-5 h-5 text-emerald-400" />
          <span style={{ fontSize: "14px", fontWeight: 700, letterSpacing: "0.15em", color: "#FFFFFF" }}>
            ARCHEN // OPERATIONAL WORKSPACE
          </span>
          <span className="badge-pill badge-emerald">Live Telemetry Active</span>
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: "16px" }}>
          <span style={{ fontSize: "12px", color: "var(--text-muted)", fontFamily: "var(--font-mono)" }}>
            Organization: Global Methane Response Network
          </span>
          <button
            onClick={onClose}
            className="btn-secondary"
            style={{ padding: "6px 14px", fontSize: "12px" }}
          >
            <span>Exit Workspace</span>
            <IconClose className="w-4 h-4" />
          </button>
        </div>
      </header>

      {/* Main Workspace Body */}
      <div style={{ flex: 1, display: "grid", gridTemplateColumns: "360px 1fr", overflow: "hidden" }}>
        {/* Left: Watchlist Queue */}
        <div
          style={{
            borderRight: "1px solid var(--border-subtle)",
            background: "rgba(11, 15, 25, 0.5)",
            display: "flex",
            flexDirection: "column",
            overflow: "hidden",
          }}
        >
          {/* Filters */}
          <div style={{ padding: "16px", borderBottom: "1px solid var(--border-subtle)" }}>
            <div style={{ fontSize: "11px", fontFamily: "var(--font-mono)", color: "var(--text-muted)", marginBottom: "8px" }}>
              WATCHLIST FILTERS
            </div>
            <div style={{ display: "flex", gap: "6px" }}>
              {["ALL", "VERIFIED", "INVESTIGATING"].map((f) => (
                <button
                  key={f}
                  onClick={() => setFilter(f)}
                  style={{
                    flex: 1,
                    padding: "6px 0",
                    fontSize: "11px",
                    fontFamily: "var(--font-mono)",
                    background: filter === f ? "rgba(56, 189, 248, 0.15)" : "transparent",
                    color: filter === f ? "var(--accent-cyan)" : "var(--text-secondary)",
                    border: filter === f ? "1px solid var(--border-active)" : "1px solid var(--border-subtle)",
                    borderRadius: "6px",
                    cursor: "pointer",
                  }}
                >
                  {f}
                </button>
              ))}
            </div>
          </div>

          {/* Observations List */}
          <div style={{ flex: 1, overflowY: "auto", padding: "12px" }}>
            {filteredObservations.map((obs) => (
              <div
                key={obs.id}
                onClick={() => setSelectedObs(obs)}
                className="glass-card"
                style={{
                  padding: "16px",
                  marginBottom: "10px",
                  cursor: "pointer",
                  border: selectedObs.id === obs.id ? "1px solid var(--accent-emerald)" : "1px solid var(--border-subtle)",
                  background: selectedObs.id === obs.id ? "rgba(16, 185, 129, 0.08)" : "rgba(15, 23, 42, 0.5)",
                }}
              >
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "6px" }}>
                  <span style={{ fontSize: "11px", fontFamily: "var(--font-mono)", color: "var(--text-muted)" }}>
                    {obs.id}
                  </span>
                  <span className={`badge-pill ${obs.status === "CAPPED_RESOLVED" ? "badge-emerald" : "badge-amber"}`} style={{ fontSize: "10px" }}>
                    {obs.status.replace("_", " ")}
                  </span>
                </div>
                <div style={{ fontSize: "14px", fontWeight: 600, color: "#FFFFFF", marginBottom: "4px" }}>
                  {obs.name}
                </div>
                <div style={{ fontSize: "12px", color: "var(--text-secondary)" }}>
                  {obs.locationName} · <strong style={{ color: "var(--accent-amber)" }}>{obs.fluxKgH.toLocaleString()} kg/h</strong>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Right: Active Investigation Detailed Console */}
        <div style={{ padding: "32px", overflowY: "auto" }}>
          <div style={{ maxWidth: "900px", margin: "0 auto" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "24px" }}>
              <div>
                <span className="badge-pill badge-cyan" style={{ marginBottom: "8px" }}>
                  Target Dossier · {selectedObs.id}
                </span>
                <h1 style={{ fontSize: "28px", fontWeight: 700, color: "#FFFFFF" }}>
                  {selectedObs.name}
                </h1>
                <p style={{ fontSize: "14px", color: "var(--text-secondary)" }}>
                  {selectedObs.notes}
                </p>
              </div>

              <button
                className="btn-primary"
                onClick={() => alert(`Cryptographic SHA-256 evidence package exported for ${selectedObs.id}.`)}
              >
                <IconFileText className="w-4 h-4" />
                <span>Export Dossier (SHA-256)</span>
              </button>
            </div>

            {/* Telemetry Grid */}
            <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: "16px", marginBottom: "32px" }}>
              <div className="glass-panel" style={{ padding: "20px" }}>
                <div style={{ fontSize: "11px", fontFamily: "var(--font-mono)", color: "var(--text-muted)", marginBottom: "4px" }}>
                  SATELLITE & SENSOR
                </div>
                <div style={{ fontSize: "16px", fontWeight: 600, color: "#FFFFFF" }}>
                  {selectedObs.sensor}
                </div>
                <div style={{ fontSize: "12px", color: "var(--text-secondary)", marginTop: "4px" }}>
                  {selectedObs.date}
                </div>
              </div>

              <div className="glass-panel" style={{ padding: "20px" }}>
                <div style={{ fontSize: "11px", fontFamily: "var(--font-mono)", color: "var(--text-muted)", marginBottom: "4px" }}>
                  MEASURED FLUX RATE
                </div>
                <div style={{ fontSize: "18px", fontWeight: 700, color: "var(--accent-amber)" }}>
                  {selectedObs.fluxKgH.toLocaleString()} kg/hr
                </div>
                <div style={{ fontSize: "12px", color: "var(--text-secondary)", marginTop: "4px" }}>
                  ~{(selectedObs.fluxKgH * 8.76).toFixed(0)} tonnes / year
                </div>
              </div>

              <div className="glass-panel" style={{ padding: "20px" }}>
                <div style={{ fontSize: "11px", fontFamily: "var(--font-mono)", color: "var(--text-muted)", marginBottom: "4px" }}>
                  QA & ATMOSPHERE
                </div>
                <div style={{ fontSize: "16px", fontWeight: 600, color: "var(--accent-emerald)" }}>
                  {selectedObs.qaStatus}
                </div>
                <div style={{ fontSize: "12px", color: "var(--text-secondary)", marginTop: "4px" }}>
                  ERA5 downwind alignment confirmed
                </div>
              </div>
            </div>

            {/* Investigation Timeline */}
            <div className="glass-panel" style={{ padding: "24px", marginBottom: "32px" }}>
              <h3 style={{ fontSize: "16px", fontWeight: 600, color: "#FFFFFF", marginBottom: "16px" }}>
                Investigation Milestones
              </h3>
              <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
                {[
                  { title: "Observation Discovered & Ingested", time: "Day 0 · TROPOMI Overpass", done: true },
                  { title: "Adversarial Quality & Background Challenge Cleared", time: "Day 0 · Automated Inversion", done: true },
                  { title: "Mitigation Packet Dispatched to Operator", time: "Day 2 · Official Dispatch", done: true },
                  { title: "Repair Intervention Documented by Field Team", time: "Day 14 · OGI Log Uploaded", done: true },
                  { title: "Subsequent Orbital Revisit Re-Observed & Verified", time: "Day 28 · Clean Orbit Confirmed", done: selectedObs.status === "CAPPED_RESOLVED" },
                ].map((item, idx) => (
                  <div key={idx} style={{ display: "flex", alignItems: "flex-start", gap: "12px" }}>
                    <IconCheckCircle className={`w-5 h-5 ${item.done ? "text-emerald-400" : "text-slate-600"}`} />
                    <div>
                      <div style={{ fontSize: "14px", fontWeight: 600, color: item.done ? "#FFFFFF" : "var(--text-muted)" }}>
                        {item.title}
                      </div>
                      <div style={{ fontSize: "12px", color: "var(--text-secondary)" }}>
                        {item.time}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
