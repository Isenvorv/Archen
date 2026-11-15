"""M3 Tests: Scientific Screening, Wind Corridor Alignment, and Claim Boundaries."""
import pytest
from archen.domain.contracts import AOI, WindCorridor
from archen.domain.enums import Verdict
from archen.pipeline.screening import ScientificScreeningEngine


@pytest.fixture
def aoi():
    return AOI(
        aoi_id="aoi-barmer",
        org_id="org-energy",
        name="Barmer Basin",
        min_lat=25.0, min_lon=71.0,
        max_lat=26.5, max_lon=72.5,
        created_at=1700000000.0,
    )


def test_wind_corridor_dispersion():
    # Wind from 0 deg (North) -> blows to 180 deg (South)
    corridor = WindCorridor.from_wind(speed=4.0, direction_deg=0.0, half_width_deg=25.0)
    assert corridor.downwind_angle_deg == 180.0
    assert not corridor.calm_wind
    assert corridor.is_aligned_with_plume(185.0)
    assert not corridor.is_aligned_with_plume(90.0)


def test_screening_tropomi_regional_boundary_enforcement(aoi):
    """Blueprint Rule 2: TROPOMI cannot attribute facility -> REGIONAL_ANOMALY."""
    cand = ScientificScreeningEngine.screen_candidate(
        candidate_id="cand-01",
        lat=25.75, lon=71.40,
        sensor="TROPOMI",
        source_product_id="S5P_NRTI_CH4_001.nc",
        qa_score=0.88,
        wind_speed=4.0,
        wind_direction_deg=270.0,
        aois=[aoi],
        raw_verdict=Verdict.VERIFIED,
    )
    assert cand.aoi_id == "aoi-barmer"
    assert cand.claim_level == "REGIONAL_ANOMALY"
    assert not cand.facility_attribution_permitted


def test_screening_low_qa_abstention():
    """Blueprint Rule 8: Low QA score results in ABSTAIN."""
    cand = ScientificScreeningEngine.screen_candidate(
        candidate_id="cand-02",
        lat=25.0, lon=71.0,
        sensor="TROPOMI",
        source_product_id="S5P_NRTI_CH4_002.nc",
        qa_score=0.42,  # < 0.5
        wind_speed=3.5,
        wind_direction_deg=180.0,
    )
    assert cand.verdict == Verdict.ABSTAIN
    assert cand.claim_level == "ABSTAIN_LOW_QA"


def test_screening_calm_wind_abstention():
    """Blueprint Rule 8: Calm wind (< 0.5 m/s) results in ABSTAIN."""
    cand = ScientificScreeningEngine.screen_candidate(
        candidate_id="cand-03",
        lat=25.0, lon=71.0,
        sensor="TROPOMI",
        source_product_id="S5P_NRTI_CH4_003.nc",
        qa_score=0.85,
        wind_speed=0.2,  # Calm wind
        wind_direction_deg=0.0,
    )
    assert cand.verdict == Verdict.ABSTAIN
    assert cand.claim_level == "ABSTAIN_CALM_WIND"
