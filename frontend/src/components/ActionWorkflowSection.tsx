import React from "react";
import { IconShieldCheck, IconFileText, IconCheckCircle, IconActivity } from "./Icons";

export const ActionWorkflowSection: React.FC = () => {
  return (
    <section id="action" className="content-section" style={{ borderTop: "1px solid var(--border-subtle)" }}>
      <div className="section-badge">
        <span className="badge-pill badge-cyan">Closed-Loop Mitigation</span>
      </div>

      <h2 className="section-title">
        From Orbital Detection to Field Action.<br />
        A Clear Timeline, Not a Complex Spreadsheet.
      </h2>

      <p className="section-subtitle">
        When an emission is verified, Archen provides an operational workspace to coordinate field inspection, deliver court-ready evidence to operators, and verify repairs.
      </p>

      <div style={{ display: "grid", gridTemplateColumns: "1.1fr 1fr", gap: "40px", alignItems: "center" }}>
        {/* Left: Mitigation Action Steps */}
        <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
          {[
            {
              step: "01",
              title: "Create Case & Cryptographic Evidence Package",
              desc: "Archen automatically locks all raw spectral cubes, ERA5 wind fields, and QA metadata into an immutable SHA-256 evidence package.",
              icon: <IconFileText className="w-5 h-5 text-sky-400" />,
            },
            {
              step: "02",
              title: "Assign Response Team & Asset Operator",
              desc: "Routes prioritized investigation tickets to authorized facility managers and environmental compliance teams with precise geospatial coordinates.",
              icon: <IconShieldCheck className="w-5 h-5 text-emerald-400" />,
            },
            {
              step: "03",
              title: "Record Communication & Inspection Protocols",
              desc: "Captures field Optical Gas Imaging (OGI) records, FLIR thermal logs, and repair tickets with auditable chain of custody.",
              icon: <IconActivity className="w-5 h-5 text-amber-400" />,
            },
            {
              step: "04",
              title: "Automate Follow-Up Orbital Requirement",
              desc: "Flags upcoming satellite revisit windows to schedule independent atmospheric confirmation of repair completion.",
              icon: <IconCheckCircle className="w-5 h-5 text-emerald-400" />,
            },
          ].map((item) => (
            <div key={item.step} className="glass-card" style={{ padding: "20px 24px", display: "flex", gap: "16px" }}>
              <div style={{ padding: "10px", background: "rgba(255, 255, 255, 0.05)", borderRadius: "8px", height: "fit-content" }}>
                {item.icon}
              </div>
              <div>
                <div style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "4px" }}>
                  <span style={{ fontSize: "11px", fontFamily: "var(--font-mono)", color: "var(--accent-cyan)" }}>
                    PHASE {item.step}
                  </span>
                  <h3 style={{ fontSize: "16px", fontWeight: 600, color: "#FFFFFF" }}>{item.title}</h3>
                </div>
                <p style={{ fontSize: "13px", color: "var(--text-secondary)", lineHeight: "1.6" }}>
                  {item.desc}
                </p>
              </div>
            </div>
          ))}
        </div>

        {/* Right: Photorealistic Visual Asset Card */}
        <div className="glass-panel" style={{ padding: "16px", overflow: "hidden" }}>
          <div style={{ position: "relative", width: "100%", height: "360px", borderRadius: "8px", overflow: "hidden", marginBottom: "16px" }}>
            <img
              src="/field_mitigation_response.jpg"
              alt="Field engineers conducting optical gas imaging valve inspection"
              style={{ width: "100%", height: "100%", objectFit: "cover" }}
            />
            <div
              style={{
                position: "absolute",
                bottom: 0,
                left: 0,
                right: 0,
                padding: "16px",
                background: "linear-gradient(to top, rgba(3, 7, 18, 0.95), transparent)",
              }}
            >
              <span className="badge-pill badge-emerald" style={{ marginBottom: "6px" }}>
                Active Mitigation Case
              </span>
              <div style={{ fontSize: "13px", color: "#FFFFFF", fontWeight: 600 }}>
                Exploration Well #303 · On-Site Inspection Log #OGI-884
              </div>
              <div style={{ fontSize: "11px", color: "var(--text-muted)", fontFamily: "var(--font-mono)" }}>
                FLIR GF320 Optical Gas Imaging Verified · Flange Seal Replaced
              </div>
            </div>
          </div>

          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "0 8px" }}>
            <span style={{ fontSize: "12px", color: "var(--text-secondary)" }}>
              Case Status: <strong>Reported Intervention Documented</strong>
            </span>
            <span className="badge-pill badge-cyan">
              Awaiting Orbit Pass
            </span>
          </div>
        </div>
      </div>
    </section>
  );
};
