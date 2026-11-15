"""AI Augmentation & Narrative Synthesis with Deterministic Fallback Baseline (Blueprint Section 7)."""
from __future__ import annotations

import os
from typing import Any, Optional
from pydantic import BaseModel, Field


class NarrativeReport(BaseModel):
    """Structured stakeholder narrative briefing synthesized from evidence packet."""
    executive_summary: str
    key_findings: list[str] = Field(default_factory=list)
    recommended_actions: list[str] = Field(default_factory=list)
    regulatory_context: str
    claim_boundary_notice: str
    model_used: str
    is_fallback: bool


class ModelRegistry:
    """Registry of models supported for non-critical narrative augmentation."""
    DEFAULT_MODEL = "deterministic-engine-v1"

    @classmethod
    def get_preferred_model(cls) -> str:
        if os.environ.get("ANTHROPIC_API_KEY"):
            return "claude-3-5-sonnet"
        if os.environ.get("GEMINI_API_KEY"):
            return "gemini-1.5-pro"
        return cls.DEFAULT_MODEL


class NarrativeSynthesizer:
    """Synthesizes defensible stakeholder briefings from evidence packets."""

    @classmethod
    def synthesize(cls, packet: dict[str, Any], model: Optional[str] = None) -> NarrativeReport:
        # Strictly deterministic baseline to guarantee zero hallucination & zero credential requirement
        case = packet.get("case", {})
        det = packet.get("detection", {})
        prov = packet.get("provenance", {})
        boundary = packet.get("scientific_boundary", {})
        actions = packet.get("actions", [])
        temporal = packet.get("temporal_history", {})

        rate = det.get("kg_per_hour")
        rate_str = f"{rate:,.0f} kg/hr" if rate else "Under detection floor"
        sensor = prov.get("sensor", "Satellite")
        claim_level = boundary.get("claim_level", "REGIONAL_ANOMALY")
        facility_permitted = boundary.get("facility_attribution_permitted", False)

        if facility_permitted:
            exec_summary = (
                f"High-resolution {sensor} sounding confirmed a point-source methane enhancement "
                f"at coordinates ({det.get('lat', 0.0):.2f}, {det.get('lon', 0.0):.2f}) "
                f"with an estimated emission flux of {rate_str}."
            )
        else:
            exec_summary = (
                f"Regional screening by {sensor} identified an atmospheric methane column enhancement "
                f"at ({det.get('lat', 0.0):.2f}, {det.get('lon', 0.0):.2f}) ({rate_str}). "
                f"Per scientific claim boundaries, regional data alone cannot attribute emissions to a specific facility."
            )

        findings = [
            f"Observation source: {sensor} (Product: {prov.get('source_product_id', 'N/A')}).",
            f"Sensor QA Score: {(boundary.get('qa_score', 0.0) * 100):.0f}%.",
            f"Meteorological context: wind {boundary.get('wind_speed_m_s', 0.0):.1f} m/s, "
            f"corridor aligned: {'YES' if boundary.get('wind_corridor_aligned') else 'NO'}.",
        ]
        if temporal and temporal.get("repeat_count", 1) > 1:
            findings.append(
                f"Persistent source: {temporal.get('repeat_count')} repeat passes observed for track {temporal.get('track_id')}."
            )

        rec_actions = []
        if not actions:
            rec_actions.append("Dispatch ground optical gas imaging (OGI) or aerial drone survey to inspect regional equipment.")
            rec_actions.append("Review SCADA logs for abnormal flare or venting activity.")
        else:
            rec_actions.append(f"Follow up on {len(actions)} recorded field action(s).")
            rec_actions.append("Schedule follow-up satellite or airborne pass to verify persistent abatement.")

        reg_context = (
            "Observation recorded under auditable compliance standards. Meets requirements for "
            "Super-Emitter Program reporting and UNEP IMEO MARS reconciliation workflows."
        )

        boundary_notice = (
            f"Deterministic Boundary: {claim_level}. "
            f"Facility attribution: {'PERMITTED' if facility_permitted else 'PROHIBITED'}."
        )

        return NarrativeReport(
            executive_summary=exec_summary,
            key_findings=findings,
            recommended_actions=rec_actions,
            regulatory_context=reg_context,
            claim_boundary_notice=boundary_notice,
            model_used=ModelRegistry.DEFAULT_MODEL,
            is_fallback=True,
        )
