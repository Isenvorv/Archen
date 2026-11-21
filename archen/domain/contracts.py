"""Domain contracts and data transfer models for Archen Live."""
from __future__ import annotations

import time
from typing import Any, Dict, List, Optional
from pydantic import BaseModel, Field

from archen.domain.enums import (
    AnalystDecision,
    CaseStatus,
    ClaimLevel,
    ClaimRung,
    DeliveryStatus,
    FollowUpVerdict,
    IngestionStatus,
    Provider,
    Verdict,
    WorkflowStage,
)


class ProviderProduct(BaseModel):
    """Immutable provider satellite product record with cryptographic lineage."""
    product_id: Optional[str] = None
    provider: Provider
    collection: str
    provider_product_id: str
    product_version: str
    sensing_start: str
    sensing_end: str
    discovered_at: str
    license_id: str
    ingestion_status: IngestionStatus = IngestionStatus.DISCOVERED
    geometry_json: Optional[str] = None
    asset_uri: Optional[str] = None
    sha256: Optional[str] = None
    superseded_by_id: Optional[str] = None
    created_at: float = Field(default_factory=time.time)


class AOI(BaseModel):
    """Multi-tenant Area of Interest (AOI) bounding box."""
    aoi_id: str
    org_id: str
    name: str
    min_lat: float
    min_lon: float
    max_lat: float
    max_lon: float
    created_at: float = Field(default_factory=time.time)

    def contains(self, lat: float, lon: float) -> bool:
        return (self.min_lat <= lat <= self.max_lat) and (self.min_lon <= lon <= self.max_lon)


class WindCorridor(BaseModel):
    """Atmospheric dispersion corridor for transport consistency checks."""
    wind_speed: float
    wind_direction_deg: float
    upwind_angle_deg: float
    downwind_angle_deg: float
    corridor_half_width_deg: float = 25.0
    calm_wind: bool = False

    @classmethod
    def from_wind(cls, speed: float, direction_deg: float, half_width_deg: float = 25.0) -> WindCorridor:
        calm = speed < 0.5
        downwind = (direction_deg + 180.0) % 360.0
        return cls(
            wind_speed=speed,
            wind_direction_deg=direction_deg,
            upwind_angle_deg=direction_deg,
            downwind_angle_deg=downwind,
            corridor_half_width_deg=half_width_deg,
            calm_wind=calm,
        )

    def is_aligned_with_plume(self, plume_axis_deg: float) -> bool:
        if self.calm_wind:
            return False
        diff = abs((plume_axis_deg - self.downwind_angle_deg + 180.0) % 360.0 - 180.0)
        return diff <= self.corridor_half_width_deg


class ScreenedCandidate(BaseModel):
    """Screened anomaly candidate with deterministic claim boundaries."""
    candidate_id: str
    lat: float
    lon: float
    sensor: str  # TROPOMI | EMIT
    source_product_id: str
    qa_score: float
    aoi_id: Optional[str] = None
    aoi_name: Optional[str] = None
    verdict: Verdict
    claim_level: str
    facility_attribution_permitted: bool
    corridor: Optional[WindCorridor] = None
    provenance: dict[str, Any] = Field(default_factory=dict)


class CaseAction(BaseModel):
    """Documented field or operator mitigation action."""
    action_id: str
    case_id: str
    action_type: str
    description: str
    performed_by: str
    performed_at: float = Field(default_factory=time.time)
    created_at: float = Field(default_factory=time.time)


class MitigationCase(BaseModel):
    """Multi-tenant response investigation case."""
    case_id: str
    org_id: str
    det_id: str
    status: CaseStatus = CaseStatus.NEW
    assigned_to: Optional[str] = None
    title: str
    notes: Optional[str] = None
    created_at: float = Field(default_factory=time.time)
    updated_at: float = Field(default_factory=time.time)


class AuditRecord(BaseModel):
    """Tamper-evident chained audit log entry."""
    event_id: Optional[int] = None
    ts: float = Field(default_factory=time.time)
    org_id: Optional[str] = None
    actor: str
    action: str
    entity_type: str
    entity_id: str
    prev_sha256: str
    record_sha256: str = ""
    payload_json: str = "{}"


# ==============================================================================
# 6-Step Operational State Machine Models (Blueprint Section 2.2)
# ==============================================================================

class ScreeningRecord(BaseModel):
    sensor: str                                 # "Sentinel-5P TROPOMI" | "ISS EMIT"
    granule_id: str
    acquisition_utc: str
    enhancement_ppb: float
    threshold_ppb: float = 120.0
    passed: bool
    footprint_bbox: List[float]                 # [min_lon, min_lat, max_lon, max_lat]
    provider_source: str                        # "LIVE_NASA_CMR" | "LIVE_CDSE" | "LIVE_SEED"


class ConfirmationScene(BaseModel):
    scene_id: str
    sensor: str = "Sentinel-2 L2A"
    acquisition_utc: str
    cloud_cover_pct: float
    suitable: bool                              # True if cloud_cover_pct <= 20.0
    visual_thumb_url: Optional[str] = None
    swir_asset_url: Optional[str] = None
    plume_corroborated: bool = False
    next_expected_pass_utc: Optional[str] = None


class ChallengeEvaluation(BaseModel):
    era5_wind_speed_ms: float
    era5_wind_dir_deg: float
    wind_source: str = "LIVE_OPEN_METEO"
    albedo_estimate: float
    wind_alignment_delta_deg: float
    passed_wind_gate: bool                      # True if 1.5 <= wind_speed <= 15.0 and delta <= 25 deg
    passed_albedo_gate: bool                    # True if albedo >= 0.08
    assigned_rung: ClaimRung
    flux_rate_t_hr: Optional[float] = None
    flux_uncertainty_t_hr: Optional[float] = None
    abstention_reason: Optional[str] = None


class AnalystReviewRecord(BaseModel):
    decision: AnalystDecision = AnalystDecision.PENDING
    analyst_name: Optional[str] = None
    analyst_email: Optional[str] = None
    notes: Optional[str] = None
    reviewed_at_utc: Optional[str] = None


class DeliveryReceipt(BaseModel):
    receipt_id: str
    case_id: str
    channel: str                                # "LOOPBACK_WEBHOOK" | "WEBHOOK" | "RESEND_EMAIL"
    destination: str
    status: DeliveryStatus
    http_status_code: Optional[int] = None
    provider_message_id: Optional[str] = None
    attempt_count: int = 1
    error_detail: Optional[str] = None
    payload_sha256: str
    dispatched_at_utc: str


class DocumentedActionRecord(BaseModel):
    action_id: str
    operator_name: str
    action_summary: str                         # e.g. "Blowout preventer valve sealed, pressure normalized"
    document_ref: Optional[str] = None
    recorded_at_utc: str


class FollowUpPassRecord(BaseModel):
    scene_id: str
    sensor: str
    acquisition_utc: str
    cloud_cover_pct: float
    suitable: bool
    methane_detected: bool
    enhancement_ppb: float


class FollowUpSummary(BaseModel):
    verdict: FollowUpVerdict = FollowUpVerdict.AWAITING_PASS
    suitable_observations_count: int = 0
    required_suitable_observations: int = 3
    status_statement: str = "Awaiting suitable post-action satellite pass."
    passes: List[FollowUpPassRecord] = Field(default_factory=list)
    next_pass_utc: Optional[str] = None


class SignedEvidenceManifest(BaseModel):
    manifest_version: str = "1.0"
    case_id: str
    lat: float
    lon: float
    stage: WorkflowStage
    screening_granule_id: str
    confirmation_scene_id: Optional[str] = None
    claim_rung: ClaimRung
    enhancement_ppb: float
    flux_rate_t_hr: Optional[float] = None
    era5_wind_speed_ms: float
    era5_wind_dir_deg: float
    analyst_decision: AnalystDecision
    suitable_followup_count: int
    issued_at_utc: str
    canonical_sha256: str
    ed25519_signature_hex: str
    public_key_hex: str


class OperationalCase(BaseModel):
    case_id: str
    title: str
    basin: str
    lat: float
    lon: float
    stage: WorkflowStage
    screening: ScreeningRecord
    confirmation: Optional[ConfirmationScene] = None
    challenge: ChallengeEvaluation
    analyst_review: AnalystReviewRecord = Field(default_factory=AnalystReviewRecord)
    deliveries: List[DeliveryReceipt] = Field(default_factory=list)
    documented_actions: List[DocumentedActionRecord] = Field(default_factory=list)
    followup: FollowUpSummary = Field(default_factory=FollowUpSummary)
    signed_manifest: SignedEvidenceManifest
    updated_at_utc: str
