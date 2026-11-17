import React from "react";
import { PassPhase } from "./InstrumentCanvas";

interface TextStageProps {
  phase: PassPhase;
  currentBeat?: number;
  onOpenPlate: () => void;
  onNextBeat: () => void;
}

export const TextStage: React.FC<TextStageProps> = ({
  phase,
  onOpenPlate,
  onNextBeat,
}) => {
  // Section 2.8: One text block per screen, at most 28 words.
  // Section 8: Scan reveals.

  if (phase === "COLD_OPEN_LIMB") {
    return null;
  }

  if (phase === "COLD_OPEN_NADIR" || phase === "COLD_OPEN_SWATH") {
    return (
      <div className="text-stage">
        <h1 className="headline-text scan-reveal">
          From orbit, a leak is a smudge. Archen makes it evidence.
        </h1>
        <p className="sub-text">
          Sentinel-5P orbit track descending over Mangystau, Kazakhstan.
        </p>
      </div>
    );
  }

  if (phase === "THE_HOLD") {
    return (
      <div className="text-stage">
        <h1 className="headline-text scan-reveal" style={{ fontSize: "28px" }}>
          Target locked. Footprint 29481-12.
        </h1>
        <p className="sub-text">
          Column enhancement anomaly exceeds 5.8σ local background.
        </p>
      </div>
    );
  }

  if (phase.startsWith("DESCENT_")) {
    const levelNames: Record<string, string> = {
      DESCENT_L1: "Level 1: 5.5 × 7 km TROPOMI footprint",
      DESCENT_L2: "Level 2: 1 km terrain mosaic",
      DESCENT_L3: "Level 3: 250 m field patterns",
      DESCENT_L4: "Level 4: 60 m wellpad infrastructure",
      DESCENT_L5: "Level 5: 20 m Sentinel-2 square pixels",
    };
    return (
      <div className="text-stage">
        <div style={{ fontFamily: "var(--font-mono)", fontSize: "11px", color: "var(--instrument)", marginBottom: "8px" }}>
          {levelNames[phase] || "Resolving..."}
        </div>
        <h2 className="headline-text scan-reveal" style={{ fontSize: "24px" }}>
          Snapping to finer geometry.
        </h2>
      </div>
    );
  }

  if (phase === "GROUND_HOLD") {
    return (
      <div className="text-stage">
        <h1 className="headline-text scan-reveal">
          This is what the evidence looks like. Now try to prove it wrong.
        </h1>
        <div style={{ marginTop: "20px" }}>
          <button className="instrument-action" onClick={onNextBeat}>
            Begin Challenge Stage [➔]
          </button>
        </div>
      </div>
    );
  }

  if (phase === "BEAT_CHALLENGE") {
    return (
      <div className="text-stage">
        <div style={{ fontFamily: "var(--font-mono)", fontSize: "11px", color: "var(--instrument)", marginBottom: "8px" }}>
          STAGE 1 // CHALLENGE
        </div>
        <h1 className="headline-text scan-reveal">
          Move the wind. Move the background. Does it survive?
        </h1>
        <p className="sub-text">
          Tested against ±35° wind deviation and three alternative local background boxes. Plume holds.
        </p>
        <div style={{ marginTop: "20px" }}>
          <button className="instrument-action" onClick={onNextBeat}>
            Next Stage: Claim [➔]
          </button>
        </div>
      </div>
    );
  }

  if (phase === "BEAT_CLAIM") {
    return (
      <div className="text-stage">
        <div style={{ fontFamily: "var(--font-mono)", fontSize: "11px", color: "var(--instrument)", marginBottom: "8px" }}>
          STAGE 2 // CLAIM LADDER
        </div>
        <h1 className="headline-text scan-reveal">
          The strongest claim the evidence supports.
        </h1>
        <p className="sub-text">
          Point-Source Confirmed. Flux: 3,082 kg/h. Facility: Exploration Well #303.
        </p>
        <div style={{ marginTop: "20px" }}>
          <button className="instrument-action" onClick={onNextBeat}>
            Next Stage: Verify [➔]
          </button>
        </div>
      </div>
    );
  }

  if (phase === "BEAT_VERIFY") {
    return (
      <div className="text-stage">
        <div style={{ fontFamily: "var(--font-mono)", fontSize: "11px", color: "var(--instrument)", marginBottom: "8px" }}>
          STAGE 3 // ACT & VERIFY
        </div>
        <h1 className="headline-text scan-reveal">
          Not detected in 4 suitable observations. This does not show why.
        </h1>
        <p className="sub-text">
          Well capped 2023-12-25. Subsequent passes verify emission cessation.
        </p>
        <div style={{ marginTop: "24px" }}>
          <button className="instrument-action active" onClick={onOpenPlate}>
            Open the evidence
          </button>
        </div>
      </div>
    );
  }

  return null;
};
