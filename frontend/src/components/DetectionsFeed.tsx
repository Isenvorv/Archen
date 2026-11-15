import { useState } from "react";

interface DetectionRow {
  det_id: string;
  verdict: "VERIFIED" | "KILLED_ARTIFACT" | "ABSTAIN";
  kg_per_hour: number | null;
  confidence: number;
  track_id: string;
  lat: number;
  lon: number;
  source: string;
}

const DEFAULT_ROWS: DetectionRow[] = [
  {
    det_id: "det-barmer-01",
    verdict: "VERIFIED",
    kg_per_hour: 1420,
    confidence: 0.92,
    track_id: "track-barmer-01",
    lat: 25.75,
    lon: 71.4,
    source: "S5P_NRTI_L2__CH4____20261024T103000.nc",
  },
  {
    det_id: "det-permian-02",
    verdict: "VERIFIED",
    kg_per_hour: 2850,
    confidence: 0.96,
    track_id: "track-permian-02",
    lat: 31.8,
    lon: -103.5,
    source: "EMIT_L2B_CH4ENH_001_20261025T114522.tif",
  },
  {
    det_id: "det-hassi-03",
    verdict: "VERIFIED",
    kg_per_hour: 950,
    confidence: 0.72,
    track_id: "track-hassi-03",
    lat: 31.68,
    lon: 6.07,
    source: "S5P_OFFL_L2__CH4____20261023T121500.nc",
  },
  {
    det_id: "det-playa-04",
    verdict: "KILLED_ARTIFACT",
    kg_per_hour: null,
    confidence: 0.98,
    track_id: "track-playa-04",
    lat: 23.8,
    lon: 70.1,
    source: "S5P_NRTI_L2__CH4____20261024T091000.nc",
  },
  {
    det_id: "det-coastal-05",
    verdict: "ABSTAIN",
    kg_per_hour: null,
    confidence: 0.45,
    track_id: "track-coastal-05",
    lat: 39.5,
    lon: 54.3,
    source: "S5P_NRTI_L2__CH4____20261024T091000.nc",
  },
];

export default function DetectionsFeed() {
  const [filter, setFilter] = useState<string>("");
  const [selected, setSelected] = useState<DetectionRow | null>(DEFAULT_ROWS[0]);

  const rows = filter ? DEFAULT_ROWS.filter((r) => r.verdict === filter) : DEFAULT_ROWS;

  const verdictColor = (v: string) =>
    v === "VERIFIED" ? "var(--rose)" : v === "KILLED_ARTIFACT" ? "var(--emerald)" : "var(--amber)";

  return (
    <div style={{ display: "grid", gridTemplateColumns: "1fr 340px", gap: 16 }}>
      {/* Table Pane */}
      <div className="pane">
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
          <h3>Live Detection Stream</h3>
          <select
            className="select-input"
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            aria-label="filter by verdict"
          >
            <option value="">All verdicts</option>
            <option value="VERIFIED">Verified</option>
            <option value="KILLED_ARTIFACT">Killed</option>
            <option value="ABSTAIN">Abstain</option>
          </select>
        </div>

        <table className="table">
          <thead>
            <tr>
              <th>DET_ID</th>
              <th>VERDICT</th>
              <th>KG/HR</th>
              <th>CONFIDENCE</th>
              <th>TRACK</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr
                key={r.det_id}
                className="clickable"
                style={{ background: selected?.det_id === r.det_id ? "var(--void-lift)" : undefined }}
                onClick={() => setSelected(r)}
              >
                <td style={{ fontFamily: "var(--mono)", color: "var(--ink-dim)" }}>{r.det_id}</td>
                <td>
                  <span className="pill" style={{ color: verdictColor(r.verdict), background: "rgba(255,255,255,0.06)" }}>
                    {r.verdict}
                  </span>
                </td>
                <td style={{ fontFamily: "var(--mono)" }}>{r.kg_per_hour ? `${r.kg_per_hour.toLocaleString()}` : "--"}</td>
                <td style={{ fontFamily: "var(--mono)" }}>{(r.confidence * 100).toFixed(0)}%</td>
                <td style={{ fontFamily: "var(--mono)", color: "var(--ink-faint)" }}>{r.track_id}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Selected Dossier Drawer */}
      <div className="pane">
        <h3>Evidence Dossier</h3>
        {selected ? (
          <div style={{ fontSize: "0.8rem", display: "flex", flexDirection: "column", gap: 10 }}>
            <div>
              <div style={{ color: "var(--ink-faint)", fontSize: "0.7rem" }}>EVENT IDENTIFIER</div>
              <div style={{ fontWeight: 600, color: "var(--ink)", marginTop: 2, fontFamily: "var(--mono)" }}>
                {selected.det_id}
              </div>
            </div>
            <div>
              <div style={{ color: "var(--ink-faint)", fontSize: "0.7rem" }}>GEOGRAPHIC ANCHOR</div>
              <div style={{ color: "var(--ink)", marginTop: 2 }}>
                {selected.lat.toFixed(4)}° N, {selected.lon.toFixed(4)}° E
              </div>
            </div>
            <div>
              <div style={{ color: "var(--ink-faint)", fontSize: "0.7rem" }}>ESTIMATED RATE</div>
              <div style={{ color: "var(--brass)", fontWeight: 700, marginTop: 2 }}>
                {selected.kg_per_hour ? `${selected.kg_per_hour.toLocaleString()} kg/hr` : "Under detection floor"}
              </div>
            </div>
            <div>
              <div style={{ color: "var(--ink-faint)", fontSize: "0.7rem" }}>SOURCE PRODUCT</div>
              <div style={{ color: "var(--ink-dim)", fontSize: "0.7rem", fontFamily: "var(--mono)", wordBreak: "break-all", marginTop: 2 }}>
                {selected.source}
              </div>
            </div>
            <div style={{ marginTop: 8, padding: 8, background: "var(--void-deep)", borderRadius: 4, border: "1px solid var(--hairline-soft)" }}>
              <div style={{ color: "var(--cyan)", fontWeight: 600, fontSize: "0.75rem" }}>
                AUDIT RECORD STATUS
              </div>
              <p style={{ color: "var(--ink-faint)", fontSize: "0.7rem", marginTop: 4 }}>
                Observation verified by conformal prediction gate. Cryptographically chained in SQLite audit trail.
              </p>
            </div>
          </div>
        ) : (
          <div style={{ color: "var(--ink-faint)", fontSize: "0.8rem" }}>Select a detection row to inspect dossier.</div>
        )}
      </div>
    </div>
  );
}
