import { useEffect, useState } from "react";
import InstrumentRail from "./components/InstrumentRail";
import EarthOperationsGlobe from "./components/EarthOperationsGlobe";
import ScenarioStage from "./components/ScenarioStage";
import DetectionsFeed from "./components/DetectionsFeed";

export default function App() {
  const [view, setView] = useState<"operations" | "scenarios" | "feed">("operations");
  const [utc, setUtc] = useState(new Date());
  const [status, setStatus] = useState<"live" | "offline">("live");

  useEffect(() => {
    const t = setInterval(() => setUtc(new Date()), 1000);
    return () => clearInterval(t);
  }, []);

  useEffect(() => {
    // Health check ping to backend
    fetch("http://localhost:8000/health")
      .then((res) => (res.ok ? setStatus("live") : setStatus("offline")))
      .catch(() => setStatus("offline"));
  }, []);

  return (
    <div className="app">
      <InstrumentRail view={view} setView={setView} status={status} utc={utc} />

      <main style={{ padding: 20, flex: 1, display: "flex", flexDirection: "column" }}>
        {view === "operations" && <EarthOperationsGlobe />}
        {view === "scenarios" && <ScenarioStage />}
        {view === "feed" && <DetectionsFeed />}
      </main>
    </div>
  );
}
