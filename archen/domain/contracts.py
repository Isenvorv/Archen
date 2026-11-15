"""Domain contracts and data transfer models for Archen Live."""
from __future__ import annotations

import time
from typing import Any, Optional
from pydantic import BaseModel, Field

from archen.domain.enums import CaseStatus, IngestionStatus, Provider, Verdict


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
    resource_type: str
    resource_id: str
    details: dict[str, Any] = Field(default_factory=dict)
    prev_hash: str
    event_hash: str
