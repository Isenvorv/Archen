import React from "react";
import { useArchenStore } from "./state/useArchenStore";
import { PlanetaryStage } from "./components/PlanetaryStage";
import { TopTelemetryHeader } from "./components/TopTelemetryHeader";
import { StoryRailPanel } from "./components/StoryRailPanel";
import { ForensicInspectorDrawer } from "./components/ForensicInspectorDrawer";
import { BottomTimeScrubber } from "./components/BottomTimeScrubber";

export const App: React.FC = () => {
  const {
    selectedSatellite,
    selectedInvestigation,
    cameraMode,
    timeWarpSpeed,
    falsificationLens,
    selectSatellite,
    selectInvestigation,
    setAltitude,
  } = useArchenStore();

  return (
    <div style={{ position: "relative", width: "100vw", height: "100vh", overflow: "hidden" }}>
      {/* 1. Underlying 3D Planetary Telemetry Engine (NASA Eyes Standard) */}
      <PlanetaryStage
        selectedSat={selectedSatellite}
        selectedInvestigation={selectedInvestigation}
        cameraMode={cameraMode}
        timeWarp={timeWarpSpeed}
        falsificationLens={falsificationLens}
        onSelectSatellite={selectSatellite}
        onSelectInvestigation={selectInvestigation}
        onAltitudeChange={setAltitude}
      />

      {/* 2. Top Tactical Telemetry Header */}
      <TopTelemetryHeader />

      {/* 3. Left Floating Mission Story Rail (5 Operational Stages) */}
      <StoryRailPanel />

      {/* 4. Right Floating Forensic Inspector Drawer */}
      <ForensicInspectorDrawer />

      {/* 5. Bottom Time Scrubber & Provenance Strip */}
      <BottomTimeScrubber />
    </div>
  );
};

export default App;
