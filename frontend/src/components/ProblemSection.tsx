import React from "react";
import { IconAlertTriangle, IconShieldCheck, IconActivity } from "./Icons";

export const ProblemSection: React.FC = () => {
  return (
    <section id="problem" className="content-section" style={{ borderTop: "1px solid var(--border-subtle)" }}>
      <div className="section-badge">
        <span className="badge-pill badge-amber">The Monitoring Crisis</span>
      </div>

      <h2 className="section-title">
        Methane drives 30% of global warming.<br />
        Yet 90% of satellite alerts are false alarms.
      </h2>

      <p className="section-subtitle">
        Current orbital monitoring is paralyzed between noisy false positives and slow, disconnected reporting pipelines that never reach the field.
      </p>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(320px, 1fr))", gap: "24px" }}>
        {/* Card 1 */}
        <div className="glass-card" style={{ padding: "32px" }}>
          <div style={{ width: "44px", height: "44px", borderRadius: "10px", background: "rgba(244, 63, 94, 0.15)", display: "flex", alignItems: "center", justifyContent: "center", marginBottom: "20px", color: "var(--accent-rose)" }}>
            <IconAlertTriangle className="w-6 h-6" />
          </div>
          <h3 style={{ fontSize: "18px", fontWeight: 600, color: "#FFFFFF", marginBottom: "12px" }}>
            The Surface False Alarm Bottleneck
          </h3>
          <p style={{ fontSize: "14px", color: "var(--text-secondary)", lineHeight: "1.6" }}>
            Solar flare glint on water, dry salt flats, and steep terrain shadows produce spectral signatures virtually indistinguishable from methane in raw shortwave infrared (SWIR). Out of 50 orbital flags, only 3–5 survive rigorous physics verification.
          </p>
        </div>

        {/* Card 2 */}
        <div className="glass-card" style={{ padding: "32px" }}>
          <div style={{ width: "44px", height: "44px", borderRadius: "10px", background: "rgba(245, 158, 11, 0.15)", display: "flex", alignItems: "center", justifyContent: "center", marginBottom: "20px", color: "var(--accent-amber)" }}>
            <IconActivity className="w-6 h-6" />
          </div>
          <h3 style={{ fontSize: "18px", fontWeight: 600, color: "#FFFFFF", marginBottom: "12px" }}>
            The Downlink & Analysis Delay
          </h3>
          <p style={{ fontSize: "14px", color: "var(--text-secondary)", lineHeight: "1.6" }}>
            Conventional Earth observation downloads gigabyte-scale hyperspectral data cubes to ground stations, followed by days of manual analyst screening. By the time an alert is confirmed, a super-emitter has already vented thousands of tons.
          </p>
        </div>

        {/* Card 3 */}
        <div className="glass-card" style={{ padding: "32px" }}>
          <div style={{ width: "44px", height: "44px", borderRadius: "10px", background: "rgba(16, 185, 129, 0.15)", display: "flex", alignItems: "center", justifyContent: "center", marginBottom: "20px", color: "var(--accent-emerald)" }}>
            <IconShieldCheck className="w-6 h-6" />
          </div>
          <h3 style={{ fontSize: "18px", fontWeight: 600, color: "#FFFFFF", marginBottom: "12px" }}>
            The Action & Custody Void
          </h3>
          <p style={{ fontSize: "14px", color: "var(--text-secondary)", lineHeight: "1.6" }}>
            Finding a plume in space does not answer which company owns the valve, whether wind conditions support the interpretation, or what evidence proves it. Archen closes this gap with court-ready, tamper-evident evidence packets.
          </p>
        </div>
      </div>
    </section>
  );
};
