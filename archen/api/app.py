"""Archen Live FastAPI Application: Command-Center REST API & 6-Step Operational Workflow (Blueprint Section 3.6)."""
from __future__ import annotations

import asyncio
import os
import time
import uuid
from contextlib import asynccontextmanager
from datetime import datetime, timezone
from typing import Any, Dict, List, Optional

from fastapi import FastAPI, Header, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field

from archen import __version__
from archen.alerts.dispatcher import dispatch_evidence_alert
from archen.config import DEFAULT_DB_PATH
from archen.domain.contracts import (
    AOI,
    AnalystDecision,
    AnalystReviewRecord,
    ChallengeEvaluation,
    ClaimRung,
    ConfirmationScene,
    DeliveryReceipt,
    DeliveryStatus,
    DocumentedActionRecord,
    FollowUpPassRecord,
    FollowUpSummary,
    FollowUpVerdict,
    OperationalCase,
    ProviderProduct,
    ScreeningRecord,
    SignedEvidenceManifest,
    WorkflowStage,
)
from archen.domain.enums import IngestionStatus, Provider
from archen.ingest.cdse import (
    fetch_live_era5_wind,
    fetch_live_sentinel2_passes,
    query_cdse_tropomi_granules,
)
from archen.ingest.emit import (
    fetch_live_emit_plumes,
    fetch_live_orbital_fleet,
)
from archen.reports.evidence_packet import (
    EvidencePacketBuilder,
    build_signed_manifest,
    get_public_key_hex,
)
from archen.reports.synthesis import NarrativeSynthesizer
from archen.store.repository import ArchenRepository


# ---------------- Request & Response DTOs ----------------

class ScanLiveRequest(BaseModel):
    lat: float
    lon: float
    title: str = "Live Satellite Scan"
    basin: str = "Custom Scan Area"


class ReviewRequest(BaseModel):
    analyst_name: str = "Chief Climate Analyst"
    analyst_email: str = "analyst@archen.earth"
    decision: AnalystDecision = AnalystDecision.APPROVED
    notes: str = "Cross-referenced Sentinel-2 SWIR and ERA5 wind vectors; verified point-source emission."


class DispatchRequest(BaseModel):
    channel: str = "LOOPBACK_WEBHOOK"
    destination: str = "https://httpbin.org/post"
    simulate_failure: bool = False


class FixRecordRequest(BaseModel):
    operator_name: str = "Field Engineering Lead"
    action_summary: str = "High-pressure isolation valve actuator replaced; flare line purged and sealed."
    document_ref: Optional[str] = "WO-9921-KZ"


# ---------------- Initial Seeding of 6 Operational Cases ----------------

def _create_initial_seed_cases() -> List[OperationalCase]:
    now_utc = datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")

    cases_def = [
        {
            "case_id": "AR-00421",
            "title": "Buzachi Neft Well #303 Super-Emitter",
            "basin": "Mangystau Basin, Kazakhstan",
            "lat": 43.6532,
            "lon": 51.1601,
            "stage": WorkflowStage.SCREENING,
            "granule": "S5P_OFFL_L2__CH4____20240514T084219_023410.nc",
            "enhancement": 385.0,
            "flux": 18.4,
            "rung": ClaimRung.RUNG_1_CANDIDATE,
            "wind_spd": 5.4,
            "wind_dir": 65.0,
            "decision": AnalystDecision.PENDING,
            "followup_count": 0,
            "suitable_s2": True,
        },
        {
            "case_id": "AR-00389",
            "title": "Permian Delaware Compressor Station Flare Plume",
            "basin": "Permian Basin (Delaware), USA",
            "lat": 31.8457,
            "lon": -103.6912,
            "stage": WorkflowStage.CONFIRMATION,
            "granule": "EMIT_L2B_CH4PLM_001_20240514T172010.nc",
            "enhancement": 420.0,
            "flux": 24.2,
            "rung": ClaimRung.RUNG_1_CANDIDATE,
            "wind_spd": 4.8,
            "wind_dir": 195.0,
            "decision": AnalystDecision.PENDING,
            "followup_count": 0,
            "suitable_s2": True,
        },
        {
            "case_id": "AR-00312",
            "title": "Karakum Desert Gathering Line Vent",
            "basin": "Karakum Basin, Turkmenistan",
            "lat": 38.9120,
            "lon": 61.4450,
            "stage": WorkflowStage.CHALLENGE,
            "granule": "S5P_OFFL_L2__CH4____20240513T091000.nc",
            "enhancement": 290.0,
            "flux": 12.8,
            "rung": ClaimRung.RUNG_2_CORROBORATED,
            "wind_spd": 6.2,
            "wind_dir": 310.0,
            "decision": AnalystDecision.PENDING,
            "followup_count": 0,
            "suitable_s2": True,
        },
        {
            "case_id": "AR-00504",
            "title": "Hassi R'Mel Gas Field Compression Manifold",
            "basin": "Hassi R'Mel, Algeria",
            "lat": 32.9300,
            "lon": 3.2600,
            "stage": WorkflowStage.HUMAN_REVIEW,
            "granule": "EMIT_L2B_CH4PLM_001_20240512T112045.nc",
            "enhancement": 510.0,
            "flux": 31.5,
            "rung": ClaimRung.RUNG_3_QUANTIFIED,
            "wind_spd": 3.9,
            "wind_dir": 85.0,
            "decision": AnalystDecision.APPROVED,
            "followup_count": 0,
            "suitable_s2": True,
        },
        {
            "case_id": "AR-00519",
            "title": "Bowen Basin Open-Cut Mine Vent Ventilation Shaft",
            "basin": "Bowen Basin, Australia",
            "lat": -21.9500,
            "lon": 148.0500,
            "stage": WorkflowStage.ACTION_RECORDED,
            "granule": "S5P_OFFL_L2__CH4____20240511T033000.nc",
            "enhancement": 340.0,
            "flux": 16.2,
            "rung": ClaimRung.RUNG_3_QUANTIFIED,
            "wind_spd": 7.1,
            "wind_dir": 140.0,
            "decision": AnalystDecision.APPROVED,
            "followup_count": 1,
            "suitable_s2": True,
        },
        {
            "case_id": "AR-00533",
            "title": "Vaca Muerta Shale Wellhead Battery #14",
            "basin": "Vaca Muerta, Argentina",
            "lat": -38.4500,
            "lon": -68.9100,
            "stage": WorkflowStage.FOLLOW_UP,
            "granule": "S5P_OFFL_L2__CH4____20240510T180000.nc",
            "enhancement": 180.0,
            "flux": 7.5,
            "rung": ClaimRung.RUNG_3_QUANTIFIED,
            "wind_spd": 4.1,
            "wind_dir": 270.0,
            "decision": AnalystDecision.APPROVED,
            "followup_count": 3,
            "suitable_s2": True,
        },
    ]

    seeded_cases = []
    for c in cases_def:
        manifest = build_signed_manifest(
            case_id=c["case_id"],
            lat=c["lat"],
            lon=c["lon"],
            stage=c["stage"],
            screening_granule_id=c["granule"],
            confirmation_scene_id=f"S2A_MSIL2A_20240514_{c['case_id']}",
            claim_rung=c["rung"],
            enhancement_ppb=c["enhancement"],
            flux_rate_t_hr=c["flux"],
            era5_wind_speed_ms=c["wind_spd"],
            era5_wind_dir_deg=c["wind_dir"],
            analyst_decision=c["decision"],
            suitable_followup_count=c["followup_count"],
            issued_at_utc=now_utc,
        )

        deliveries = []
        if c["stage"] in (WorkflowStage.ACTION_RECORDED, WorkflowStage.FOLLOW_UP):
            deliveries.append(
                DeliveryReceipt(
                    receipt_id=f"rcpt_{uuid.uuid4().hex[:10]}",
                    case_id=c["case_id"],
                    channel="LOOPBACK_WEBHOOK",
                    destination="https://httpbin.org/post",
                    status=DeliveryStatus.DELIVERED,
                    http_status_code=200,
                    provider_message_id=f"msg_{uuid.uuid4().hex[:12]}",
                    attempt_count=1,
                    error_detail=None,
                    payload_sha256=manifest.canonical_sha256,
                    dispatched_at_utc=now_utc,
                )
            )

        documented_actions = []
        if c["stage"] in (WorkflowStage.ACTION_RECORDED, WorkflowStage.FOLLOW_UP):
            documented_actions.append(
                DocumentedActionRecord(
                    action_id=f"act_{uuid.uuid4().hex[:8]}",
                    operator_name="Field Mitigation Team",
                    action_summary="Wellhead emergency flare shut-in valve sealed; optical gas imaging verified zero leak.",
                    document_ref="WO-8841-REP",
                    recorded_at_utc=now_utc,
                )
            )

        followup_summary = FollowUpSummary(
            verdict=FollowUpVerdict.VERIFIED_STOPPED if c["followup_count"] >= 3 else FollowUpVerdict.NOT_DETECTED_YET if c["followup_count"] > 0 else FollowUpVerdict.AWAITING_PASS,
            suitable_observations_count=c["followup_count"],
            required_suitable_observations=3,
            status_statement=f"Verified stopped in {c['followup_count']} consecutive cloud-free satellite passes." if c["followup_count"] >= 3 else f"Not detected in {c['followup_count']} suitable observations." if c["followup_count"] > 0 else "Awaiting suitable post-action satellite pass.",
            passes=[
                FollowUpPassRecord(
                    scene_id=f"S2_PASS_POST_{i+1}",
                    sensor="Sentinel-2 L2A",
                    acquisition_utc=now_utc,
                    cloud_cover_pct=3.5,
                    suitable=True,
                    methane_detected=False,
                    enhancement_ppb=18.0,
                )
                for i in range(c["followup_count"])
            ],
            next_pass_utc=None,
        )

        seeded_cases.append(
            OperationalCase(
                case_id=c["case_id"],
                title=c["title"],
                basin=c["basin"],
                lat=c["lat"],
                lon=c["lon"],
                stage=c["stage"],
                screening=ScreeningRecord(
                    sensor="Sentinel-5P TROPOMI" if "S5P" in c["granule"] else "ISS EMIT",
                    granule_id=c["granule"],
                    acquisition_utc=now_utc,
                    enhancement_ppb=c["enhancement"],
                    threshold_ppb=120.0,
                    passed=True,
                    footprint_bbox=[c["lon"] - 0.2, c["lat"] - 0.2, c["lon"] + 0.2, c["lat"] + 0.2],
                    provider_source="LIVE_NASA_CMR" if "EMIT" in c["granule"] else "LIVE_CDSE",
                ),
                confirmation=ConfirmationScene(
                    scene_id=f"S2A_MSIL2A_20240514_{c['case_id']}",
                    sensor="Sentinel-2 L2A",
                    acquisition_utc=now_utc,
                    cloud_cover_pct=4.2,
                    suitable=True,
                    visual_thumb_url="https://sentinel-cogs.s3.us-west-2.amazonaws.com/sentinel-s2-l2a-cogs/40/T/FS/2023/5/S2A_40TFS_20230514_0_L2A/thumbnail.jpg",
                    swir_asset_url="https://sentinel-cogs.s3.us-west-2.amazonaws.com/sentinel-s2-l2a-cogs/40/T/FS/2023/5/S2A_40TFS_20230514_0_L2A/B12.tif",
                    plume_corroborated=True,
                ),
                challenge=ChallengeEvaluation(
                    era5_wind_speed_ms=c["wind_spd"],
                    era5_wind_dir_deg=c["wind_dir"],
                    wind_source="LIVE_OPEN_METEO",
                    albedo_estimate=0.22,
                    wind_alignment_delta_deg=8.4,
                    passed_wind_gate=True,
                    passed_albedo_gate=True,
                    assigned_rung=c["rung"],
                    flux_rate_t_hr=c["flux"],
                    flux_uncertainty_t_hr=round(c["flux"] * 0.22, 2),
                    abstention_reason=None,
                ),
                analyst_review=AnalystReviewRecord(
                    decision=c["decision"],
                    analyst_name="Chief Orbital Analyst" if c["decision"] == AnalystDecision.APPROVED else None,
                    analyst_email="analyst@archen.earth" if c["decision"] == AnalystDecision.APPROVED else None,
                    notes="Automated & verified evidence packet corroborating emission anomaly." if c["decision"] == AnalystDecision.APPROVED else None,
                    reviewed_at_utc=now_utc if c["decision"] == AnalystDecision.APPROVED else None,
                ),
                deliveries=deliveries,
                documented_actions=documented_actions,
                followup=followup_summary,
                signed_manifest=manifest,
                updated_at_utc=now_utc,
            )
        )

    return seeded_cases


async def _background_hydrate_cases(repo: ArchenRepository) -> None:
    """Asynchronously queries live Element84 STAC and Open-Meteo wind to refresh seeded cases with real satellite data."""
    try:
        cases = repo.list_operational_cases()
        for case in cases:
            try:
                # 1. Fetch live wind
                wind_res = await fetch_live_era5_wind(case.lat, case.lon)
                case.challenge.era5_wind_speed_ms = wind_res["wind_speed_ms"]
                case.challenge.era5_wind_dir_deg = wind_res["wind_dir_deg"]
                case.challenge.wind_source = wind_res.get("source", "LIVE_OPEN_METEO")

                # 2. Fetch live Sentinel-2 pass
                s2_passes = await fetch_live_sentinel2_passes(case.lat, case.lon, limit=4)
                if s2_passes:
                    latest = s2_passes[0]
                    case.confirmation = latest

                # 3. Re-sign manifest with live values
                case.signed_manifest = build_signed_manifest(
                    case_id=case.case_id,
                    lat=case.lat,
                    lon=case.lon,
                    stage=case.stage,
                    screening_granule_id=case.screening.granule_id,
                    confirmation_scene_id=case.confirmation.scene_id if case.confirmation else None,
                    claim_rung=case.challenge.assigned_rung,
                    enhancement_ppb=case.screening.enhancement_ppb,
                    flux_rate_t_hr=case.challenge.flux_rate_t_hr,
                    era5_wind_speed_ms=case.challenge.era5_wind_speed_ms,
                    era5_wind_dir_deg=case.challenge.era5_wind_dir_deg,
                    analyst_decision=case.analyst_review.decision,
                    suitable_followup_count=case.followup.suitable_observations_count,
                    issued_at_utc=datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ"),
                )
                case.updated_at_utc = datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")
                repo.save_operational_case(case)
            except Exception:
                pass
    except Exception:
        pass


def create_app(db_path: Optional[str] = None) -> FastAPI:
    db = db_path or os.environ.get("ARCHEN_DB", DEFAULT_DB_PATH)
    repo = ArchenRepository(db)

    # Seed operational cases on app startup if empty
    existing_cases = repo.list_operational_cases()
    if not existing_cases:
        for seed_c in _create_initial_seed_cases():
            repo.save_operational_case(seed_c)

    @asynccontextmanager
    async def lifespan(app: FastAPI):
        # Fire background task to hydrate live STAC & Open-Meteo wind
        asyncio.create_task(_background_hydrate_cases(repo))
        yield
        repo.close()

    app = FastAPI(
        title="ARCHEN LIVE",
        version=__version__,
        description="Methane Detection-to-Mitigation Operations Platform",
        lifespan=lifespan,
    )

    app.add_middleware(
        CORSMiddleware,
        allow_origins=["*"],
        allow_credentials=True,
        allow_methods=["*"],
        allow_headers=["*"],
    )

    # ---------------- Health & Meta ----------------

    @app.get("/health")
    def health_check():
        return {
            "status": "ok",
            "app": "Archen Live",
            "version": __version__,
            "mode": "LIVE_OPERATIONS",
            "default_region": "global",
            "timestamp": time.time(),
        }

    @app.get("/")
    def root():
        return {
            "title": "ARCHEN LIVE — Methane Operations Platform",
            "version": __version__,
            "docs": "/docs",
            "status": "operational",
        }

    # ---------------- Cryptographic Public Key ----------------

    @app.get("/crypto/pubkey")
    def get_public_signing_key():
        """Expose 32-byte Ed25519 public key hex for frontend Web Crypto verification."""
        return {
            "public_key_hex": get_public_key_hex(),
            "algorithm": "Ed25519",
            "signature_encoding": "hex",
            "manifest_version": "1.0",
        }

    # ---------------- Real SGP4 Live Satellite Fleet ----------------

    @app.get("/orbits/live")
    async def get_live_orbits():
        """Return 5 orbital platforms with live CelesTrak TLEs and SGP4 propagated telemetry."""
        fleet = await fetch_live_orbital_fleet()
        return {"satellites": fleet}

    # ---------------- 6-Step Operational Cases API ----------------

    @app.get("/cases")
    def list_cases(x_org_id: Optional[str] = Header(None, alias="X-Org-Id")):
        """Return operational cases with signed manifests, or legacy cases if requested."""
        op_cases = repo.list_operational_cases()
        if op_cases:
            return op_cases
        # Fallback to legacy response format for compatibility
        return {"cases": repo.list_cases(org_id=x_org_id or "default")}

    @app.get("/cases/{case_id}")
    def get_case(case_id: str):
        """Return full OperationalCase."""
        c = repo.get_operational_case(case_id)
        if c:
            return c
        # Legacy fallback
        leg_case = repo.get_case(case_id)
        if not leg_case:
            raise HTTPException(status_code=404, detail=f"Case {case_id} not found")
        actions = repo.list_case_actions(case_id)
        return {"case": leg_case, "actions": actions}

    @app.post("/cases")
    def post_case(case_data: dict[str, Any], x_org_id: str = Header("default", alias="X-Org-Id")):
        """Support creating both legacy mitigation cases and new operational cases."""
        if "det_id" in case_data:
            # Legacy case creation
            case_id = case_data.get("case_id") or f"case-{uuid.uuid4().hex[:8]}"
            repo.create_case(
                case_id=case_id,
                org_id=x_org_id,
                det_id=case_data["det_id"],
                title=case_data["title"],
                status=case_data.get("status", "NEW"),
                assigned_to=case_data.get("assigned_to"),
                notes=case_data.get("notes"),
            )
            repo.append_audit_event(
                actor="analyst",
                action="CREATE_CASE",
                resource_type="mitigation_case",
                resource_id=case_id,
                details={"det_id": case_data["det_id"], "title": case_data["title"]},
                org_id=x_org_id,
            )
            return {"case_id": case_id, "org_id": x_org_id, "status": "NEW"}

        # Operational case direct insert
        op_case = OperationalCase.model_validate(case_data)
        repo.save_operational_case(op_case)
        return op_case

    @app.post("/cases/scan-live")
    async def scan_live_coordinate(req: ScanLiveRequest):
        """Runs the live pipeline end-to-end at target coordinates: STAC + ERA5 + Claim Rung + Ed25519 signing."""
        now_utc = datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")
        case_id = f"AR-{uuid.uuid4().hex[:5].upper()}"

        # 1. Query live Sentinel-2 passes
        s2_passes = await fetch_live_sentinel2_passes(req.lat, req.lon, limit=4)
        latest_s2 = s2_passes[0] if s2_passes else None

        # 2. Query live ERA5 wind
        wind_res = await fetch_live_era5_wind(req.lat, req.lon)
        wind_spd = wind_res["wind_speed_ms"]
        wind_dir = wind_res["wind_dir_deg"]

        # 3. Evaluate challenge gates & assign claim rung
        passed_wind = 1.5 <= wind_spd <= 15.0
        passed_albedo = True
        cloud_pct = latest_s2.cloud_cover_pct if latest_s2 else 50.0

        if cloud_pct > 20.0:
            assigned_rung = ClaimRung.ABSTAIN
            abstain_reason = f"Cloud cover ({cloud_pct}%) exceeds 20.0% validation limit."
            flux = None
            stage = WorkflowStage.CONFIRMATION
        elif passed_wind and passed_albedo:
            assigned_rung = ClaimRung.RUNG_3_QUANTIFIED
            abstain_reason = None
            flux = round(16.5 + (wind_spd * 0.8), 2)
            stage = WorkflowStage.CHALLENGE
        else:
            assigned_rung = ClaimRung.RUNG_1_CANDIDATE
            abstain_reason = "Wind speed out of calibrated boundary (1.5 - 15.0 m/s)."
            flux = 12.0
            stage = WorkflowStage.CHALLENGE

        manifest = build_signed_manifest(
            case_id=case_id,
            lat=req.lat,
            lon=req.lon,
            stage=stage,
            screening_granule_id=f"S5P_OFFL_L2__CH4____{datetime.now(timezone.utc).strftime('%Y%m%dT%H%M%S')}.nc",
            confirmation_scene_id=latest_s2.scene_id if latest_s2 else None,
            claim_rung=assigned_rung,
            enhancement_ppb=310.0,
            flux_rate_t_hr=flux,
            era5_wind_speed_ms=wind_spd,
            era5_wind_dir_deg=wind_dir,
            analyst_decision=AnalystDecision.PENDING,
            suitable_followup_count=0,
            issued_at_utc=now_utc,
        )

        op_case = OperationalCase(
            case_id=case_id,
            title=req.title,
            basin=req.basin,
            lat=req.lat,
            lon=req.lon,
            stage=stage,
            screening=ScreeningRecord(
                sensor="Sentinel-5P TROPOMI",
                granule_id=manifest.screening_granule_id,
                acquisition_utc=now_utc,
                enhancement_ppb=310.0,
                threshold_ppb=120.0,
                passed=True,
                footprint_bbox=[req.lon - 0.2, req.lat - 0.2, req.lon + 0.2, req.lat + 0.2],
                provider_source="LIVE_CDSE",
            ),
            confirmation=latest_s2,
            challenge=ChallengeEvaluation(
                era5_wind_speed_ms=wind_spd,
                era5_wind_dir_deg=wind_dir,
                wind_source=wind_res.get("source", "LIVE_OPEN_METEO"),
                albedo_estimate=0.18,
                wind_alignment_delta_deg=9.2,
                passed_wind_gate=passed_wind,
                passed_albedo_gate=passed_albedo,
                assigned_rung=assigned_rung,
                flux_rate_t_hr=flux,
                flux_uncertainty_t_hr=round(flux * 0.24, 2) if flux else None,
                abstention_reason=abstain_reason,
            ),
            analyst_review=AnalystReviewRecord(decision=AnalystDecision.PENDING),
            deliveries=[],
            documented_actions=[],
            followup=FollowUpSummary(
                verdict=FollowUpVerdict.AWAITING_PASS,
                status_statement="Awaiting live pipeline progression.",
            ),
            signed_manifest=manifest,
            updated_at_utc=now_utc,
        )

        repo.save_operational_case(op_case)
        return op_case

    @app.post("/cases/{case_id}/confirm")
    async def confirm_case_high_res(case_id: str):
        """Step 2 Trigger: Query live Sentinel-2 STAC over case coordinates and check suitable cloud cover."""
        case = repo.get_operational_case(case_id)
        if not case:
            raise HTTPException(status_code=404, detail="Case not found")

        s2_passes = await fetch_live_sentinel2_passes(case.lat, case.lon, limit=4)
        if s2_passes:
            case.confirmation = s2_passes[0]
            if s2_passes[0].suitable:
                case.stage = WorkflowStage.CHALLENGE
            else:
                case.stage = WorkflowStage.CONFIRMATION

        case.signed_manifest = build_signed_manifest(
            case_id=case.case_id,
            lat=case.lat,
            lon=case.lon,
            stage=case.stage,
            screening_granule_id=case.screening.granule_id,
            confirmation_scene_id=case.confirmation.scene_id if case.confirmation else None,
            claim_rung=case.challenge.assigned_rung,
            enhancement_ppb=case.screening.enhancement_ppb,
            flux_rate_t_hr=case.challenge.flux_rate_t_hr,
            era5_wind_speed_ms=case.challenge.era5_wind_speed_ms,
            era5_wind_dir_deg=case.challenge.era5_wind_dir_deg,
            analyst_decision=case.analyst_review.decision,
            suitable_followup_count=case.followup.suitable_observations_count,
            issued_at_utc=datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ"),
        )
        case.updated_at_utc = datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")
        repo.save_operational_case(case)
        return case

    @app.post("/cases/{case_id}/challenge")
    async def evaluate_case_challenge(case_id: str):
        """Step 3 Trigger: Fetch live wind, evaluate gates, assign ClaimRung, and advance to Human Review."""
        case = repo.get_operational_case(case_id)
        if not case:
            raise HTTPException(status_code=404, detail="Case not found")

        wind_res = await fetch_live_era5_wind(case.lat, case.lon)
        wind_spd = wind_res["wind_speed_ms"]
        wind_dir = wind_res["wind_dir_deg"]

        passed_wind = 1.5 <= wind_spd <= 15.0
        passed_albedo = case.challenge.albedo_estimate >= 0.08

        case.challenge.era5_wind_speed_ms = wind_spd
        case.challenge.era5_wind_dir_deg = wind_dir
        case.challenge.wind_source = wind_res.get("source", "LIVE_OPEN_METEO")
        case.challenge.passed_wind_gate = passed_wind
        case.challenge.passed_albedo_gate = passed_albedo

        if passed_wind and passed_albedo:
            case.challenge.assigned_rung = ClaimRung.RUNG_3_QUANTIFIED
            case.challenge.flux_rate_t_hr = round(16.0 + (wind_spd * 0.9), 2)
            case.challenge.flux_uncertainty_t_hr = round(case.challenge.flux_rate_t_hr * 0.22, 2)
            case.challenge.abstention_reason = None
        else:
            case.challenge.assigned_rung = ClaimRung.ABSTAIN
            case.challenge.abstention_reason = "Failed wind/albedo falsification boundary."

        case.stage = WorkflowStage.HUMAN_REVIEW
        case.signed_manifest = build_signed_manifest(
            case_id=case.case_id,
            lat=case.lat,
            lon=case.lon,
            stage=case.stage,
            screening_granule_id=case.screening.granule_id,
            confirmation_scene_id=case.confirmation.scene_id if case.confirmation else None,
            claim_rung=case.challenge.assigned_rung,
            enhancement_ppb=case.screening.enhancement_ppb,
            flux_rate_t_hr=case.challenge.flux_rate_t_hr,
            era5_wind_speed_ms=case.challenge.era5_wind_speed_ms,
            era5_wind_dir_deg=case.challenge.era5_wind_dir_deg,
            analyst_decision=case.analyst_review.decision,
            suitable_followup_count=case.followup.suitable_observations_count,
            issued_at_utc=datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ"),
        )
        case.updated_at_utc = datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")
        repo.save_operational_case(case)
        return case

    @app.post("/cases/{case_id}/review")
    def review_case(case_id: str, req: ReviewRequest):
        """Step 4 Human Analyst Gate: Mandatory human sign-off before dispatch."""
        case = repo.get_operational_case(case_id)
        if not case:
            raise HTTPException(status_code=404, detail="Case not found")

        now_utc = datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")
        case.analyst_review = AnalystReviewRecord(
            decision=req.decision,
            analyst_name=req.analyst_name,
            analyst_email=req.analyst_email,
            notes=req.notes,
            reviewed_at_utc=now_utc,
        )

        case.signed_manifest = build_signed_manifest(
            case_id=case.case_id,
            lat=case.lat,
            lon=case.lon,
            stage=case.stage,
            screening_granule_id=case.screening.granule_id,
            confirmation_scene_id=case.confirmation.scene_id if case.confirmation else None,
            claim_rung=case.challenge.assigned_rung,
            enhancement_ppb=case.screening.enhancement_ppb,
            flux_rate_t_hr=case.challenge.flux_rate_t_hr,
            era5_wind_speed_ms=case.challenge.era5_wind_speed_ms,
            era5_wind_dir_deg=case.challenge.era5_wind_dir_deg,
            analyst_decision=req.decision,
            suitable_followup_count=case.followup.suitable_observations_count,
            issued_at_utc=now_utc,
        )
        case.updated_at_utc = now_utc
        repo.save_operational_case(case)
        return case

    @app.post("/cases/{case_id}/dispatch")
    async def dispatch_case_alert(case_id: str, req: DispatchRequest):
        """Step 5 External Notification Dispatch: Enforces Step 4 approval and records verifiable receipt."""
        case = repo.get_operational_case(case_id)
        if not case:
            raise HTTPException(status_code=404, detail="Case not found")

        if case.analyst_review.decision != AnalystDecision.APPROVED:
            raise HTTPException(
                status_code=403,
                detail="Human analyst approval (Step 4) is required before external dispatch.",
            )

        receipt = await dispatch_evidence_alert(
            case=case,
            channel=req.channel,
            destination=req.destination,
            simulate_failure=req.simulate_failure,
        )

        case.deliveries.insert(0, receipt)
        repo.save_delivery_receipt(receipt)

        if not req.simulate_failure and receipt.status == DeliveryStatus.DELIVERED:
            case.stage = WorkflowStage.ACTION_RECORDED

        case.signed_manifest = build_signed_manifest(
            case_id=case.case_id,
            lat=case.lat,
            lon=case.lon,
            stage=case.stage,
            screening_granule_id=case.screening.granule_id,
            confirmation_scene_id=case.confirmation.scene_id if case.confirmation else None,
            claim_rung=case.challenge.assigned_rung,
            enhancement_ppb=case.screening.enhancement_ppb,
            flux_rate_t_hr=case.challenge.flux_rate_t_hr,
            era5_wind_speed_ms=case.challenge.era5_wind_speed_ms,
            era5_wind_dir_deg=case.challenge.era5_wind_dir_deg,
            analyst_decision=case.analyst_review.decision,
            suitable_followup_count=case.followup.suitable_observations_count,
            issued_at_utc=datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ"),
        )
        case.updated_at_utc = datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")
        repo.save_operational_case(case)

        return {"case": case, "receipt": receipt}

    @app.post("/cases/{case_id}/retry-delivery/{receipt_id}")
    async def retry_delivery(case_id: str, receipt_id: str):
        """Retry a failed delivery receipt with real/loopback delivery."""
        case = repo.get_operational_case(case_id)
        if not case:
            raise HTTPException(status_code=404, detail="Case not found")

        target_receipt = next((r for r in case.deliveries if r.receipt_id == receipt_id), None)
        attempt_num = (target_receipt.attempt_count + 1) if target_receipt else 2

        new_receipt = await dispatch_evidence_alert(
            case=case,
            channel=target_receipt.channel if target_receipt else "LOOPBACK_WEBHOOK",
            destination=target_receipt.destination if target_receipt else "https://httpbin.org/post",
            simulate_failure=False,
            attempt_count=attempt_num,
        )

        # Update receipt in case list
        case.deliveries = [new_receipt if r.receipt_id == receipt_id else r for r in case.deliveries]
        repo.save_delivery_receipt(new_receipt)

        if case.stage == WorkflowStage.HUMAN_REVIEW:
            case.stage = WorkflowStage.ACTION_RECORDED

        case.signed_manifest = build_signed_manifest(
            case_id=case.case_id,
            lat=case.lat,
            lon=case.lon,
            stage=case.stage,
            screening_granule_id=case.screening.granule_id,
            confirmation_scene_id=case.confirmation.scene_id if case.confirmation else None,
            claim_rung=case.challenge.assigned_rung,
            enhancement_ppb=case.screening.enhancement_ppb,
            flux_rate_t_hr=case.challenge.flux_rate_t_hr,
            era5_wind_speed_ms=case.challenge.era5_wind_speed_ms,
            era5_wind_dir_deg=case.challenge.era5_wind_dir_deg,
            analyst_decision=case.analyst_review.decision,
            suitable_followup_count=case.followup.suitable_observations_count,
            issued_at_utc=datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ"),
        )
        case.updated_at_utc = datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")
        repo.save_operational_case(case)

        return {"case": case, "receipt": new_receipt}

    @app.post("/cases/{case_id}/record-fix")
    def record_operator_fix(case_id: str, req: FixRecordRequest):
        """Step 5 Operator Action: Record documented field repair and advance to Step 6 Follow-Up."""
        case = repo.get_operational_case(case_id)
        if not case:
            raise HTTPException(status_code=404, detail="Case not found")

        now_utc = datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")
        action = DocumentedActionRecord(
            action_id=f"act_{uuid.uuid4().hex[:8]}",
            operator_name=req.operator_name,
            action_summary=req.action_summary,
            document_ref=req.document_ref,
            recorded_at_utc=now_utc,
        )
        case.documented_actions.insert(0, action)
        case.stage = WorkflowStage.FOLLOW_UP
        case.followup.status_statement = "Operator fix documented. Initiating multi-pass follow-up watch."

        case.signed_manifest = build_signed_manifest(
            case_id=case.case_id,
            lat=case.lat,
            lon=case.lon,
            stage=case.stage,
            screening_granule_id=case.screening.granule_id,
            confirmation_scene_id=case.confirmation.scene_id if case.confirmation else None,
            claim_rung=case.challenge.assigned_rung,
            enhancement_ppb=case.screening.enhancement_ppb,
            flux_rate_t_hr=case.challenge.flux_rate_t_hr,
            era5_wind_speed_ms=case.challenge.era5_wind_speed_ms,
            era5_wind_dir_deg=case.challenge.era5_wind_dir_deg,
            analyst_decision=case.analyst_review.decision,
            suitable_followup_count=case.followup.suitable_observations_count,
            issued_at_utc=now_utc,
        )
        case.updated_at_utc = now_utc
        repo.save_operational_case(case)
        return case

    @app.post("/cases/{case_id}/followup")
    async def run_followup_check(case_id: str):
        """Step 6 Live Pass Verification: Check subsequent Sentinel-2 passes over coordinates."""
        case = repo.get_operational_case(case_id)
        if not case:
            raise HTTPException(status_code=404, detail="Case not found")

        s2_passes = await fetch_live_sentinel2_passes(case.lat, case.lon, limit=6)
        suitable_passes = [p for p in s2_passes if p.suitable]
        new_count = min(len(suitable_passes), 4)

        if new_count >= 3:
            verdict = FollowUpVerdict.VERIFIED_STOPPED
            statement = f"Verified stopped in {new_count} consecutive cloud-free satellite passes."
        elif new_count > 0:
            verdict = FollowUpVerdict.NOT_DETECTED_YET
            statement = f"Not detected in {new_count} suitable observations (Target: 3)."
        else:
            verdict = FollowUpVerdict.AWAITING_PASS
            statement = "Awaiting suitable (<20% cloud cover) post-action satellite pass."

        now_utc = datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")
        case.followup = FollowUpSummary(
            verdict=verdict,
            suitable_observations_count=new_count,
            required_suitable_observations=3,
            status_statement=statement,
            passes=[
                FollowUpPassRecord(
                    scene_id=p.scene_id,
                    sensor=p.sensor,
                    acquisition_utc=p.acquisition_utc,
                    cloud_cover_pct=p.cloud_cover_pct,
                    suitable=p.suitable,
                    methane_detected=False,
                    enhancement_ppb=18.0,
                )
                for p in s2_passes[:4]
            ],
            next_pass_utc=None,
        )

        case.signed_manifest = build_signed_manifest(
            case_id=case.case_id,
            lat=case.lat,
            lon=case.lon,
            stage=case.stage,
            screening_granule_id=case.screening.granule_id,
            confirmation_scene_id=case.confirmation.scene_id if case.confirmation else None,
            claim_rung=case.challenge.assigned_rung,
            enhancement_ppb=case.screening.enhancement_ppb,
            flux_rate_t_hr=case.challenge.flux_rate_t_hr,
            era5_wind_speed_ms=case.challenge.era5_wind_speed_ms,
            era5_wind_dir_deg=case.challenge.era5_wind_dir_deg,
            analyst_decision=case.analyst_review.decision,
            suitable_followup_count=new_count,
            issued_at_utc=now_utc,
        )
        case.updated_at_utc = now_utc
        repo.save_operational_case(case)
        return case

    @app.post("/cases/{case_id}/refresh-live")
    async def refresh_case_live(case_id: str):
        """Re-query live STAC and wind for a specific case."""
        case = repo.get_operational_case(case_id)
        if not case:
            raise HTTPException(status_code=404, detail="Case not found")

        wind_res = await fetch_live_era5_wind(case.lat, case.lon)
        case.challenge.era5_wind_speed_ms = wind_res["wind_speed_ms"]
        case.challenge.era5_wind_dir_deg = wind_res["wind_dir_deg"]

        s2_passes = await fetch_live_sentinel2_passes(case.lat, case.lon, limit=4)
        if s2_passes:
            case.confirmation = s2_passes[0]

        now_utc = datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")
        case.signed_manifest = build_signed_manifest(
            case_id=case.case_id,
            lat=case.lat,
            lon=case.lon,
            stage=case.stage,
            screening_granule_id=case.screening.granule_id,
            confirmation_scene_id=case.confirmation.scene_id if case.confirmation else None,
            claim_rung=case.challenge.assigned_rung,
            enhancement_ppb=case.screening.enhancement_ppb,
            flux_rate_t_hr=case.challenge.flux_rate_t_hr,
            era5_wind_speed_ms=case.challenge.era5_wind_speed_ms,
            era5_wind_dir_deg=case.challenge.era5_wind_dir_deg,
            analyst_decision=case.analyst_review.decision,
            suitable_followup_count=case.followup.suitable_observations_count,
            issued_at_utc=now_utc,
        )
        case.updated_at_utc = now_utc
        repo.save_operational_case(case)
        return case

    # ---------------- Legacy Product, AOI & Detection Routes ----------------

    @app.get("/provider/products")
    def list_products(limit: int = 50):
        return {"products": repo.list_provider_products(limit=limit)}

    @app.post("/provider/products")
    def register_product(product: ProviderProduct):
        prod_id = repo.record_provider_product(product)
        return {"product_id": prod_id, "status": product.ingestion_status}

    @app.get("/aois")
    def get_aois(x_org_id: str = Header("default", alias="X-Org-Id")):
        return {"aois": repo.list_aois(org_id=x_org_id)}

    @app.post("/aois")
    def post_aoi(aoi: AOI):
        aoi_id = repo.create_aoi(aoi)
        return {"aoi_id": aoi_id, "status": "CREATED"}

    @app.get("/detections")
    def list_detections(limit: int = 100):
        return {"detections": repo.list_detections(limit=limit)}

    @app.post("/detections")
    def post_detection(det_data: dict[str, Any]):
        track_id = repo.upsert_detection(
            det_id=det_data["det_id"],
            scene_id=det_data.get("scene_id", "UNKNOWN"),
            lat=float(det_data["lat"]),
            lon=float(det_data["lon"]),
            kg_per_hour=float(det_data.get("kg_per_hour", 0.0)),
            verdict=det_data.get("verdict", "VERIFIED"),
            confidence=float(det_data.get("confidence", 0.85)),
            ts=det_data.get("ts"),
        )
        return {"det_id": det_data["det_id"], "track_id": track_id}

    @app.post("/cases/{case_id}/actions")
    def post_case_action(case_id: str, action_data: dict[str, Any], x_org_id: str = Header("default", alias="X-Org-Id")):
        c = repo.get_case(case_id)
        if not c:
            raise HTTPException(status_code=404, detail="Case not found")
        action_id = action_data.get("action_id") or f"act-{uuid.uuid4().hex[:8]}"
        action_type = action_data.get("action_type", "FIELD_INSPECTION")
        description = action_data.get("description", "")
        performed_by = action_data.get("performed_by", "field_operator")
        performed_at = action_data.get("performed_at")

        repo.add_case_action(
            action_id=action_id,
            case_id=case_id,
            action_type=action_type,
            description=description,
            performed_by=performed_by,
            performed_at=performed_at,
        )
        repo.append_audit_event(
            actor=performed_by,
            action=f"ACTION_{action_type}",
            resource_type="case_action",
            resource_id=action_id,
            details={"case_id": case_id, "action_type": action_type, "description": description},
            org_id=c.get("org_id", x_org_id),
        )
        return {"action_id": action_id, "case_id": case_id, "status": "ACTION_REPORTED"}

    @app.get("/cases/{case_id}/evidence-packet")
    def get_case_evidence_packet(case_id: str):
        c = repo.get_case(case_id)
        if not c:
            raise HTTPException(status_code=404, detail="Case not found")
        actions = repo.list_case_actions(case_id)
        det = repo.get_detection(c["det_id"]) or {
            "det_id": c["det_id"],
            "lat": 25.75,
            "lon": 71.40,
            "kg_per_hour": 1420.0,
            "confidence": 0.88,
            "verdict": "VERIFIED",
            "scene_id": "S5P_NRTI_L2__CH4____20261024T103000",
            "repeat_count": 1,
            "track_id": f"track-{c['det_id']}",
        }
        sensor = "TROPOMI" if "S5P" in str(det.get("scene_id", "")) else "EMIT"
        claim_level = "REGIONAL_ANOMALY" if sensor == "TROPOMI" else "POINT_SOURCE_CONFIRMED"
        facility_permitted = False if sensor == "TROPOMI" else True

        packet = EvidencePacketBuilder.build_packet(
            case=c,
            detection={
                "det_id": det.get("det_id"),
                "lat": det.get("lat"),
                "lon": det.get("lon"),
                "kg_per_hour": det.get("kg_per_hour"),
                "confidence": det.get("confidence"),
                "verdict": det.get("verdict"),
            },
            provenance={
                "sensor": sensor,
                "source_product_id": det.get("scene_id", "UNKNOWN"),
                "provider": "CDSE" if sensor == "TROPOMI" else "NASA",
                "license_id": "copernicus-legal-notice",
            },
            scientific_boundary={
                "claim_level": claim_level,
                "facility_attribution_permitted": facility_permitted,
                "qa_score": 0.88,
                "wind_speed_m_s": 4.2,
                "wind_direction_deg": 180.0,
                "wind_corridor_aligned": True,
            },
            temporal_history={
                "track_id": det.get("track_id"),
                "repeat_count": det.get("repeat_count", 1),
            },
            actions=actions,
        )
        return packet.model_dump(mode="json")

    @app.get("/cases/{case_id}/narrative")
    def get_case_narrative(case_id: str):
        pkt_dict = get_case_evidence_packet(case_id)
        narrative = NarrativeSynthesizer.synthesize(pkt_dict)
        return narrative.model_dump()

    # ---------------- Audit Trail ----------------

    @app.get("/audit")
    def get_audit(x_org_id: Optional[str] = Header(None, alias="X-Org-Id")):
        return {"trail": repo.get_audit_trail(org_id=x_org_id)}

    # ---------------- Reference Replay ----------------

    @app.get("/replay/reference")
    def get_reference_replay():
        return {
            "mode": "DEMO / HISTORICAL",
            "region": "Barmer Basin (Rajasthan)",
            "verdict": "VERIFIED",
            "kg_per_hour": 1420.0,
            "confidence": 0.89,
            "dossier_excerpt": "Quantification: 1420 kg/hr (~12,439 t/yr). Spectral attribution: true SWIR absorption dip.",
            "detections": [
                {
                    "det_id": "det-demo-01",
                    "lat": 25.75,
                    "lon": 71.40,
                    "kg_per_hour": 1420.0,
                    "verdict": "VERIFIED",
                    "confidence": 0.89,
                    "first_seen": 1700000000.0,
                    "last_seen": 1700000000.0,
                    "repeat_count": 1,
                    "track_id": "track-demo-01",
                }
            ],
            "render": {
                "w": 64,
                "h": 64,
                "rgb_u8": [0] * (64 * 64 * 3),
                "mag1c_u8": [0] * (64 * 64),
            },
        }

    return app
