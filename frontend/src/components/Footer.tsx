import React from "react";
import { IconGlobe, IconShieldCheck } from "./Icons";

export const Footer: React.FC = () => {
  return (
    <footer style={{ borderTop: "1px solid var(--border-subtle)", background: "rgba(3, 7, 18, 0.95)", padding: "60px 5vw 40px" }}>
      <div style={{ maxWidth: "1320px", margin: "0 auto", display: "grid", gridTemplateColumns: "1.5fr repeat(3, 1fr)", gap: "40px", marginBottom: "40px" }}>
        <div>
          <div style={{ display: "flex", alignItems: "center", gap: "10px", marginBottom: "16px" }}>
            <IconGlobe className="w-5 h-5 text-emerald-400" />
            <span style={{ fontSize: "14px", fontWeight: 700, letterSpacing: "0.2em", color: "#FFFFFF" }}>
              ARCHEN LIVE
            </span>
          </div>
          <p style={{ fontSize: "13px", color: "var(--text-secondary)", lineHeight: "1.6", maxWidth: "360px", marginBottom: "16px" }}>
            A living planetary climate intelligence platform that discovers methane emissions from orbit, challenges the evidence, and coordinates measurable real-world response.
          </p>
          <div style={{ display: "flex", alignItems: "center", gap: "6px", fontSize: "11px", color: "var(--accent-emerald)", fontFamily: "var(--font-mono)" }}>
            <IconShieldCheck className="w-4 h-4" />
            <span>Cryptographic SHA-256 Provenance Guaranteed</span>
          </div>
        </div>

        <div>
          <h4 style={{ fontSize: "12px", fontFamily: "var(--font-mono)", color: "var(--text-muted)", textTransform: "uppercase", letterSpacing: "0.1em", marginBottom: "16px" }}>
            Platform Layers
          </h4>
          <ul style={{ listStyle: "none", display: "flex", flexDirection: "column", gap: "10px", fontSize: "13px" }}>
            <li><a href="#hero" style={{ color: "var(--text-secondary)", textDecoration: "none" }}>Living Earth Hero</a></li>
            <li><a href="#journey" style={{ color: "var(--text-secondary)", textDecoration: "none" }}>5-Stage Journey</a></li>
            <li><a href="#science" style={{ color: "var(--text-secondary)", textDecoration: "none" }}>Scientific Engine</a></li>
            <li><a href="#action" style={{ color: "var(--text-secondary)", textDecoration: "none" }}>Mitigation Workflow</a></li>
          </ul>
        </div>

        <div>
          <h4 style={{ fontSize: "12px", fontFamily: "var(--font-mono)", color: "var(--text-muted)", textTransform: "uppercase", letterSpacing: "0.1em", marginBottom: "16px" }}>
            Satellite Feeds
          </h4>
          <ul style={{ listStyle: "none", display: "flex", flexDirection: "column", gap: "10px", fontSize: "13px", color: "var(--text-secondary)" }}>
            <li>Copernicus Sentinel-5P (TROPOMI)</li>
            <li>Copernicus Sentinel-2 (MSI)</li>
            <li>NASA EMIT (ISS Hyperspectral)</li>
            <li>ECMWF ERA5 Wind Reanalysis</li>
          </ul>
        </div>

        <div>
          <h4 style={{ fontSize: "12px", fontFamily: "var(--font-mono)", color: "var(--text-muted)", textTransform: "uppercase", letterSpacing: "0.1em", marginBottom: "16px" }}>
            Scientific Precepts
          </h4>
          <p style={{ fontSize: "12px", color: "var(--text-muted)", lineHeight: "1.6" }}>
            Non-detection is not mitigation without subsequent suitable observation. No automatic facility attribution without legal and physical boundaries.
          </p>
        </div>
      </div>

      <div style={{ maxWidth: "1320px", margin: "0 auto", borderTop: "1px solid var(--border-subtle)", paddingTop: "24px", display: "flex", justifyContent: "space-between", alignItems: "center", fontSize: "12px", color: "var(--text-muted)", flexWrap: "wrap", gap: "12px" }}>
        <div>
          © 2026 Archen Live. Verified Planetary Climate Intelligence.
        </div>
        <div style={{ fontFamily: "var(--font-mono)" }}>
          LAT: 45.2412° N · LON: 54.1208° E · STATUS: 100% OPERATIONAL
        </div>
      </div>
    </footer>
  );
};
