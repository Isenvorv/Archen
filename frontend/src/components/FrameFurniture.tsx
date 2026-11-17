import React from "react";

interface FrameFurnitureProps {
  currentLat: number;
  currentLon: number;
  reticlePos?: { x: number; y: number; visible: boolean };
  onOpenPlate: () => void;
  isPlateOpen: boolean;
  provenanceHash?: string;
  acquisitionTime?: string;
}

export const FrameFurniture: React.FC<FrameFurnitureProps> = ({
  currentLat,
  currentLon,
  reticlePos,
  onOpenPlate,
  isPlateOpen,
  provenanceHash = "7f8a9b1c",
  acquisitionTime = "2023-06-25T08:14:02Z",
}) => {
  return (
    <>
      {/* 1. Real Graticule on Margins (Section 6) */}
      <div className="graticule-margin graticule-top">
        <span className="tick-mark">50.00° E</span>
        <span className="tick-mark active">{currentLon.toFixed(2)}° E</span>
        <span className="tick-mark">58.00° E</span>
      </div>

      <div className="graticule-margin graticule-left">
        <span className="tick-mark">48.00° N</span>
        <span className="tick-mark active">{currentLat.toFixed(2)}° N</span>
        <span className="tick-mark">42.00° N</span>
      </div>

      <div className="graticule-margin graticule-bottom">
        <span className="tick-mark">50.00° E</span>
        <span className="tick-mark active">{currentLon.toFixed(2)}° E</span>
        <span className="tick-mark">58.00° E</span>
      </div>

      <div className="graticule-margin graticule-right">
        <span className="tick-mark">48.00° N</span>
        <span className="tick-mark active">{currentLat.toFixed(2)}° N</span>
        <span className="tick-mark">42.00° N</span>
      </div>

      {/* 2. Top Header Furniture */}
      <header className="instrument-header">
        <div className="wordmark">ARCHEN</div>
        <div className="status-strip">
          <span>Replay · 2023-06-25</span>
          <span style={{ color: "var(--hairline)" }}>|</span>
          <span>Mangystau Blowout</span>
          <button
            className={`instrument-action ${isPlateOpen ? "active" : ""}`}
            onClick={onOpenPlate}
            aria-label="Toggle Evidence Plate"
          >
            {isPlateOpen ? "Hide Plate" : "Evidence Plate"}
          </button>
        </div>
      </header>

      {/* 3. Reticle Registration Marks (Section 7.3: Used once at lock-on, zero pulse) */}
      {reticlePos && reticlePos.visible && (
        <div
          className="reticle-box"
          style={{
            left: `${reticlePos.x - 30}px`,
            top: `${reticlePos.y - 30}px`,
            width: "60px",
            height: "60px",
          }}
        >
          <div className="reticle-corner reticle-tl" />
          <div className="reticle-corner reticle-tr" />
          <div className="reticle-corner reticle-bl" />
          <div className="reticle-corner reticle-br" />
        </div>
      )}

      {/* 4. Provenance Line (Section 2.5: Always visible when data is on screen) */}
      <footer className="provenance-line">
        <div>
          <span>S5P-NRTI</span>
          <span style={{ margin: "0 8px", color: "var(--hairline)" }}>·</span>
          <span>ORB 29481</span>
          <span style={{ margin: "0 8px", color: "var(--hairline)" }}>·</span>
          <span>L2__CH4___ 02.04.01</span>
          <span style={{ margin: "0 8px", color: "var(--hairline)" }}>·</span>
          <span>{acquisitionTime}</span>
        </div>
        <div>
          <span style={{ color: "var(--ink-2)", marginRight: "6px" }}>HASH:</span>
          <span className="provenance-signature">{provenanceHash}</span>
        </div>
      </footer>
    </>
  );
};
