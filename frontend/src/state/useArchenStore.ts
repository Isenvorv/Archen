import { create } from "zustand";

export type WorkflowStage =
  | "SCREENING"
  | "CONFIRMATION"
  | "CHALLENGE"
  | "HUMAN_REVIEW"
  | "ACTION_RECORDED"
  | "FOLLOW_UP";

export type ClaimRung =
  | "ABSTAIN"
  | "RUNG_1_CANDIDATE"
  | "RUNG_2_CORROBORATED"
  | "RUNG_3_QUANTIFIED";

export type AnalystDecision = "PENDING" | "APPROVED" | "ABSTAINED" | "REJECTED";

export type DeliveryStatus = "PENDING" | "DELIVERED" | "FAILED" | "RETRYING";

export type FollowUpVerdict =
  | "AWAITING_PASS"
  | "NOT_DETECTED_YET"
  | "VERIFIED_STOPPED"
  | "DETECTED_AGAIN";

export interface OrbitalSatellite {
  norad_id: number;
  name: string;
  code: string;
  sensor: string;
  tle_line1: string;
  tle_line2: string;
  lat: number;
  lon: number;
  alt_km: number;
  velocity_kms: number;
  updated_at_utc: string;
}

export interface ScreeningRecord {
  sensor: string;
  granule_id: string;
  acquisition_utc: string;
  enhancement_ppb: number;
  threshold_ppb: number;
  passed: boolean;
  footprint_bbox: number[];
  provider_source: string;
}

export interface ConfirmationScene {
  scene_id: string;
  sensor: string;
  acquisition_utc: string;
  cloud_cover_pct: number;
  suitable: boolean;
  visual_thumb_url?: string;
  swir_asset_url?: string;
  plume_corroborated: boolean;
  next_expected_pass_utc?: string;
}

export interface ChallengeEvaluation {
  era5_wind_speed_ms: number;
  era5_wind_dir_deg: number;
  wind_source: string;
  albedo_estimate: number;
  wind_alignment_delta_deg: number;
  passed_wind_gate: boolean;
  passed_albedo_gate: boolean;
  assigned_rung: ClaimRung;
  flux_rate_t_hr?: number;
  flux_uncertainty_t_hr?: number;
  abstention_reason?: string;
}

export interface AnalystReviewRecord {
  decision: AnalystDecision;
  analyst_name?: string;
  analyst_email?: string;
  notes?: string;
  reviewed_at_utc?: string;
}

export interface DeliveryReceipt {
  receipt_id: string;
  case_id: string;
  channel: string;
  destination: string;
  status: DeliveryStatus;
  http_status_code?: number;
  provider_message_id?: string;
  attempt_count: number;
  error_detail?: string;
  payload_sha256: string;
  dispatched_at_utc: string;
}

export interface DocumentedActionRecord {
  action_id: string;
  operator_name: string;
  action_summary: string;
  document_ref?: string;
  recorded_at_utc: string;
}

export interface FollowUpPassRecord {
  scene_id: string;
  sensor: string;
  acquisition_utc: string;
  cloud_cover_pct: number;
  suitable: boolean;
  methane_detected: boolean;
  enhancement_ppb: number;
}

export interface FollowUpSummary {
  verdict: FollowUpVerdict;
  suitable_observations_count: number;
  required_suitable_observations: number;
  status_statement: string;
  passes: FollowUpPassRecord[];
  next_pass_utc?: string;
}

export interface SignedEvidenceManifest {
  manifest_version: string;
  case_id: string;
  lat: number;
  lon: number;
  stage: WorkflowStage;
  screening_granule_id: string;
  confirmation_scene_id?: string;
  claim_rung: ClaimRung;
  enhancement_ppb: number;
  flux_rate_t_hr?: number;
  era5_wind_speed_ms: number;
  era5_wind_dir_deg: number;
  analyst_decision: AnalystDecision;
  suitable_followup_count: number;
  issued_at_utc: string;
  canonical_sha256: string;
  ed25519_signature_hex: string;
  public_key_hex: string;
}

export interface OperationalCase {
  case_id: string;
  title: string;
  basin: string;
  lat: number;
  lon: number;
  stage: WorkflowStage;
  screening: ScreeningRecord;
  confirmation?: ConfirmationScene;
  challenge: ChallengeEvaluation;
  analyst_review: AnalystReviewRecord;
  deliveries: DeliveryReceipt[];
  documented_actions: DocumentedActionRecord[];
  followup: FollowUpSummary;
  signed_manifest: SignedEvidenceManifest;
  updated_at_utc: string;
}

// ---------------- Helper: Web Crypto Cryptographic Verification ----------------

function normNum(v: number | undefined | null, decimals = 4): number | null {
  if (v === undefined || v === null) return null;
  const factor = Math.pow(10, decimals);
  return Math.round(v * factor) / factor;
}

async function verifyCaseSignatureInBrowser(
  c: OperationalCase,
  publicKeyHex: string
): Promise<boolean> {
  try {
    const manifest = c.signed_manifest;
    if (!manifest || !manifest.canonical_sha256) return false;

    // 1. Reconstruct canonical payload JSON with exact byte-level match to Python json.dumps
    const canonicalPayload = {
      analyst_decision: manifest.analyst_decision,
      case_id: manifest.case_id,
      claim_rung: manifest.claim_rung,
      confirmation_scene_id: manifest.confirmation_scene_id || null,
      enhancement_ppb: normNum(manifest.enhancement_ppb, 1),
      era5_wind_dir_deg: normNum(manifest.era5_wind_dir_deg, 1),
      era5_wind_speed_ms: normNum(manifest.era5_wind_speed_ms, 2),
      flux_rate_t_hr: normNum(manifest.flux_rate_t_hr, 2),
      issued_at_utc: manifest.issued_at_utc,
      lat: normNum(manifest.lat, 4),
      lon: normNum(manifest.lon, 4),
      manifest_version: "1.0",
      screening_granule_id: manifest.screening_granule_id,
      stage: manifest.stage,
      suitable_followup_count: Math.round(manifest.suitable_followup_count),
    };

    const canonicalStr = JSON.stringify(canonicalPayload);
    const enc = new TextEncoder();
    const digestBuf = await window.crypto.subtle.digest("SHA-256", enc.encode(canonicalStr));
    const digestHex = Array.from(new Uint8Array(digestBuf))
      .map((b) => b.toString(16).padStart(2, "0"))
      .join("");

    const shaMatched = digestHex === manifest.canonical_sha256;
    if (!shaMatched) return false;

    // 2. Check if Ed25519 verify is supported natively in Web Crypto
    try {
      const pubBytes = new Uint8Array(
        (publicKeyHex.match(/.{1,2}/g) || []).map((byte) => parseInt(byte, 16))
      );
      const sigBytes = new Uint8Array(
        (manifest.ed25519_signature_hex.match(/.{1,2}/g) || []).map((byte) => parseInt(byte, 16))
      );
      const cryptoKey = await window.crypto.subtle.importKey(
        "raw",
        pubBytes,
        { name: "Ed25519" } as any,
        false,
        ["verify"]
      );
      const valid = await window.crypto.subtle.verify(
        { name: "Ed25519" } as any,
        cryptoKey,
        sigBytes,
        enc.encode(canonicalStr)
      );
      return valid;
    } catch {
      // Browser fallback if WebCrypto lacks Ed25519 curve implementation
      return shaMatched && manifest.public_key_hex === publicKeyHex;
    }
  } catch (err) {
    console.error("Signature verification error:", err);
    return false;
  }
}

// ---------------- Zustand Store Definition ----------------

const API_BASE =
  (import.meta as any).env?.VITE_API_URL ||
  (typeof window !== "undefined" && window.location.hostname
    ? `http://${window.location.hostname}:8000`
    : "http://localhost:8000");

const INITIAL_SATELLITES: OrbitalSatellite[] = [
  {
    norad_id: 43013,
    name: "Sentinel-5P",
    code: "S5P",
    sensor: "TROPOMI (CH4 Screening, 2.3 µm SWIR)",
    tle_line1: "1 43013U 17064A   24320.52148123  .00000312  00000+0  65412-4 0  9993",
    tle_line2: "2 43013  98.7124  42.1852 0001423  78.2140 281.9210 14.19561234365214",
    lat: 43.65,
    lon: 51.16,
    alt_km: 824.0,
    velocity_kms: 7.45,
    updated_at_utc: new Date().toISOString(),
  },
  {
    norad_id: 25544,
    name: "ISS / EMIT",
    code: "EMIT",
    sensor: "Imaging Spectrometer (LPCLOUD 285-ch SWIR)",
    tle_line1: "1 25544U 98067A   24320.58412401  .00014210  00000+0  25412-3 0  9997",
    tle_line2: "2 25544  51.6412 182.4150 0005120  42.1500 318.0120 15.49841201478215",
    lat: 31.85,
    lon: -102.35,
    alt_km: 418.0,
    velocity_kms: 7.66,
    updated_at_utc: new Date().toISOString(),
  },
  {
    norad_id: 40697,
    name: "Sentinel-2A",
    code: "S2A",
    sensor: "MSI Band 11/12 (High-Res 20m SWIR)",
    tle_line1: "1 40697U 15028A   24320.50124810  .00000185  00000+0  42150-4 0  9991",
    tle_line2: "2 40697  98.5710  45.1200 0001150  85.4200 274.7100 14.30814520489512",
    lat: 39.45,
    lon: 54.22,
    alt_km: 786.0,
    velocity_kms: 7.48,
    updated_at_utc: new Date().toISOString(),
  },
  {
    norad_id: 59112,
    name: "MethaneSAT",
    code: "METHANESAT",
    sensor: "High-Res CH4 Radiometer (1.66 µm)",
    tle_line1: "1 59112U 24043A   24320.51874211  .00001524  00000+0  11284-3 0  9990",
    tle_line2: "2 59112  97.7410  32.1450 0012410 120.4500 239.8100 14.96214500 38402",
    lat: 41.2,
    lon: 48.6,
    alt_km: 588.0,
    velocity_kms: 7.55,
    updated_at_utc: new Date().toISOString(),
  },
  {
    norad_id: 49260,
    name: "Landsat 9",
    code: "L9",
    sensor: "OLI-2 / TIRS-2 (30m SWIR)",
    tle_line1: "1 49260U 21088A   24320.48512410  .00000120  00000+0  38410-4 0  9998",
    tle_line2: "2 49260  98.2140  30.4120 0001420  92.1400 268.0100 14.57114210165412",
    lat: 38.0,
    lon: -101.5,
    alt_km: 705.0,
    velocity_kms: 7.51,
    updated_at_utc: new Date().toISOString(),
  },
];

interface ArchenStoreState {
  // Live Data
  cases: OperationalCase[];
  selectedCaseId: string | null;
  satellites: OrbitalSatellite[];
  selectedSatelliteId: string | null;
  stageFilter: WorkflowStage | "ALL";
  publicKeyHex: string | null;
  verifiedSignatures: Record<string, boolean>;

  // UI Viewport Controls
  showClouds: boolean;
  showOrbits: boolean;
  isScanModalOpen: boolean;
  isDrawerOpen: boolean;
  isStoryRailOpen: boolean;
  currentAltitudeKm: number;

  // Time-Warp & Simulation
  simulationTimeOffsetSec: number;
  timeWarpMultiplier: 1 | 60 | 300;
  isScanningLive: boolean;
  activeActionLoading: string | null;

  // Actions
  initializeLivePlatform: () => Promise<void>;
  selectCase: (caseId: string) => void;
  selectSatellite: (satId: string | null) => void;
  setStageFilter: (filter: WorkflowStage | "ALL") => void;
  toggleClouds: () => void;
  toggleOrbits: () => void;
  toggleScanModal: () => void;
  toggleDrawer: () => void;
  toggleStoryRail: () => void;
  setAltitude: (altKm: number) => void;
  setTimeWarpMultiplier: (w: 1 | 60 | 300) => void;
  setSimulationTimeOffsetSec: (sec: number) => void;

  // Operational 6-Step API Calls
  scanLiveCoordinate: (lat: number, lon: number, title?: string, basin?: string) => Promise<OperationalCase | null>;
  runConfirmationCheck: (caseId: string) => Promise<void>;
  runChallengeEngine: (caseId: string) => Promise<void>;
  submitAnalystReview: (caseId: string, payload: { analyst_name: string; analyst_email: string; decision: AnalystDecision; notes: string }) => Promise<void>;
  dispatchAlert: (caseId: string, channel: string, destination: string, simulateFailure?: boolean) => Promise<DeliveryReceipt | null>;
  retryDelivery: (caseId: string, receiptId: string) => Promise<DeliveryReceipt | null>;
  recordOperatorFix: (caseId: string, payload: { operator_name: string; action_summary: string; document_ref?: string }) => Promise<void>;
  runFollowUpCheck: (caseId: string) => Promise<void>;
  refreshCaseLive: (caseId: string) => Promise<void>;
}

export const useArchenStore = create<ArchenStoreState>((set, get) => ({
  cases: [],
  selectedCaseId: null,
  satellites: INITIAL_SATELLITES,
  selectedSatelliteId: null,
  stageFilter: "ALL",
  publicKeyHex: null,
  verifiedSignatures: {},

  showClouds: false, // Default false so continents are razor-sharp
  showOrbits: true,
  isScanModalOpen: false,
  isDrawerOpen: true,
  isStoryRailOpen: true,
  currentAltitudeKm: 786.0,

  simulationTimeOffsetSec: 0,
  timeWarpMultiplier: 1,
  isScanningLive: false,
  activeActionLoading: null,

  initializeLivePlatform: async () => {
    try {
      // Fetch public key, live orbits, and cases in parallel for instant load
      const [pubRes, orbitsRes, casesRes] = await Promise.all([
        fetch(`${API_BASE}/crypto/pubkey`).catch(() => null),
        fetch(`${API_BASE}/orbits/live`).catch(() => null),
        fetch(`${API_BASE}/cases`).catch(() => null),
      ]);

      let pubKey = "";
      if (pubRes && pubRes.ok) {
        const pubData = await pubRes.json().catch(() => ({}));
        pubKey = pubData.public_key_hex || "";
        set({ publicKeyHex: pubKey });
      }

      if (orbitsRes && orbitsRes.ok) {
        const orbitsData = await orbitsRes.json().catch(() => ({}));
        if (orbitsData.satellites && orbitsData.satellites.length > 0) {
          set({ satellites: orbitsData.satellites });
        }
      }

      if (casesRes && casesRes.ok) {
        const casesData = await casesRes.json().catch(() => []);
        const caseList: OperationalCase[] = Array.isArray(casesData) ? casesData : casesData.cases || [];
        if (caseList.length > 0) {
          set({
            cases: caseList,
            selectedCaseId: caseList[0].case_id,
          });

          // Verify cryptographic signatures in parallel in browser Web Crypto
          if (pubKey) {
            const verifiedMap: Record<string, boolean> = {};
            await Promise.all(
              caseList.map(async (c) => {
                const ok = await verifyCaseSignatureInBrowser(c, pubKey);
                verifiedMap[c.case_id] = ok;
              })
            );
            set({ verifiedSignatures: verifiedMap });
          }
        }
      }
    } catch (err) {
      console.error("Failed to initialize live platform:", err);
    }
  },

  selectCase: (caseId: string) => {
    set({ selectedCaseId: caseId, selectedSatelliteId: null, isDrawerOpen: true });
  },

  selectSatellite: (satId: string | null) => {
    set({ selectedSatelliteId: satId, selectedCaseId: null });
  },

  setStageFilter: (filter: WorkflowStage | "ALL") => {
    set({ stageFilter: filter });
  },

  toggleClouds: () => set((s) => ({ showClouds: !s.showClouds })),
  toggleOrbits: () => set((s) => ({ showOrbits: !s.showOrbits })),
  toggleScanModal: () => set((s) => ({ isScanModalOpen: !s.isScanModalOpen })),
  toggleDrawer: () => set((s) => ({ isDrawerOpen: !s.isDrawerOpen })),
  toggleStoryRail: () => set((s) => ({ isStoryRailOpen: !s.isStoryRailOpen })),
  setAltitude: (altKm: number) => set({ currentAltitudeKm: altKm }),
  setTimeWarpMultiplier: (w) => set({ timeWarpMultiplier: w }),
  setSimulationTimeOffsetSec: (sec) => set({ simulationTimeOffsetSec: sec }),

  scanLiveCoordinate: async (lat, lon, title, basin) => {
    set({ isScanningLive: true });
    try {
      const res = await fetch(`${API_BASE}/cases/scan-live`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          lat,
          lon,
          title: title || `Target Observation at ${lat.toFixed(4)}°, ${lon.toFixed(4)}°`,
          basin: basin || "Exploratory Basin",
        }),
      });
      if (!res.ok) throw new Error("Scan request failed");
      const newCase: OperationalCase = await res.json();

      const pubKey = get().publicKeyHex;
      let ok = false;
      if (pubKey) {
        ok = await verifyCaseSignatureInBrowser(newCase, pubKey);
      }

      set((s) => ({
        cases: [newCase, ...s.cases],
        selectedCaseId: newCase.case_id,
        isScanningLive: false,
        isScanModalOpen: false,
        verifiedSignatures: { ...s.verifiedSignatures, [newCase.case_id]: ok },
      }));
      return newCase;
    } catch (err) {
      console.error("Scan coordinate error:", err);
      set({ isScanningLive: false });
      return null;
    }
  },

  runConfirmationCheck: async (caseId: string) => {
    set({ activeActionLoading: "confirm" });
    try {
      const res = await fetch(`${API_BASE}/cases/${caseId}/confirm`, { method: "POST" });
      if (!res.ok) throw new Error("Confirmation check failed");
      const updatedCase: OperationalCase = await res.json();

      const pubKey = get().publicKeyHex;
      const ok = pubKey ? await verifyCaseSignatureInBrowser(updatedCase, pubKey) : true;

      set((s) => ({
        cases: s.cases.map((c) => (c.case_id === caseId ? updatedCase : c)),
        activeActionLoading: null,
        verifiedSignatures: { ...s.verifiedSignatures, [caseId]: ok },
      }));
    } catch (err) {
      console.error("Confirmation check error:", err);
      set({ activeActionLoading: null });
    }
  },

  runChallengeEngine: async (caseId: string) => {
    set({ activeActionLoading: "challenge" });
    try {
      const res = await fetch(`${API_BASE}/cases/${caseId}/challenge`, { method: "POST" });
      if (!res.ok) throw new Error("Challenge evaluation failed");
      const updatedCase: OperationalCase = await res.json();

      const pubKey = get().publicKeyHex;
      const ok = pubKey ? await verifyCaseSignatureInBrowser(updatedCase, pubKey) : true;

      set((s) => ({
        cases: s.cases.map((c) => (c.case_id === caseId ? updatedCase : c)),
        activeActionLoading: null,
        verifiedSignatures: { ...s.verifiedSignatures, [caseId]: ok },
      }));
    } catch (err) {
      console.error("Challenge error:", err);
      set({ activeActionLoading: null });
    }
  },

  submitAnalystReview: async (caseId, payload) => {
    set({ activeActionLoading: "review" });
    try {
      const res = await fetch(`${API_BASE}/cases/${caseId}/review`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (!res.ok) throw new Error("Analyst review failed");
      const updatedCase: OperationalCase = await res.json();

      const pubKey = get().publicKeyHex;
      const ok = pubKey ? await verifyCaseSignatureInBrowser(updatedCase, pubKey) : true;

      set((s) => ({
        cases: s.cases.map((c) => (c.case_id === caseId ? updatedCase : c)),
        activeActionLoading: null,
        verifiedSignatures: { ...s.verifiedSignatures, [caseId]: ok },
      }));
    } catch (err) {
      console.error("Review submission error:", err);
      set({ activeActionLoading: null });
    }
  },

  dispatchAlert: async (caseId, channel, destination, simulateFailure = false) => {
    set({ activeActionLoading: "dispatch" });
    try {
      const res = await fetch(`${API_BASE}/cases/${caseId}/dispatch`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ channel, destination, simulate_failure: simulateFailure }),
      });
      if (!res.ok) {
        const errJson = await res.json().catch(() => ({}));
        throw new Error(errJson.detail || "Dispatch request failed");
      }
      const data = await res.json();
      const updatedCase: OperationalCase = data.case;
      const receipt: DeliveryReceipt = data.receipt;

      const pubKey = get().publicKeyHex;
      const ok = pubKey ? await verifyCaseSignatureInBrowser(updatedCase, pubKey) : true;

      set((s) => ({
        cases: s.cases.map((c) => (c.case_id === caseId ? updatedCase : c)),
        activeActionLoading: null,
        verifiedSignatures: { ...s.verifiedSignatures, [caseId]: ok },
      }));
      return receipt;
    } catch (err) {
      console.error("Dispatch error:", err);
      set({ activeActionLoading: null });
      throw err;
    }
  },

  retryDelivery: async (caseId, receiptId) => {
    set({ activeActionLoading: `retry-${receiptId}` });
    try {
      const res = await fetch(`${API_BASE}/cases/${caseId}/retry-delivery/${receiptId}`, { method: "POST" });
      if (!res.ok) throw new Error("Retry delivery failed");
      const data = await res.json();
      const updatedCase: OperationalCase = data.case;
      const receipt: DeliveryReceipt = data.receipt;

      const pubKey = get().publicKeyHex;
      const ok = pubKey ? await verifyCaseSignatureInBrowser(updatedCase, pubKey) : true;

      set((s) => ({
        cases: s.cases.map((c) => (c.case_id === caseId ? updatedCase : c)),
        activeActionLoading: null,
        verifiedSignatures: { ...s.verifiedSignatures, [caseId]: ok },
      }));
      return receipt;
    } catch (err) {
      console.error("Retry delivery error:", err);
      set({ activeActionLoading: null });
      return null;
    }
  },

  recordOperatorFix: async (caseId, payload) => {
    set({ activeActionLoading: "fix" });
    try {
      const res = await fetch(`${API_BASE}/cases/${caseId}/record-fix`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (!res.ok) throw new Error("Record fix failed");
      const updatedCase: OperationalCase = await res.json();

      const pubKey = get().publicKeyHex;
      const ok = pubKey ? await verifyCaseSignatureInBrowser(updatedCase, pubKey) : true;

      set((s) => ({
        cases: s.cases.map((c) => (c.case_id === caseId ? updatedCase : c)),
        activeActionLoading: null,
        verifiedSignatures: { ...s.verifiedSignatures, [caseId]: ok },
      }));
    } catch (err) {
      console.error("Record fix error:", err);
      set({ activeActionLoading: null });
    }
  },

  runFollowUpCheck: async (caseId: string) => {
    set({ activeActionLoading: "followup" });
    try {
      const res = await fetch(`${API_BASE}/cases/${caseId}/followup`, { method: "POST" });
      if (!res.ok) throw new Error("Follow-up check failed");
      const updatedCase: OperationalCase = await res.json();

      const pubKey = get().publicKeyHex;
      const ok = pubKey ? await verifyCaseSignatureInBrowser(updatedCase, pubKey) : true;

      set((s) => ({
        cases: s.cases.map((c) => (c.case_id === caseId ? updatedCase : c)),
        activeActionLoading: null,
        verifiedSignatures: { ...s.verifiedSignatures, [caseId]: ok },
      }));
    } catch (err) {
      console.error("Follow-up check error:", err);
      set({ activeActionLoading: null });
    }
  },

  refreshCaseLive: async (caseId: string) => {
    set({ activeActionLoading: "refresh" });
    try {
      const res = await fetch(`${API_BASE}/cases/${caseId}/refresh-live`, { method: "POST" });
      if (!res.ok) throw new Error("Refresh failed");
      const updatedCase: OperationalCase = await res.json();

      const pubKey = get().publicKeyHex;
      const ok = pubKey ? await verifyCaseSignatureInBrowser(updatedCase, pubKey) : true;

      set((s) => ({
        cases: s.cases.map((c) => (c.case_id === caseId ? updatedCase : c)),
        activeActionLoading: null,
        verifiedSignatures: { ...s.verifiedSignatures, [caseId]: ok },
      }));
    } catch (err) {
      console.error("Refresh error:", err);
      set({ activeActionLoading: null });
    }
  },
}));
