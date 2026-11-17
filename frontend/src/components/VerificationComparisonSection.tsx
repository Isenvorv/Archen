import React, { useState } from "react";

export const VerificationComparisonSection: React.FC = () => {
  const [sliderPosition, setSliderPosition] = useState(50); // percentage 0 to 100

  return (
    <section id="verification" className="content-section" style={{ borderTop: "1px solid var(--border-subtle)" }}>
      <div className="section-badge">
        <span className="badge-pill badge-emerald">Real-World Abatement</span>
      </div>

      <h2 className="section-title">
        Did the Situation Improve?<br />
        Independent Atmospheric Verification.
      </h2>

      <p className="section-subtitle">
        A reported repair is not proof of mitigation. Archen compares suitable satellite observations before and after field interventions, verifying whether the plume has genuinely ceased.
      </p>

      {/* Interactive Before / After Split Slider */}
      <div className="glass-panel" style={{ padding: "24px", marginBottom: "40px" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "16px" }}>
          <div>
            <span style={{ fontSize: "14px", fontWeight: 600, color: "#FFFFFF" }}>
              Case AR-00421 · Buzachi Neft Wellhead #303
            </span>
            <div style={{ fontSize: "12px", color: "var(--text-muted)", fontFamily: "var(--font-mono)" }}>
              Drag slider to compare pre-intervention detection vs post-capping confirmation
            </div>
          </div>
          <div style={{ display: "flex", gap: "12px" }}>
            <span className="badge-pill badge-amber">Before: 3,082 kg/h</span>
            <span className="badge-pill badge-emerald">After: Non-Detection (0 kg/h)</span>
          </div>
        </div>

        {/* Comparison Viewer Container */}
        <div
          className="comparison-slider-container"
          style={{ position: "relative", height: "420px", userSelect: "none" }}
          onMouseMove={(e) => {
            const rect = e.currentTarget.getBoundingClientRect();
            const x = Math.max(0, Math.min(e.clientX - rect.left, rect.width));
            setSliderPosition((x / rect.width) * 100);
          }}
          onTouchMove={(e) => {
            const rect = e.currentTarget.getBoundingClientRect();
            const touch = e.touches[0];
            const x = Math.max(0, Math.min(touch.clientX - rect.left, rect.width));
            setSliderPosition((x / rect.width) * 100);
          }}
        >
          {/* Layer 1: After (Post-Capping Clean Terrain) */}
          <div
            style={{
              position: "absolute",
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
              backgroundImage: "url('/mangystau_satellite.jpg')",
              backgroundSize: "cover",
              backgroundPosition: "center",
            }}
          >
            <div
              style={{
                position: "absolute",
                top: "20px",
                right: "20px",
                background: "rgba(3, 7, 18, 0.85)",
                padding: "8px 16px",
                borderRadius: "8px",
                border: "1px solid var(--border-emerald)",
                fontFamily: "var(--font-mono)",
                fontSize: "12px",
                color: "var(--accent-emerald)",
              }}
            >
              POST-INTERVENTION: 2023-12-25 (CAPPED)
            </div>
          </div>

          {/* Layer 2: Before (Active Methane Plume Heatmap Clip) */}
          <div
            style={{
              position: "absolute",
              top: 0,
              left: 0,
              bottom: 0,
              width: `${sliderPosition}%`,
              backgroundImage: "url('/methane_infrared_spectroscopy.jpg')",
              backgroundSize: "cover",
              backgroundPosition: "left center",
              borderRight: "2px solid #FFFFFF",
              boxShadow: "4px 0 20px rgba(0,0,0,0.6)",
              overflow: "hidden",
            }}
          >
            <div
              style={{
                position: "absolute",
                top: "20px",
                left: "20px",
                background: "rgba(3, 7, 18, 0.85)",
                padding: "8px 16px",
                borderRadius: "8px",
                border: "1px solid var(--border-subtle)",
                fontFamily: "var(--font-mono)",
                fontSize: "12px",
                color: "var(--accent-amber)",
                whiteSpace: "nowrap",
              }}
            >
              PRE-INTERVENTION: 2023-06-25 (+248 ppb)
            </div>
          </div>

          {/* Slider Handle */}
          <div
            style={{
              position: "absolute",
              top: "50%",
              left: `${sliderPosition}%`,
              transform: "translate(-50%, -50%)",
              width: "36px",
              height: "36px",
              borderRadius: "50%",
              background: "#FFFFFF",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              boxShadow: "0 0 15px rgba(0, 0, 0, 0.7)",
              pointerEvents: "none",
              color: "#030712",
              fontSize: "14px",
              fontWeight: 700,
            }}
          >
            ⇄
          </div>
        </div>
      </div>

      {/* The Crucial Distinction Ladder */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: "16px" }}>
        {[
          {
            title: "1. Action Reported",
            desc: "Facility operator logs repair ticket or flaring valve shutoff.",
            status: "Self-Reported",
            color: "var(--text-muted)",
          },
          {
            title: "2. Action Documented",
            desc: "Certified contractor provides OGI thermal imagery & invoice.",
            status: "Field Logged",
            color: "var(--accent-amber)",
          },
          {
            title: "3. Re-Observation Clear",
            desc: "Weather-suitable satellite pass inspects coordinates.",
            status: "In Orbit",
            color: "var(--accent-cyan)",
          },
          {
            title: "4. Outcome Verified",
            desc: "Zero detectable methane enhancement across 4 independent passes.",
            status: "100% Confirmed",
            color: "var(--accent-emerald)",
          },
        ].map((item, idx) => (
          <div key={idx} className="glass-card" style={{ padding: "20px" }}>
            <div style={{ fontSize: "11px", fontFamily: "var(--font-mono)", color: item.color, marginBottom: "6px" }}>
              STAGE {idx + 1}
            </div>
            <h4 style={{ fontSize: "15px", fontWeight: 600, color: "#FFFFFF", marginBottom: "8px" }}>
              {item.title}
            </h4>
            <p style={{ fontSize: "12px", color: "var(--text-secondary)", lineHeight: "1.6", marginBottom: "12px" }}>
              {item.desc}
            </p>
            <span className="badge-pill" style={{ borderColor: item.color, color: item.color, fontSize: "10px" }}>
              {item.status}
            </span>
          </div>
        ))}
      </div>
    </section>
  );
};
