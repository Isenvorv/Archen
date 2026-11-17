import React from "react";
import { PassPhase } from "./InstrumentCanvas";

interface AltimeterTimeRulerProps {
  phase: PassPhase;
  altitudeKm: number;
  currentBeat: number; // 0: Challenge, 1: Claim, 2: Act & Verify, 3: Close
  onSelectBeat?: (beat: number) => void;
}

export const AltimeterTimeRuler: React.FC<AltimeterTimeRulerProps> = ({
  phase,
  altitudeKm,
  currentBeat,
  onSelectBeat,
}) => {
  const isTimeMode = phase.startsWith("BEAT_") || phase === "GROUND_HOLD";

  // Altitude milestones (Sentinel-5P orbit down to 2.1 km Sentinel-2 ground view)
  const altitudeMilestones = [
    { label: "824 km", alt: 824 },
    { label: "410 km", alt: 410 },
    { label: "105 km", alt: 105 },
    { label: "18 km", alt: 18 },
    { label: "2.1 km", alt: 2.1 },
  ];

  // Real timeline dates for the Buzachi Neft blowout event with state glyphs (Section 2.3)
  const timelineDates = [
    { date: "2023-06-09", glyph: "■", state: "Blowout detected" },
    { date: "2023-06-25", glyph: "■", state: "TROPOMI Spine" },
    { date: "2023-08-14", glyph: "■", state: "Active plume" },
    { date: "2023-10-18", glyph: "□", state: "Cloud gap / clean" },
    { date: "2023-12-25", glyph: "□", state: "Capped / not detected" },
  ];

  return (
    <div className="altimeter-container">
      {!isTimeMode ? (
        // ALTIMETER RULER MODE (Section 6 & 7.1)
        <>
          <div style={{ marginBottom: "12px", letterSpacing: "0.08em" }}>
            <span style={{ color: "var(--ink-2)", fontSize: "9px" }}>SENSOR ALT</span>
            <div style={{ color: "var(--instrument)", fontSize: "12px", fontWeight: 400 }}>
              {altitudeKm.toFixed(1)} km
            </div>
          </div>

          <div className="altimeter-track">
            {altitudeMilestones.map((m, idx) => {
              const topPercent = (idx / (altitudeMilestones.length - 1)) * 95;
              const isPassed = altitudeKm <= m.alt;
              return (
                <div
                  key={m.label}
                  className={`altimeter-tick ${idx % 2 === 0 ? "major" : ""}`}
                  style={{ top: `${topPercent}%` }}
                >
                  <span
                    style={{
                      position: "absolute",
                      left: "14px",
                      top: "-5px",
                      fontSize: "9px",
                      color: isPassed ? "var(--instrument)" : "var(--hairline)",
                      whiteSpace: "nowrap",
                    }}
                  >
                    {m.label}
                  </span>
                </div>
              );
            })}

            {/* Current Altitude Indicator Needle */}
            <div
              className="altimeter-marker"
              style={{
                top: `${Math.min(95, Math.max(0, ((824 - altitudeKm) / (824 - 2.1)) * 95))}%`,
              }}
            >
              <span className="altimeter-label">{altitudeKm.toFixed(0)}</span>
            </div>
          </div>

          <div style={{ marginTop: "12px", color: "var(--hairline)", fontSize: "9px" }}>
            S5P · TROPOMI
          </div>
        </>
      ) : (
        // TIME AXIS MODE (Section 6 & 9.5: Altimeter rotates 90° into time axis)
        <>
          <div style={{ marginBottom: "12px", letterSpacing: "0.08em" }}>
            <span style={{ color: "var(--ink-2)", fontSize: "9px" }}>STAGE RAIL</span>
            <div style={{ color: "var(--ink)", fontSize: "11px", fontWeight: 400 }}>
              {["CHALLENGE", "CLAIM", "VERIFY", "RECORD"][currentBeat] || "GROUND"}
            </div>
          </div>

          <div className="altimeter-track">
            {timelineDates.map((item, idx) => {
              const topPercent = (idx / (timelineDates.length - 1)) * 95;
              const isCurrent = idx === currentBeat;
              return (
                <div
                  key={item.date}
                  className="altimeter-tick major"
                  style={{
                    top: `${topPercent}%`,
                    cursor: "pointer",
                    backgroundColor: isCurrent ? "var(--instrument)" : "var(--hairline)",
                  }}
                  onClick={() => onSelectBeat && onSelectBeat(idx)}
                >
                  <span
                    style={{
                      position: "absolute",
                      left: "16px",
                      top: "-6px",
                      fontSize: "10px",
                      color: isCurrent ? "var(--ink)" : "var(--ink-2)",
                      display: "flex",
                      alignItems: "center",
                      gap: "6px",
                      whiteSpace: "nowrap",
                    }}
                  >
                    <span style={{ color: "var(--instrument)" }}>{item.glyph}</span>
                    <span>{item.date}</span>
                  </span>
                </div>
              );
            })}
          </div>

          <div style={{ marginTop: "12px", color: "var(--hairline)", fontSize: "9px" }}>
            ACQUISITION AXIS
          </div>
        </>
      )}
    </div>
  );
};
