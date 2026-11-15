"""M2 Tests: Sentinel-5P TROPOMI Filename Parsing, Quality Gates, and Lineage Linking."""
import pytest
from archen.ingest.cdse import CDSEClient, TropomiSoundingParser
from archen.domain.contracts import IngestionStatus, Provider, ProviderProduct
from archen.store.repository import ArchenRepository


def test_s5p_filename_parsing():
    fname = "S5P_NRTI_L2__CH4____20261024T103000_20261024T103500_12345_02_020400_20261024T120000.nc"
    parsed = CDSEClient.parse_s5p_name(fname)
    assert parsed["valid"]
    assert parsed["mode"] == "NRTI"
    assert parsed["orbit"] == 12345
    assert parsed["processor_version"] == "020400"


def test_tropomi_qa_gate_rejection():
    """Blueprint Section 2.1: qa_value <= 0.5 must be filtered out."""
    res = TropomiSoundingParser.evaluate_sounding(
        ch4_bias_corrected_ppb=1950.0,
        qa_value=0.45,  # Below threshold
    )
    assert not res["valid"]
    assert res["reason"] == "low_qa_score"


def test_tropomi_coastal_mixed_pixel_rejection():
    """Blueprint Section 2.1: 0 < land_fraction < 0.8 mixed boundary pixels must be excluded."""
    res = TropomiSoundingParser.evaluate_sounding(
        ch4_bias_corrected_ppb=1980.0,
        qa_value=0.85,
        land_fraction=0.45,  # Coastal boundary mixed pixel
    )
    assert not res["valid"]
    assert res["reason"] == "coastal_boundary_mixed_pixel"


def test_tropomi_valid_anomaly_detection():
    """High QA, pure land pixel with column enhancement >= 35 ppb detected as anomaly."""
    res = TropomiSoundingParser.evaluate_sounding(
        ch4_bias_corrected_ppb=1955.0,
        qa_value=0.90,
        land_fraction=1.0,
        background_ppb=1900.0,
        enhancement_threshold_ppb=35.0,
    )
    assert res["valid"]
    assert res["is_anomaly"]
    assert res["enhancement_ppb"] == 55.0


def test_nrti_to_offl_lineage_linking(tmp_path):
    repo = ArchenRepository(db_path=str(tmp_path / "test_lineage.db"))
    nrti = ProviderProduct(
        provider=Provider.CDSE,
        collection="Sentinel-5P L2 CH4 NRTI",
        provider_product_id="S5P_NRTI_L2__CH4____001.nc",
        product_version="020400",
        sensing_start="2026-10-24T10:00:00Z",
        sensing_end="2026-10-24T10:05:00Z",
        discovered_at="2026-10-24T11:00:00Z",
        license_id="copernicus-legal-notice",
        ingestion_status=IngestionStatus.DISCOVERED,
    )
    repo.record_provider_product(nrti)

    # When OFFL arrives, link lineage
    repo.link_superseded_product(
        nrti_product_id="S5P_NRTI_L2__CH4____001.nc",
        offl_product_id="S5P_OFFL_L2__CH4____001.nc",
    )
    products = repo.list_provider_products()
    assert products[0]["ingestion_status"] == IngestionStatus.SUPERSEDED.value
    assert products[0]["superseded_by_id"] == "S5P_OFFL_L2__CH4____001.nc"
