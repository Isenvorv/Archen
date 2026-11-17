import { useState, useEffect } from "react";

export interface SatelliteTrack {
  id: string;
  name: string;
  code: string;
  noradId: number;
  altitudeKm: number;
  velocityKmS: number;
  inclinationDeg: number;
  sensor: string;
  spectralBand: string;
  swathWidthKm: number;
  renderImage: string;
  orbitPeriodMin: number;
  phaseOffset: number; // orbital angle phase offset
}

export interface InvestigationMarker {
  id: string;
  name: string;
  basin: string;
  country: string;
  coords: [number, number]; // [lat, lon]
  status: "ACTIVE_LEAK" | "MITIGATION_PENDING" | "VERIFIED_RESOLVED" | "CANDIDATE_ANOMALY";
  maxEnhancementPpb: number;
  fluxRateTonnesHr: number;
  fluxUncertainty: number;
  sensor: string;
  windAzimuthDeg: number;
  windSpeedMs: number;
  basemapImage: string;
  activePlumeImage: string;
  resolvedPlumeImage: string;
  acqDate: string;
  reportDate?: string;
  verifyDate?: string;
  notes: string;
}

export const PRESEEDED_SATELLITES: SatelliteTrack[] = [
  {
    id: "SAT-S5P",
    name: "Sentinel-5P",
    code: "TROPOMI",
    noradId: 42969,
    altitudeKm: 824.1,
    velocityKmS: 7.44,
    inclinationDeg: 98.7,
    sensor: "TROPOMI Spectrometer",
    spectralBand: "2305–2385 nm (SWIR-3)",
    swathWidthKm: 2600,
    renderImage: "/assets/generated/sat-sentinel5p.webp",
    orbitPeriodMin: 101.4,
    phaseOffset: 0.2,
  },
  {
    id: "SAT-EMIT",
    name: "ISS (EMIT)",
    code: "EMIT",
    noradId: 25544,
    altitudeKm: 418.5,
    velocityKmS: 7.66,
    inclinationDeg: 51.6,
    sensor: "Dyson Imaging Spectrometer",
    spectralBand: "380–2500 nm (285 channels)",
    swathWidthKm: 80,
    renderImage: "/assets/generated/sat-emit-iss.webp",
    orbitPeriodMin: 92.8,
    phaseOffset: 1.8,
  },
  {
    id: "SAT-METHANESAT",
    name: "MethaneSAT",
    code: "METHANESAT",
    noradId: 59112,
    altitudeKm: 586.2,
    velocityKmS: 7.55,
    inclinationDeg: 97.8,
    sensor: "High-Resolution Radiometer",
    spectralBand: "1.66 µm & 1.27 µm",
    swathWidthKm: 200,
    renderImage: "/assets/generated/sat-methanesat.webp",
    orbitPeriodMin: 96.2,
    phaseOffset: 3.4,
  },
  {
    id: "SAT-S2A",
    name: "Sentinel-2A",
    code: "MSI",
    noradId: 40697,
    altitudeKm: 786.0,
    velocityKmS: 7.46,
    inclinationDeg: 98.5,
    sensor: "Multi-Spectral Instrument (B11/B12)",
    spectralBand: "2190 nm (20m SWIR)",
    swathWidthKm: 290,
    renderImage: "/assets/generated/sat-sentinel5p.webp",
    orbitPeriodMin: 100.6,
    phaseOffset: 4.8,
  },
  {
    id: "SAT-L9",
    name: "Landsat 9",
    code: "OLI-2",
    noradId: 49260,
    altitudeKm: 705.0,
    velocityKmS: 7.50,
    inclinationDeg: 98.2,
    sensor: "Operational Land Imager-2",
    spectralBand: "2.11–2.29 µm (SWIR-2)",
    swathWidthKm: 185,
    renderImage: "/assets/generated/sat-sentinel5p.webp",
    orbitPeriodMin: 98.9,
    phaseOffset: 5.7,
  },
];

export const PRESEEDED_INVESTIGATIONS: InvestigationMarker[] = [
  {
    id: "AR-00421",
    name: "Buzachi Neft Wellhead #303",
    basin: "Mangystau Basin",
    country: "Kazakhstan",
    coords: [43.6532, 51.1601],
    status: "ACTIVE_LEAK",
    maxEnhancementPpb: 385,
    fluxRateTonnesHr: 18.4,
    fluxUncertainty: 3.8,
    sensor: "Sentinel-5P + Sentinel-2A",
    windAzimuthDeg: 248,
    windSpeedMs: 6.4,
    basemapImage: "/assets/generated/basemap-mangystau-optical.webp",
    activePlumeImage: "/assets/generated/evidence-plume-active.webp",
    resolvedPlumeImage: "/assets/generated/evidence-plume-resolved.webp",
    acqDate: "2025-05-14T08:42:19Z",
    notes: "Massive active point-source plume detected over exploratory well pad. Confirmed by 20m Sentinel-2 SWIR band ratio.",
  },
  {
    id: "AR-00389",
    name: "Permian Delaware Gathering Line",
    basin: "Delaware Basin",
    country: "USA (Texas)",
    coords: [31.8457, -103.6912],
    status: "MITIGATION_PENDING",
    maxEnhancementPpb: 210,
    fluxRateTonnesHr: 6.2,
    fluxUncertainty: 1.4,
    sensor: "ISS (EMIT) + Sentinel-5P",
    windAzimuthDeg: 165,
    windSpeedMs: 4.9,
    basemapImage: "/assets/generated/basemap-permian-optical.webp",
    activePlumeImage: "/assets/generated/evidence-plume-active.webp",
    resolvedPlumeImage: "/assets/generated/evidence-plume-resolved.webp",
    acqDate: "2025-05-12T14:15:33Z",
    reportDate: "2025-05-13T19:00:00Z",
    notes: "Operator reported compressor valve replacement 36 hours ago. Status: Awaiting cloud-free Sentinel-2 pass to verify cessation.",
  },
  {
    id: "AR-00312",
    name: "Karakum East Compressor Junction",
    basin: "Karakum Desert",
    country: "Turkmenistan",
    coords: [38.912, 61.445],
    status: "VERIFIED_RESOLVED",
    maxEnhancementPpb: 12,
    fluxRateTonnesHr: 0.3,
    fluxUncertainty: 0.1,
    sensor: "Sentinel-5P + MethaneSAT",
    windAzimuthDeg: 310,
    windSpeedMs: 5.2,
    basemapImage: "/assets/generated/basemap-turkmenistan-optical.webp",
    activePlumeImage: "/assets/generated/evidence-plume-active.webp",
    resolvedPlumeImage: "/assets/generated/evidence-plume-resolved.webp",
    acqDate: "2025-04-18T09:10:00Z",
    reportDate: "2025-04-20T11:00:00Z",
    verifyDate: "2025-05-02T09:12:00Z",
    notes: "Prior 24.0 t/hr super-emitter verified stopped. 4 subsequent cloud-free orbital passes confirm background-only ambient methane.",
  },
  {
    id: "AR-00109",
    name: "Bowen Basin Underground Vent #4",
    basin: "Bowen Basin",
    country: "Australia (Queensland)",
    coords: [-21.95, 148.05],
    status: "ACTIVE_LEAK",
    maxEnhancementPpb: 290,
    fluxRateTonnesHr: 12.1,
    fluxUncertainty: 2.5,
    sensor: "Sentinel-5P + Landsat 9",
    windAzimuthDeg: 120,
    windSpeedMs: 7.1,
    basemapImage: "/assets/generated/basemap-mangystau-optical.webp",
    activePlumeImage: "/assets/generated/evidence-plume-active.webp",
    resolvedPlumeImage: "/assets/generated/evidence-plume-resolved.webp",
    acqDate: "2025-05-14T03:30:12Z",
    notes: "Coal mine ventilation shaft plume detected under clear sky conditions.",
  },
  {
    id: "AR-00277",
    name: "Hassi R'Mel Pipeline Junction 14",
    basin: "Sahara Basin",
    country: "Algeria",
    coords: [32.93, 3.26],
    status: "ACTIVE_LEAK",
    maxEnhancementPpb: 410,
    fluxRateTonnesHr: 22.8,
    fluxUncertainty: 4.2,
    sensor: "Sentinel-5P + EMIT",
    windAzimuthDeg: 75,
    windSpeedMs: 5.8,
    basemapImage: "/assets/generated/basemap-turkmenistan-optical.webp",
    activePlumeImage: "/assets/generated/evidence-plume-active.webp",
    resolvedPlumeImage: "/assets/generated/evidence-plume-resolved.webp",
    acqDate: "2025-05-13T11:20:45Z",
    notes: "High-magnitude gathering line leak matching ERA5 transport corridor.",
  },
  {
    id: "AR-00445",
    name: "Vaca Muerta Well Cluster 88",
    basin: "Neuquén Basin",
    country: "Argentina",
    coords: [-38.45, -68.91],
    status: "MITIGATION_PENDING",
    maxEnhancementPpb: 180,
    fluxRateTonnesHr: 5.4,
    fluxUncertainty: 1.1,
    sensor: "Sentinel-5P",
    windAzimuthDeg: 260,
    windSpeedMs: 8.3,
    basemapImage: "/assets/generated/basemap-permian-optical.webp",
    activePlumeImage: "/assets/generated/evidence-plume-active.webp",
    resolvedPlumeImage: "/assets/generated/evidence-plume-resolved.webp",
    acqDate: "2025-05-11T18:40:00Z",
    reportDate: "2025-05-13T09:00:00Z",
    notes: "Unconventional shale battery flare pit unlit. Repair dispatched by operator.",
  },
  {
    id: "AR-00511",
    name: "Shanxi Coal Drainage Plant",
    basin: "Shanxi Basin",
    country: "China",
    coords: [37.87, 112.55],
    status: "ACTIVE_LEAK",
    maxEnhancementPpb: 320,
    fluxRateTonnesHr: 16.0,
    fluxUncertainty: 3.1,
    sensor: "Sentinel-5P + Sentinel-2",
    windAzimuthDeg: 195,
    windSpeedMs: 4.2,
    basemapImage: "/assets/generated/basemap-mangystau-optical.webp",
    activePlumeImage: "/assets/generated/evidence-plume-active.webp",
    resolvedPlumeImage: "/assets/generated/evidence-plume-resolved.webp",
    acqDate: "2025-05-14T05:15:20Z",
    notes: "Persistent methane column spike over active extraction zone.",
  },
  {
    id: "AR-00188",
    name: "Appalachian Gathering Station C",
    basin: "Appalachian Basin",
    country: "USA (Pennsylvania)",
    coords: [39.89, -80.12],
    status: "VERIFIED_RESOLVED",
    maxEnhancementPpb: 15,
    fluxRateTonnesHr: 0.4,
    fluxUncertainty: 0.1,
    sensor: "Sentinel-5P + EMIT",
    windAzimuthDeg: 280,
    windSpeedMs: 3.8,
    basemapImage: "/assets/generated/basemap-permian-optical.webp",
    activePlumeImage: "/assets/generated/evidence-plume-active.webp",
    resolvedPlumeImage: "/assets/generated/evidence-plume-resolved.webp",
    acqDate: "2025-04-29T17:05:00Z",
    verifyDate: "2025-05-08T17:10:00Z",
    notes: "Valve replaced. Verified non-detection on 3 consecutive clear passes.",
  },
];

export interface ArchenState {
  satellites: SatelliteTrack[];
  investigations: InvestigationMarker[];
  selectedSatellite: SatelliteTrack | null;
  selectedInvestigation: InvestigationMarker | null;
  cameraMode: "GLOBAL" | "INTERCEPT_SATELLITE" | "SPECTRAL_DIVE_GROUND";
  falsificationLens: "OPTICAL" | "SWIR_CH4" | "VERIFICATION_SPLIT";
  currentStageIndex: number;
  activeFilter: "ALL" | "ACTIVE_LEAK" | "MITIGATION_PENDING" | "VERIFIED_RESOLVED" | "SATELLITES";
  timeWarpSpeed: number;
  currentAltitudeKm: number;
  isDrawerOpen: boolean;
  isStoryRailOpen: boolean;
  activeTab: "TELEMETRY" | "EVIDENCE" | "WORKFLOW";
}

let globalState: ArchenState = {
  satellites: PRESEEDED_SATELLITES,
  investigations: PRESEEDED_INVESTIGATIONS,
  selectedSatellite: PRESEEDED_SATELLITES[0],
  selectedInvestigation: PRESEEDED_INVESTIGATIONS[0],
  cameraMode: "GLOBAL",
  falsificationLens: "SWIR_CH4",
  currentStageIndex: 0,
  activeFilter: "ALL",
  timeWarpSpeed: 1,
  currentAltitudeKm: 34200,
  isDrawerOpen: true,
  isStoryRailOpen: true,
  activeTab: "TELEMETRY",
};

const listeners = new Set<() => void>();

function notify() {
  listeners.forEach((listener) => listener());
}

export function setArchenState(updater: Partial<ArchenState> | ((prev: ArchenState) => Partial<ArchenState>)) {
  const updates = typeof updater === "function" ? updater(globalState) : updater;
  globalState = { ...globalState, ...updates };
  notify();
}

export function useArchenStore() {
  const [state, setState] = useState<ArchenState>(globalState);

  useEffect(() => {
    const handleUpdate = () => setState(globalState);
    listeners.add(handleUpdate);
    return () => {
      listeners.delete(handleUpdate);
    };
  }, []);

  const selectSatellite = (sat: SatelliteTrack | null) => {
    setArchenState({
      selectedSatellite: sat,
      selectedInvestigation: null,
      isDrawerOpen: true,
      activeTab: "TELEMETRY",
    });
  };

  const selectInvestigation = (inv: InvestigationMarker | null) => {
    setArchenState({
      selectedInvestigation: inv,
      selectedSatellite: null,
      isDrawerOpen: true,
      activeTab: "EVIDENCE",
    });
  };

  const setCameraMode = (mode: ArchenState["cameraMode"]) => {
    setArchenState({ cameraMode: mode });
  };

  const setFalsificationLens = (lens: ArchenState["falsificationLens"]) => {
    setArchenState({ falsificationLens: lens });
  };

  const setStageIndex = (idx: number) => {
    const clampedIdx = Math.max(0, Math.min(4, idx));
    if (clampedIdx === 0) {
      setArchenState({
        currentStageIndex: 0,
        cameraMode: "GLOBAL",
        selectedInvestigation: PRESEEDED_INVESTIGATIONS[0],
        isDrawerOpen: true,
      });
    } else if (clampedIdx === 1) {
      // 02 INTERCEPT
      setArchenState({
        currentStageIndex: 1,
        cameraMode: "INTERCEPT_SATELLITE",
        selectedSatellite: PRESEEDED_SATELLITES[0],
        isDrawerOpen: true,
      });
    } else if (clampedIdx === 2) {
      // 03 CHALLENGE / FALSIFY
      setArchenState({
        currentStageIndex: 2,
        cameraMode: "SPECTRAL_DIVE_GROUND",
        falsificationLens: "SWIR_CH4",
        selectedInvestigation: PRESEEDED_INVESTIGATIONS[0],
        isDrawerOpen: true,
      });
    } else if (clampedIdx === 3) {
      // 04 ACT
      setArchenState({
        currentStageIndex: 3,
        cameraMode: "SPECTRAL_DIVE_GROUND",
        falsificationLens: "OPTICAL",
        selectedInvestigation: PRESEEDED_INVESTIGATIONS[0],
        activeTab: "WORKFLOW",
        isDrawerOpen: true,
      });
    } else if (clampedIdx === 4) {
      // 05 VERIFY
      setArchenState({
        currentStageIndex: 4,
        cameraMode: "SPECTRAL_DIVE_GROUND",
        falsificationLens: "VERIFICATION_SPLIT",
        selectedInvestigation: PRESEEDED_INVESTIGATIONS[2], // Karakum verified resolved
        activeTab: "EVIDENCE",
        isDrawerOpen: true,
      });
    }
  };

  const setActiveFilter = (filter: ArchenState["activeFilter"]) => {
    setArchenState({ activeFilter: filter });
  };

  const setTimeWarp = (speed: number) => {
    setArchenState({ timeWarpSpeed: speed });
  };

  const setAltitude = (alt: number) => {
    setArchenState({ currentAltitudeKm: alt });
  };

  const toggleDrawer = () => {
    setArchenState((prev) => ({ isDrawerOpen: !prev.isDrawerOpen }));
  };

  const toggleStoryRail = () => {
    setArchenState((prev) => ({ isStoryRailOpen: !prev.isStoryRailOpen }));
  };

  const setActiveTab = (tab: ArchenState["activeTab"]) => {
    setArchenState({ activeTab: tab });
  };

  return {
    ...state,
    selectSatellite,
    selectInvestigation,
    setCameraMode,
    setFalsificationLens,
    setStageIndex,
    setActiveFilter,
    setTimeWarp,
    setAltitude,
    toggleDrawer,
    toggleStoryRail,
    setActiveTab,
  };
}

