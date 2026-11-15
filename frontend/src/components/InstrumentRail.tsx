interface Props {
  view: "operations" | "scenarios" | "feed";
  setView: (v: "operations" | "scenarios" | "feed") => void;
  status: "live" | "offline";
  utc: Date;
}

export default function InstrumentRail({ view, setView, status, utc }: Props) {
  const dot = status === "live" ? "" : "off";
  const label =
    status === "live"
      ? `orbit feed — ${utc.toISOString().slice(11, 19)} UTC`
      : "API offline (demo mode)";

  return (
    <div className="rail">
      <div className="logo">
        ARCHEN <small>LIVE</small>
      </div>
      <div style={{ fontSize: "0.75rem", color: "var(--ink-faint)", maxWidth: 360, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
        Verifiable methane intelligence from Earth observation
      </div>
      <div className="spacer" />
      <nav aria-label="views">
        <button
          className={view === "operations" ? "active" : ""}
          onClick={() => setView("operations")}
        >
          EARTH OPERATIONS
        </button>
        <button
          className={view === "scenarios" ? "active" : ""}
          onClick={() => setView("scenarios")}
        >
          SCENARIOS
        </button>
        <button
          className={view === "feed" ? "active" : ""}
          onClick={() => setView("feed")}
        >
          LIVE FEED
        </button>
      </nav>
      <span className="chip">
        <span className={`dot ${dot}`} />
        {label}
      </span>
    </div>
  );
}
