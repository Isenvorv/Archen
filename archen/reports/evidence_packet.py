"""Defensible Evidence Packet Generator with Ed25519 Cryptographic Signing & SHA-256 Tamper Evidence (Blueprint Section 3.1)."""
from __future__ import annotations

import hashlib
import json
import os
import time
from datetime import datetime, timezone
from typing import Any, Optional
from pydantic import BaseModel, Field

from cryptography.hazmat.primitives import serialization
from cryptography.hazmat.primitives.asymmetric.ed25519 import (
    Ed25519PrivateKey,
    Ed25519PublicKey,
)

from archen.domain.contracts import (
    AnalystDecision,
    ClaimRung,
    SignedEvidenceManifest,
    WorkflowStage,
)

_KEY_FILE = os.path.join(os.path.dirname(os.path.dirname(os.path.dirname(__file__))), ".archen_ed25519.key")
_PRIVATE_KEY: Optional[Ed25519PrivateKey] = None


def get_signing_private_key() -> Ed25519PrivateKey:
    """Load or generate deterministic Ed25519 private key for asymmetric evidence signing."""
    global _PRIVATE_KEY
    if _PRIVATE_KEY is not None:
        return _PRIVATE_KEY

    env_hex = os.environ.get("ARCHEN_SIGNING_PRIVATE_KEY_HEX")
    if env_hex and len(env_hex.strip()) == 64:
        raw_bytes = bytes.fromhex(env_hex.strip())
        _PRIVATE_KEY = Ed25519PrivateKey.from_private_bytes(raw_bytes)
        return _PRIVATE_KEY

    # Check key file on disk
    if os.path.exists(_KEY_FILE):
        try:
            with open(_KEY_FILE, "r", encoding="utf-8") as f:
                hex_data = f.read().strip()
                if len(hex_data) == 64:
                    raw_bytes = bytes.fromhex(hex_data)
                    _PRIVATE_KEY = Ed25519PrivateKey.from_private_bytes(raw_bytes)
                    return _PRIVATE_KEY
        except Exception:
            pass

    # Generate new 32-byte Ed25519 private key and persist to disk
    _PRIVATE_KEY = Ed25519PrivateKey.generate()
    raw_private_bytes = _PRIVATE_KEY.private_bytes(
        encoding=serialization.Encoding.Raw,
        format=serialization.PrivateFormat.Raw,
        encryption_algorithm=serialization.NoEncryption(),
    )
    try:
        with open(_KEY_FILE, "w", encoding="utf-8") as f:
            f.write(raw_private_bytes.hex())
    except Exception:
        pass

    return _PRIVATE_KEY


def get_public_key_hex() -> str:
    """Return 32-byte raw Ed25519 public key in lowercase hex."""
    priv = get_signing_private_key()
    pub = priv.public_key()
    raw_pub = pub.public_bytes(
        encoding=serialization.Encoding.Raw,
        format=serialization.PublicFormat.Raw,
    )
    return raw_pub.hex().lower()


def _normalize_num(v: Optional[float], decimals: int = 4) -> Optional[int | float]:
    if v is None:
        return None
    r = round(float(v), decimals)
    if r.is_integer():
        return int(r)
    return r


def build_signed_manifest(
    case_id: str,
    lat: float,
    lon: float,
    stage: WorkflowStage | str,
    screening_granule_id: str,
    confirmation_scene_id: Optional[str],
    claim_rung: ClaimRung | str,
    enhancement_ppb: float,
    flux_rate_t_hr: Optional[float],
    era5_wind_speed_ms: float,
    era5_wind_dir_deg: float,
    analyst_decision: AnalystDecision | str,
    suitable_followup_count: int,
    issued_at_utc: Optional[str] = None,
) -> SignedEvidenceManifest:
    """Build canonical payload, compute SHA-256 digest, and sign via Ed25519."""
    priv = get_signing_private_key()
    pub_hex = get_public_key_hex()

    now_iso = issued_at_utc or datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")

    stage_str = stage.value if isinstance(stage, WorkflowStage) else str(stage)
    rung_str = claim_rung.value if isinstance(claim_rung, ClaimRung) else str(claim_rung)
    decision_str = analyst_decision.value if isinstance(analyst_decision, AnalystDecision) else str(analyst_decision)

    canonical_payload = {
        "analyst_decision": decision_str,
        "case_id": case_id,
        "claim_rung": rung_str,
        "confirmation_scene_id": confirmation_scene_id,
        "enhancement_ppb": _normalize_num(enhancement_ppb, 1),
        "era5_wind_dir_deg": _normalize_num(era5_wind_dir_deg, 1),
        "era5_wind_speed_ms": _normalize_num(era5_wind_speed_ms, 2),
        "flux_rate_t_hr": _normalize_num(flux_rate_t_hr, 2),
        "issued_at_utc": now_iso,
        "lat": _normalize_num(lat, 4),
        "lon": _normalize_num(lon, 4),
        "manifest_version": "1.0",
        "screening_granule_id": screening_granule_id,
        "stage": stage_str,
        "suitable_followup_count": int(suitable_followup_count),
    }

    canonical_bytes = json.dumps(canonical_payload, sort_keys=True, separators=(",", ":")).encode("utf-8")
    canonical_sha256 = hashlib.sha256(canonical_bytes).hexdigest()
    signature_hex = priv.sign(canonical_bytes).hex().lower()

    return SignedEvidenceManifest(
        manifest_version="1.0",
        case_id=case_id,
        lat=round(float(lat), 4),
        lon=round(float(lon), 4),
        stage=WorkflowStage(stage_str) if stage_str in WorkflowStage.__members__ else WorkflowStage.SCREENING,
        screening_granule_id=screening_granule_id,
        confirmation_scene_id=confirmation_scene_id,
        claim_rung=ClaimRung(rung_str) if rung_str in ClaimRung.__members__ else ClaimRung.ABSTAIN,
        enhancement_ppb=round(float(enhancement_ppb), 1),
        flux_rate_t_hr=round(float(flux_rate_t_hr), 2) if flux_rate_t_hr is not None else None,
        era5_wind_speed_ms=round(float(era5_wind_speed_ms), 2),
        era5_wind_dir_deg=round(float(era5_wind_dir_deg), 1),
        analyst_decision=AnalystDecision(decision_str) if decision_str in AnalystDecision.__members__ else AnalystDecision.PENDING,
        suitable_followup_count=int(suitable_followup_count),
        issued_at_utc=now_iso,
        canonical_sha256=canonical_sha256,
        ed25519_signature_hex=signature_hex,
        public_key_hex=pub_hex,
    )


# --- Legacy Backward-Compatible Helpers for Existing Tests ---

class EvidencePacket(BaseModel):
    """Auditable, cryptographically sealed climate action evidence packet."""
    schema_version: str = "1.0"
    generated_at: float = Field(default_factory=time.time)
    case: dict[str, Any]
    detection: dict[str, Any]
    provenance: dict[str, Any]
    scientific_boundary: dict[str, Any]
    temporal_history: Optional[dict[str, Any]] = None
    actions: list[dict[str, Any]] = Field(default_factory=list)
    packet_sha256: str = ""

    def compute_sha256(self) -> str:
        data = self.model_dump(mode="json")
        data["packet_sha256"] = ""
        canonical_str = json.dumps(data, sort_keys=True, separators=(",", ":"))
        return hashlib.sha256(canonical_str.encode("utf-8")).hexdigest()

    def seal(self) -> EvidencePacket:
        self.packet_sha256 = self.compute_sha256()
        return self

    def verify_integrity(self) -> bool:
        if not self.packet_sha256:
            return False
        return self.compute_sha256() == self.packet_sha256


class EvidencePacketBuilder:
    """Builds cryptographically sealed evidence packets for regulatory and stakeholder reporting."""

    @classmethod
    def build_packet(
        cls,
        case: dict[str, Any],
        detection: dict[str, Any],
        provenance: dict[str, Any],
        scientific_boundary: dict[str, Any],
        temporal_history: Optional[dict[str, Any]] = None,
        actions: Optional[list[dict[str, Any]]] = None,
    ) -> EvidencePacket:
        claim_level = scientific_boundary.get("claim_level", "")
        if "mitigat" in claim_level.lower() and not actions:
            raise ValueError("Claim level cannot assert mitigation without verified stakeholder action")

        packet = EvidencePacket(
            case=case,
            detection=detection,
            provenance=provenance,
            scientific_boundary=scientific_boundary,
            temporal_history=temporal_history,
            actions=actions or [],
        )
        return packet.seal()
