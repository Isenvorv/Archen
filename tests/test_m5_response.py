"""M5 Tests: Mitigation Cases, Action Tracking, and Defensible Evidence Packets."""
import pytest
from starlette.testclient import TestClient

from archen.api.app import create_app
from archen.reports.evidence_packet import EvidencePacketBuilder
from archen.store.repository import ArchenRepository


@pytest.fixture
def repo(tmp_path):
    return ArchenRepository(db_path=str(tmp_path / "test_m5.db"))


@pytest.fixture
def client(tmp_path):
    app = create_app(db_path=str(tmp_path / "test_m5_api.db"))
    with TestClient(app) as c:
        yield c


def test_case_action_advancement_and_reobservation(repo):
    # 1. Create detection and case
    repo.upsert_detection("det-01", "S5P_001", 25.75, 71.40, 1200.0, "VERIFIED", 0.88, ts=1700000000.0)
    repo.create_case("case-01", "org-energy", "det-01", "Barmer Flare Anomaly")

    c = repo.get_case("case-01")
    assert c["status"] == "NEW"

    # 2. Record action
    repo.add_case_action("act-01", "case-01", "VALVE_REPAIR", "Replaced leaking gasket", "ops_team")
    c_updated = repo.get_case("case-01")
    assert c_updated["status"] == "ACTION_REPORTED"

    # 3. Next day re-observation updates case to RE_OBSERVED
    repo.upsert_detection("det-02", "S5P_002", 25.7502, 71.4001, 1300.0, "VERIFIED", 0.90, ts=1700086400.0)
    c_reobs = repo.get_case("case-01")
    assert c_reobs["status"] == "RE_OBSERVED"


def test_evidence_packet_sha256_sealing():
    packet = EvidencePacketBuilder.build_packet(
        case={"case_id": "case-01", "title": "Audit Case"},
        detection={"det_id": "det-01", "kg_per_hour": 1400.0, "verdict": "VERIFIED"},
        provenance={"sensor": "TROPOMI", "provider": "CDSE"},
        scientific_boundary={"claim_level": "REGIONAL_ANOMALY", "facility_attribution_permitted": False},
        actions=[{"action_type": "INSPECTION", "performed_by": "crew_1"}],
    )
    assert packet.packet_sha256 != ""
    assert packet.verify_integrity()

    # Tampering with payload invalidates seal
    packet.detection["kg_per_hour"] = 200.0
    assert not packet.verify_integrity()


def test_evidence_packet_rejects_false_mitigation():
    """Blueprint Rule 5: Cannot assert mitigation without verified action."""
    with pytest.raises(ValueError, match="cannot assert mitigation without verified stakeholder action"):
        EvidencePacketBuilder.build_packet(
            case={"case_id": "case-02"},
            detection={"det_id": "det-02"},
            provenance={"sensor": "TROPOMI"},
            scientific_boundary={"claim_level": "MITIGATED_BY_NON_DETECTION"},
            actions=[],  # Empty actions
        )


def test_api_case_endpoints(client):
    headers = {"X-Org-Id": "org-test"}
    client.post("/cases", json={"case_id": "case-api-01", "det_id": "det-01", "title": "Field Case"}, headers=headers)
    client.post("/cases/case-api-01/actions", json={"action_type": "FLIR_SCAN", "description": "Thermal drone scan"}, headers=headers)

    res = client.get("/cases/case-api-01/evidence-packet")
    assert res.status_code == 200
    pkt = res.json()
    assert pkt["packet_sha256"] != ""
    assert len(pkt["actions"]) == 1
