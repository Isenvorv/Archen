"""Defensible Evidence Packet Generator with SHA-256 Tamper Evidence (Blueprint Section 6)."""
from __future__ import annotations

import hashlib
import json
import time
from typing import Any, Optional
from pydantic import BaseModel, Field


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
        # Enforce Rule 5: Non-detection cannot claim mitigation without verified field action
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
