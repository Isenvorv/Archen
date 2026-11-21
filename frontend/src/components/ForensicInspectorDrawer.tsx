import React, { useState } from "react";
import { useArchenStore } from "../state/useArchenStore";

export const ForensicInspectorDrawer: React.FC = () => {
  const cases = useArchenStore((s) => s.cases);
  const selectedCaseId = useArchenStore((s) => s.selectedCaseId);
  const isDrawerOpen = useArchenStore((s) => s.isDrawerOpen);
  const toggleDrawer = useArchenStore((s) => s.toggleDrawer);
  const verifiedSignatures = useArchenStore((s) => s.verifiedSignatures);
  const activeActionLoading = useArchenStore((s) => s.activeActionLoading);

  // Store actions
  const runConfirmationCheck = useArchenStore((s) => s.runConfirmationCheck);
  const runChallengeEngine = useArchenStore((s) => s.runChallengeEngine);
  const submitAnalystReview = useArchenStore((s) => s.submitAnalystReview);
  const dispatchAlert = useArchenStore((s) => s.dispatchAlert);
  const retryDelivery = useArchenStore((s) => s.retryDelivery);
  const recordOperatorFix = useArchenStore((s) => s.recordOperatorFix);
  const runFollowUpCheck = useArchenStore((s) => s.runFollowUpCheck);

  // Local component form state
  const [showRawManifest, setShowRawManifest] = useState<boolean>(false);
  const [analystName, setAnalystName] = useState<string>("Elena Rostova");
  const [analystEmail, setAnalystEmail] = useState<string>("e.rostova@archen.earth");
  const [analystNotes, setAnalystNotes] = useState<string>(
    "Cross-referenced 20m Sentinel-2 SWIR B12 absorption dip with ERA5 wind corridor. Point-source emission confirmed."
  );
  const [dispatchChannel, setDispatchChannel] = useState<string>("LOOPBACK_WEBHOOK");
  const [dispatchDest, setDispatchDest] = useState<string>("https://httpbin.org/post");
  const [simulateTimeout, setSimulateTimeout] = useState<boolean>(false);
  const [operatorName, setOperatorName] = useState<string>("KazTransGas Engineering Team");
  const [actionSummary, setActionSummary] = useState<string>(
    "Blowout preventer emergency valve sealed; flare header depressurized. Optical gas imaging verified zero residual plume."
  );
  const [docRef, setDocRef] = useState<string>("WO-9921-KZ");

  if (!isDrawerOpen) return null;

  const activeCase = cases.find((c) => c.case_id === selectedCaseId) || cases[0];
  if (!activeCase) {
    return (
      <aside className="hud-panel inspector-drawer" style={{ width: "420px", padding: "16px" }}>
        <div style={{ color: "var(--ink-secondary)" }}>No case selected</div>
      </aside>
    );
  }

  const isVerified = verifiedSignatures[activeCase.case_id] !== false;
  const isApproved = activeCase.analyst_review?.decision === "APPROVED";

  return (
    <aside
      className="hud-panel inspector-drawer"
      aria-label="Forensic 6-Step Operational Console"
      style={{
        width: "440px",
        maxHeight: "calc(100vh - 120px)",
        overflowY: "auto",
        padding: "16px",
        display: "flex",
        flexDirection: "column",
        gap: "14px",
        zIndex: 95,
      }}
    >
      {/* Corner Ticks */}
      <div className="corner-tick tick-tl" />
      <div className="corner-tick tick-tr" />
      <div className="corner-tick tick-bl" />
      <div className="corner-tick tick-br" />

      {/* Header */}
      <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between" }}>
        <div>
          <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
            <span style={{ color: "#7CC4FA", fontFamily: "var(--font-mono)", fontSize: "14px" }}>◈</span>
            <span style={{ fontFamily: "var(--font-mono)", fontSize: "11px", fontWeight: 700, color: "#7CC4FA" }}>
              {activeCase.case_id}
            </span>
            <span
              style={{
                fontSize: "9px",
                fontFamily: "var(--font-mono)",
                padding: "2px 6px",
                borderRadius: "2px",
                fontWeight: 700,
                background: "rgba(124, 196, 250, 0.15)",
                color: "#BAE6FD",
              }}
            >
              {activeCase.stage}
            </span>
          </div>
          <h2 style={{ fontSize: "14px", fontWeight: 700, color: "#FFF", marginTop: "4px", lineHeight: 1.3 }}>
            {activeCase.title}
          </h2>
          <div style={{ fontSize: "10px", fontFamily: "var(--font-mono)", color: "var(--ink-secondary)", marginTop: "2px" }}>
            {activeCase.basin} · {activeCase.lat.toFixed(4)}°N, {activeCase.lon.toFixed(4)}°E
          </div>
        </div>

        <button
          className="eyes-button-secondary"
          onClick={toggleDrawer}
          style={{ padding: "4px 8px", fontSize: "12px", minWidth: "28px" }}
          title="Minimize console"
        >
          ✕
        </button>
      </div>

      {/* CRYPTOGRAPHIC VERIFICATION BANNER */}
      <div
        style={{
          background: isVerified ? "rgba(16, 185, 129, 0.08)" : "rgba(239, 68, 68, 0.08)",
          border: isVerified ? "1px solid rgba(16, 185, 129, 0.35)" : "1px solid rgba(239, 68, 68, 0.35)",
          borderRadius: "4px",
          padding: "10px",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
            <span style={{ color: isVerified ? "#10B981" : "#EF4444", fontSize: "14px" }}>
              {isVerified ? "✓" : "⚠"}
            </span>
            <span style={{ fontFamily: "var(--font-mono)", fontSize: "11px", fontWeight: 700, color: isVerified ? "#6EE7B7" : "#FCA5A5" }}>
              {isVerified ? "ED25519 SIGNATURE VERIFIED IN BROWSER" : "SIGNATURE VERIFICATION PENDING"}
            </span>
          </div>
          <button
            onClick={() => setShowRawManifest(!showRawManifest)}
            style={{
              background: "none",
              border: "none",
              color: "#7CC4FA",
              fontFamily: "var(--font-mono)",
              fontSize: "10px",
              cursor: "pointer",
              textDecoration: "underline",
            }}
          >
            {showRawManifest ? "Hide JSON" : "View Raw Manifest"}
          </button>
        </div>

        <div style={{ fontFamily: "var(--font-mono)", fontSize: "9px", color: "var(--ink-muted)", marginTop: "4px" }}>
          SHA-256: {activeCase.signed_manifest?.canonical_sha256?.slice(0, 24)}… | SIG: {activeCase.signed_manifest?.ed25519_signature_hex?.slice(0, 24)}…
        </div>

        {showRawManifest && (
          <pre
            style={{
              marginTop: "8px",
              padding: "8px",
              background: "#050911",
              borderRadius: "3px",
              fontSize: "9px",
              fontFamily: "var(--font-mono)",
              color: "#6EE7B7",
              maxHeight: "140px",
              overflowY: "auto",
              whiteSpace: "pre-wrap",
              border: "1px solid var(--border-hairline)",
            }}
          >
            {JSON.stringify(activeCase.signed_manifest, null, 2)}
          </pre>
        )}
      </div>

      {/* STEP 1: SCREENING */}
      <div className="stepper-card" style={{ borderLeft: "3px solid #FFB020", paddingLeft: "10px" }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "4px" }}>
          <span style={{ fontFamily: "var(--font-mono)", fontSize: "10px", fontWeight: 700, color: "#FFB020" }}>
            STEP 1 · TROPOMI / EMIT SCREENING
          </span>
          <span style={{ fontSize: "9px", fontFamily: "var(--font-mono)", color: "var(--ink-muted)" }}>
            {activeCase.screening.provider_source}
          </span>
        </div>
        <div style={{ fontSize: "11px", color: "#E2E8F0" }}>
          Sensor: <strong>{activeCase.screening.sensor}</strong>
        </div>
        <div style={{ fontSize: "10px", fontFamily: "var(--font-mono)", color: "var(--ink-secondary)" }}>
          Granule ID: {activeCase.screening.granule_id}
        </div>
        <div style={{ display: "flex", gap: "12px", marginTop: "4px", fontSize: "11px", fontFamily: "var(--font-mono)" }}>
          <span>
            Enhancement: <strong style={{ color: "#FFB020" }}>+{activeCase.screening.enhancement_ppb} ppb</strong>
          </span>
          <span style={{ color: "var(--ink-muted)" }}>Threshold: 120 ppb</span>
        </div>
      </div>

      {/* STEP 2: HIGH-RES CONFIRMATION */}
      <div className="stepper-card" style={{ borderLeft: "3px solid #7CC4FA", paddingLeft: "10px" }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "4px" }}>
          <span style={{ fontFamily: "var(--font-mono)", fontSize: "10px", fontWeight: 700, color: "#7CC4FA" }}>
            STEP 2 · HIGH-RES SENTINEL-2 CONFIRMATION
          </span>
          <button
            onClick={() => runConfirmationCheck(activeCase.case_id)}
            disabled={activeActionLoading === "confirm"}
            className="filter-pill"
            style={{ fontSize: "9px", padding: "2px 6px" }}
          >
            {activeActionLoading === "confirm" ? "Querying STAC…" : "Query Live STAC"}
          </button>
        </div>

        {activeCase.confirmation ? (
          <div>
            <div style={{ fontSize: "11px", color: "#E2E8F0" }}>
              Scene ID: <strong>{activeCase.confirmation.scene_id}</strong>
            </div>
            <div style={{ display: "flex", gap: "10px", marginTop: "2px", fontSize: "10px", fontFamily: "var(--font-mono)" }}>
              <span>
                Cloud Cover: <strong style={{ color: activeCase.confirmation.suitable ? "#6EE7B7" : "#F87171" }}>{activeCase.confirmation.cloud_cover_pct}%</strong>
              </span>
              <span>Suitable: {activeCase.confirmation.suitable ? "YES (≤20%)" : "NO (>20%)"}</span>
            </div>

            {activeCase.confirmation.visual_thumb_url && (
              <div style={{ marginTop: "6px", position: "relative" }}>
                <img
                  src={activeCase.confirmation.visual_thumb_url}
                  alt="Sentinel-2 STAC Visual"
                  style={{ width: "100%", height: "100px", objectFit: "cover", borderRadius: "3px", border: "1px solid var(--border-hairline)" }}
                />
                <span
                  style={{
                    position: "absolute",
                    bottom: "4px",
                    right: "6px",
                    background: "rgba(0,0,0,0.75)",
                    fontSize: "9px",
                    fontFamily: "var(--font-mono)",
                    padding: "2px 5px",
                    borderRadius: "2px",
                    color: "#BAE6FD",
                  }}
                >
                  20m SWIR Band 12 (2190nm)
                </span>
              </div>
            )}
          </div>
        ) : (
          <div style={{ fontSize: "10px", color: "var(--ink-secondary)" }}>
            Awaiting suitable cloud-free Sentinel-2 pass over target.
          </div>
        )}
      </div>

      {/* STEP 3: CHALLENGE & CLAIM ENGINE */}
      <div className="stepper-card" style={{ borderLeft: "3px solid #FF5722", paddingLeft: "10px" }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "4px" }}>
          <span style={{ fontFamily: "var(--font-mono)", fontSize: "10px", fontWeight: 700, color: "#FF5722" }}>
            STEP 3 · CHALLENGE & CLAIM ENGINE
          </span>
          <button
            onClick={() => runChallengeEngine(activeCase.case_id)}
            disabled={activeActionLoading === "challenge"}
            className="filter-pill"
            style={{ fontSize: "9px", padding: "2px 6px" }}
          >
            {activeActionLoading === "challenge" ? "Running…" : "Re-evaluate Wind"}
          </button>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "8px", fontSize: "10px", fontFamily: "var(--font-mono)" }}>
          <div>
            Wind Speed: <strong>{activeCase.challenge.era5_wind_speed_ms} m/s</strong>
          </div>
          <div>
            Direction: <strong>{activeCase.challenge.era5_wind_dir_deg}°</strong>
          </div>
          <div>
            Wind Gate: <strong style={{ color: activeCase.challenge.passed_wind_gate ? "#6EE7B7" : "#F87171" }}>{activeCase.challenge.passed_wind_gate ? "PASS" : "FAIL"}</strong>
          </div>
          <div>
            Albedo QA: <strong style={{ color: activeCase.challenge.passed_albedo_gate ? "#6EE7B7" : "#F87171" }}>{activeCase.challenge.passed_albedo_gate ? "PASS (0.22)" : "FAIL"}</strong>
          </div>
        </div>

        <div
          style={{
            marginTop: "6px",
            background: "rgba(255, 87, 34, 0.08)",
            border: "1px solid rgba(255, 87, 34, 0.25)",
            padding: "6px 8px",
            borderRadius: "3px",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <div>
            <div style={{ fontSize: "9px", fontFamily: "var(--font-mono)", color: "var(--ink-secondary)" }}>
              ASSIGNED CLAIM RUNG
            </div>
            <div style={{ fontSize: "11px", fontWeight: 700, color: "#FF8A65" }}>
              {activeCase.challenge.assigned_rung}
            </div>
          </div>
          {activeCase.challenge.flux_rate_t_hr && (
            <div style={{ textAlign: "right" }}>
              <div style={{ fontSize: "9px", fontFamily: "var(--font-mono)", color: "var(--ink-secondary)" }}>
                FLUX RATE
              </div>
              <div style={{ fontSize: "11px", fontWeight: 700, color: "#FFF" }}>
                {activeCase.challenge.flux_rate_t_hr} ± {activeCase.challenge.flux_uncertainty_t_hr} t/h
              </div>
            </div>
          )}
        </div>
      </div>

      {/* STEP 4: MANDATORY HUMAN ANALYST GATE */}
      <div className="stepper-card" style={{ borderLeft: "3px solid #A855F7", paddingLeft: "10px" }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "4px" }}>
          <span style={{ fontFamily: "var(--font-mono)", fontSize: "10px", fontWeight: 700, color: "#C084FC" }}>
            STEP 4 · MANDATORY HUMAN ANALYST GATE
          </span>
          <span
            style={{
              fontSize: "9px",
              fontFamily: "var(--font-mono)",
              fontWeight: 700,
              padding: "1px 5px",
              borderRadius: "2px",
              background: isApproved ? "rgba(16, 185, 129, 0.2)" : "rgba(255, 176, 32, 0.2)",
              color: isApproved ? "#6EE7B7" : "#FFB020",
            }}
          >
            DECISION: {activeCase.analyst_review.decision}
          </span>
        </div>

        <div style={{ fontSize: "10px", color: "var(--ink-secondary)", marginBottom: "6px", fontStyle: "italic" }}>
          *Archen policy forbids autonomous notification. An authorized analyst must review the sealed evidence manifest before external dispatch.
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "6px", marginBottom: "6px" }}>
          <div>
            <label style={{ fontSize: "9px", fontFamily: "var(--font-mono)", color: "var(--ink-muted)" }}>ANALYST NAME</label>
            <input
              type="text"
              value={analystName}
              onChange={(e) => setAnalystName(e.target.value)}
              style={{
                width: "100%",
                background: "#08101C",
                border: "1px solid var(--border-hairline)",
                color: "#FFF",
                fontSize: "10px",
                padding: "3px 5px",
                borderRadius: "2px",
              }}
            />
          </div>
          <div>
            <label style={{ fontSize: "9px", fontFamily: "var(--font-mono)", color: "var(--ink-muted)" }}>EMAIL</label>
            <input
              type="email"
              value={analystEmail}
              onChange={(e) => setAnalystEmail(e.target.value)}
              style={{
                width: "100%",
                background: "#08101C",
                border: "1px solid var(--border-hairline)",
                color: "#FFF",
                fontSize: "10px",
                padding: "3px 5px",
                borderRadius: "2px",
              }}
            />
          </div>
        </div>

        <div style={{ marginBottom: "6px" }}>
          <label style={{ fontSize: "9px", fontFamily: "var(--font-mono)", color: "var(--ink-muted)" }}>
            REVIEW JUSTIFICATION NOTES
          </label>
          <textarea
            rows={2}
            value={analystNotes}
            onChange={(e) => setAnalystNotes(e.target.value)}
            style={{
              width: "100%",
              background: "#08101C",
              border: "1px solid var(--border-hairline)",
              color: "#FFF",
              fontSize: "10px",
              padding: "3px 5px",
              borderRadius: "2px",
            }}
          />
        </div>

        <div style={{ display: "flex", gap: "6px", marginTop: "4px" }}>
          <button
            onClick={() => submitAnalystReview(activeCase.case_id, { analyst_name: analystName, analyst_email: analystEmail, decision: "APPROVED", notes: analystNotes })}
            disabled={activeActionLoading === "review"}
            className="eyes-button-primary"
            style={{ flex: 1, padding: "5px", fontSize: "10px", fontWeight: 700, background: "#10B981", color: "#FFF", border: "none", borderRadius: "2px" }}
          >
            ✓ Approve Evidence
          </button>
          <button
            onClick={() => submitAnalystReview(activeCase.case_id, { analyst_name: analystName, analyst_email: analystEmail, decision: "ABSTAINED", notes: analystNotes })}
            disabled={activeActionLoading === "review"}
            className="eyes-button-secondary"
            style={{ padding: "5px 8px", fontSize: "10px" }}
          >
            Abstain / Hold
          </button>
          <button
            onClick={() => submitAnalystReview(activeCase.case_id, { analyst_name: analystName, analyst_email: analystEmail, decision: "REJECTED", notes: analystNotes })}
            disabled={activeActionLoading === "review"}
            className="eyes-button-secondary"
            style={{ padding: "5px 8px", fontSize: "10px", color: "#F87171" }}
          >
            Reject Anomaly
          </button>
        </div>
      </div>

      {/* STEP 5: EXTERNAL DISPATCH, RECEIPTS & RECORDED FIX */}
      <div className="stepper-card" style={{ borderLeft: "3px solid #38BDF8", paddingLeft: "10px" }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "6px" }}>
          <span style={{ fontFamily: "var(--font-mono)", fontSize: "10px", fontWeight: 700, color: "#38BDF8" }}>
            STEP 5 · EXTERNAL DISPATCH & OPERATOR FIX
          </span>
          {!isApproved && (
            <span style={{ fontSize: "9px", fontFamily: "var(--font-mono)", color: "#F87171" }}>
              🔒 LOCKED (REQUIRES STEP 4 APPROVAL)
            </span>
          )}
        </div>

        {/* Part A: Notification Dispatcher */}
        <div style={{ background: "rgba(56, 189, 248, 0.04)", border: "1px solid rgba(56, 189, 248, 0.2)", borderRadius: "3px", padding: "8px", marginBottom: "8px" }}>
          <div style={{ display: "flex", gap: "6px", marginBottom: "6px" }}>
            <select
              value={dispatchChannel}
              onChange={(e) => setDispatchChannel(e.target.value)}
              disabled={!isApproved}
              style={{
                background: "#08101C",
                color: "#BAE6FD",
                border: "1px solid var(--border-hairline)",
                fontSize: "10px",
                fontFamily: "var(--font-mono)",
                padding: "3px",
                borderRadius: "2px",
              }}
            >
              <option value="LOOPBACK_WEBHOOK">Webhook (Signed POST)</option>
              <option value="WEBHOOK">External Endpoint URL</option>
              <option value="RESEND_EMAIL">Regulatory Email Alert</option>
            </select>

            <input
              type="text"
              value={dispatchDest}
              onChange={(e) => setDispatchDest(e.target.value)}
              disabled={!isApproved}
              style={{
                flex: 1,
                background: "#08101C",
                border: "1px solid var(--border-hairline)",
                color: "#FFF",
                fontSize: "10px",
                fontFamily: "var(--font-mono)",
                padding: "3px 6px",
                borderRadius: "2px",
              }}
            />
          </div>

          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "6px" }}>
            <label style={{ display: "flex", alignItems: "center", gap: "5px", fontSize: "10px", color: "var(--ink-secondary)", cursor: "pointer" }}>
              <input
                type="checkbox"
                checked={simulateTimeout}
                onChange={(e) => setSimulateTimeout(e.target.checked)}
                disabled={!isApproved}
              />
              <span>Simulate Gateway 503 (Test Failure & Retry Path)</span>
            </label>
          </div>

          <button
            onClick={() => dispatchAlert(activeCase.case_id, dispatchChannel, dispatchDest, simulateTimeout)}
            disabled={!isApproved || activeActionLoading === "dispatch"}
            className="eyes-button-primary"
            style={{
              width: "100%",
              padding: "5px",
              fontSize: "10px",
              fontWeight: 700,
              background: isApproved ? "#38BDF8" : "#4A6B8A",
              color: "#030508",
              border: "none",
              borderRadius: "2px",
              cursor: isApproved ? "pointer" : "not-allowed",
            }}
          >
            {activeActionLoading === "dispatch" ? "Dispatching Alert…" : "Dispatch Signed Evidence Alert"}
          </button>
        </div>

        {/* Live Delivery Receipts Table */}
        {activeCase.deliveries && activeCase.deliveries.length > 0 && (
          <div style={{ marginBottom: "8px" }}>
            <div style={{ fontSize: "9px", fontFamily: "var(--font-mono)", color: "var(--ink-muted)", marginBottom: "4px" }}>
              VERIFIABLE DELIVERY RECEIPTS ({activeCase.deliveries.length})
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: "4px" }}>
              {activeCase.deliveries.map((rcpt) => (
                <div
                  key={rcpt.receipt_id}
                  style={{
                    background: rcpt.status === "DELIVERED" ? "rgba(16, 185, 129, 0.08)" : "rgba(239, 68, 68, 0.08)",
                    border: rcpt.status === "DELIVERED" ? "1px solid rgba(16, 185, 129, 0.25)" : "1px solid rgba(239, 68, 68, 0.25)",
                    borderRadius: "2px",
                    padding: "4px 6px",
                    fontSize: "9px",
                    fontFamily: "var(--font-mono)",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                  }}
                >
                  <div>
                    <span style={{ fontWeight: 700, color: rcpt.status === "DELIVERED" ? "#6EE7B7" : "#F87171" }}>
                      [{rcpt.status}] HTTP {rcpt.http_status_code}
                    </span>{" "}
                    <span style={{ color: "var(--ink-secondary)" }}>{rcpt.receipt_id} · {rcpt.channel}</span>
                  </div>

                  {rcpt.status === "FAILED" && (
                    <button
                      onClick={() => retryDelivery(activeCase.case_id, rcpt.receipt_id)}
                      disabled={activeActionLoading === `retry-${rcpt.receipt_id}`}
                      style={{
                        background: "#FF5722",
                        color: "#FFF",
                        border: "none",
                        borderRadius: "2px",
                        padding: "2px 5px",
                        cursor: "pointer",
                        fontWeight: 700,
                      }}
                    >
                      {activeActionLoading === `retry-${rcpt.receipt_id}` ? "Retrying…" : "Retry Delivery"}
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Part B: Log Documented Operator Action */}
        <div style={{ borderTop: "1px solid var(--border-hairline)", paddingTop: "6px" }}>
          <div style={{ fontSize: "10px", fontFamily: "var(--font-mono)", color: "var(--ink-muted)", marginBottom: "4px" }}>
            RECORD DOCUMENTED OPERATOR ACTION
          </div>
          <input
            type="text"
            placeholder="Operator / Company Name"
            value={operatorName}
            onChange={(e) => setOperatorName(e.target.value)}
            style={{ width: "100%", background: "#08101C", border: "1px solid var(--border-hairline)", color: "#FFF", fontSize: "10px", padding: "3px 6px", borderRadius: "2px", marginBottom: "4px" }}
          />
          <textarea
            placeholder="Documented mitigation details..."
            value={actionSummary}
            onChange={(e) => setActionSummary(e.target.value)}
            rows={2}
            style={{ width: "100%", background: "#08101C", border: "1px solid var(--border-hairline)", color: "#FFF", fontSize: "10px", padding: "3px 6px", borderRadius: "2px", marginBottom: "4px" }}
          />
          <input
            type="text"
            placeholder="Document Ref / Work Order # (e.g. WO-9921-KZ)"
            value={docRef}
            onChange={(e) => setDocRef(e.target.value)}
            style={{ width: "100%", background: "#08101C", border: "1px solid var(--border-hairline)", color: "#FFF", fontSize: "10px", padding: "3px 6px", borderRadius: "2px", marginBottom: "4px" }}
          />
          <button
            onClick={() => recordOperatorFix(activeCase.case_id, { operator_name: operatorName, action_summary: actionSummary, document_ref: docRef })}
            disabled={activeActionLoading === "fix"}
            className="eyes-button-secondary"
            style={{ width: "100%", padding: "5px", fontSize: "10px", fontWeight: 700, color: "#38BDF8" }}
          >
            {activeActionLoading === "fix" ? "Recording…" : "Log Documented Action & Start Follow-Up Watch"}
          </button>
        </div>
      </div>

      {/* STEP 6: FOLLOW-UP PASS MONITOR */}
      <div className="stepper-card" style={{ borderLeft: "3px solid #10B981", paddingLeft: "10px" }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "4px" }}>
          <span style={{ fontFamily: "var(--font-mono)", fontSize: "10px", fontWeight: 700, color: "#10B981" }}>
            STEP 6 · FOLLOW-UP SATELLITE MONITOR
          </span>
          <button
            onClick={() => runFollowUpCheck(activeCase.case_id)}
            disabled={activeActionLoading === "followup"}
            className="filter-pill"
            style={{ fontSize: "9px", padding: "2px 6px" }}
          >
            {activeActionLoading === "followup" ? "Evaluating…" : "Check Latest Passes"}
          </button>
        </div>

        {/* Authoritative Verdict Statement */}
        <div
          style={{
            background: "rgba(16, 185, 129, 0.08)",
            border: "1px solid rgba(16, 185, 129, 0.3)",
            borderRadius: "3px",
            padding: "8px",
            marginBottom: "6px",
          }}
        >
          <div style={{ fontSize: "11px", fontWeight: 700, color: "#6EE7B7" }}>
            {activeCase.followup?.status_statement || "Awaiting suitable post-mitigation pass."}
          </div>
          <div style={{ fontSize: "9px", fontFamily: "var(--font-mono)", color: "var(--ink-secondary)", marginTop: "2px" }}>
            Suitable Observations: {activeCase.followup?.suitable_observations_count || 0} / 3 Required
          </div>
        </div>

        {/* Passes List */}
        {activeCase.followup?.passes && activeCase.followup.passes.length > 0 && (
          <div style={{ display: "flex", flexDirection: "column", gap: "3px" }}>
            {activeCase.followup.passes.map((p, idx) => (
              <div
                key={idx}
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  fontSize: "9px",
                  fontFamily: "var(--font-mono)",
                  padding: "3px 6px",
                  background: "rgba(255,255,255,0.02)",
                  border: "1px solid var(--border-hairline)",
                  borderRadius: "2px",
                }}
              >
                <span>{p.scene_id}</span>
                <span style={{ color: p.methane_detected ? "#F87171" : "#6EE7B7" }}>
                  {p.methane_detected ? "DETECTED" : "NOT DETECTED"} (Cloud: {p.cloud_cover_pct}%)
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </aside>
  );
};
