"""Scientific screening pipeline, AOI intersection, and deterministic claim policy (Blueprint Section 1 & 3)."""
from __future__ import annotations

from typing import Optional
from archen.config import CALM_WIND_THRESHOLD_MS, TROPOMI_QA_THRESHOLD
from archen.domain.contracts import AOI, ScreenedCandidate, WindCorridor
from archen.domain.enums import Verdict


class ScientificScreeningEngine:
    """Enforces Blueprint Section 1 scientific rules and candidate screening."""

    @classmethod
    def screen_candidate(
        cls,
        candidate_id: str,
        lat: float,
        lon: float,
        sensor: str,
        source_product_id: str,
        qa_score: float,
        wind_speed: float,
        wind_direction_deg: float,
        plume_axis_deg: Optional[float] = None,
        aois: Optional[list[AOI]] = None,
        raw_verdict: Verdict = Verdict.VERIFIED,
    ) -> ScreenedCandidate:
        """Screen candidate against non-negotiable science boundaries."""
        # 1. Match AOI
        matching_aoi: Optional[AOI] = None
        if aois:
            for aoi in aois:
                if aoi.contains(lat, lon):
                    matching_aoi = aoi
                    break

        corridor = WindCorridor.from_wind(wind_speed, wind_direction_deg)

        # 2. Science Rule 8: Low QA (< 0.5) must result in ABSTAIN
        if qa_score < TROPOMI_QA_THRESHOLD:
            return ScreenedCandidate(
                candidate_id=candidate_id,
                lat=lat,
                lon=lon,
                sensor=sensor,
                source_product_id=source_product_id,
                qa_score=qa_score,
                aoi_id=matching_aoi.aoi_id if matching_aoi else None,
                aoi_name=matching_aoi.name if matching_aoi else None,
                verdict=Verdict.ABSTAIN,
                claim_level="ABSTAIN_LOW_QA",
                facility_attribution_permitted=False,
                corridor=corridor,
                provenance={"source_product_id": source_product_id, "reason": "qa_score_below_0.5"},
            )

        # 3. Science Rule: Calm wind (< 0.5 m/s) cannot evaluate transport corridor
        if wind_speed < CALM_WIND_THRESHOLD_MS or corridor.calm_wind:
            return ScreenedCandidate(
                candidate_id=candidate_id,
                lat=lat,
                lon=lon,
                sensor=sensor,
                source_product_id=source_product_id,
                qa_score=qa_score,
                aoi_id=matching_aoi.aoi_id if matching_aoi else None,
                aoi_name=matching_aoi.name if matching_aoi else None,
                verdict=Verdict.ABSTAIN,
                claim_level="ABSTAIN_CALM_WIND",
                facility_attribution_permitted=False,
                corridor=corridor,
                provenance={"source_product_id": source_product_id, "reason": "calm_wind_under_0.5ms"},
            )

        # 4. Science Rule 2: TROPOMI-only cannot attribute facility
        if sensor.upper().startswith("TROPOMI") or sensor.upper().startswith("S5P"):
            facility_permitted = False
            claim_level = "REGIONAL_ANOMALY" if raw_verdict == Verdict.VERIFIED else raw_verdict.value
        else:
            facility_permitted = True
            claim_level = "POINT_SOURCE_CONFIRMED" if raw_verdict == Verdict.VERIFIED else raw_verdict.value

        aligned = corridor.is_aligned_with_plume(plume_axis_deg) if plume_axis_deg is not None else True

        return ScreenedCandidate(
            candidate_id=candidate_id,
            lat=lat,
            lon=lon,
            sensor=sensor,
            source_product_id=source_product_id,
            qa_score=qa_score,
            aoi_id=matching_aoi.aoi_id if matching_aoi else None,
            aoi_name=matching_aoi.name if matching_aoi else None,
            verdict=raw_verdict,
            claim_level=claim_level,
            facility_attribution_permitted=facility_permitted,
            corridor=corridor,
            provenance={
                "source_product_id": source_product_id,
                "sensor": sensor,
                "qa_score": qa_score,
                "wind_alignment": aligned,
            },
        )
