"""M7 Tests: End-to-End Pilot Workflow and Acceptance Gate."""
import json
import pytest
from starlette.testclient import TestClient

from archen.alerts.dispatcher import AlertDispatcher
from archen.api.app import create_app
from archen.domain.contracts import AOI
from archen.pipeline.screening import ScientificScreeningEngine
from archen.reports.evidence_packet import EvidencePacketBuilder
from archen.reports.synthesis import NarrativeSynthesizer
from archen.store.repository import ArchenRepository


@pytest.fixture
def repo(tmp_path):
    return ArchenRepository(db_path=str(tmp_path / "test_m7.db"))


@pytest.fixture
def client(tmp_path):
    app = create_app(db_path=str(tmp_path / "test_m7_api.db"))
    with TestClient(app) as c:
        yield c


def test_complete_pilot_lifecycle(repo):
    """End-to-end lifecycle: AOI -> screening -> detection -> case -> action -> reobservation -> packet -> narrative -> outbox -> audit."""
    aoi = AOI(
        aoi_id="aoi-rajasthan-01",
        org_id="org-energy-corp",
        name="Barmer Energy Basin",
        min_lat=25.0, min_lon=71.0,
        max_lat=26.5, max_lon=72.5,
    )
    # 1. Scientific Screening
    cand = ScientificScreeningEngine.screen_candidate(
        candidate_id="cand-m7-01",
        lat=25.75, lon=71.40,
        sensor="TROPOMI",
        source_product_id="S5P_NRTI_L2__CH4____001.nc",
        qa_score=0.88,
        wind_speed=4.2,
        wind_direction_deg=180.0,
        aois=[aoi],
    )
    assert cand.aoi_id == "aoi-rajasthan-01"
    assert cand.claim_level == "REGIONAL_ANOMALY"

    # 2. Ingest detection
    track_id = repo.upsert_detection("det-m7-01", "S5P_001", 25.75, 71.40, 1450.0, "VERIFIED", 0.91, ts=1700000000.0)
    assert track_id.startswith("track-")

    # 3. Create Case
    case_id = repo.create_case("case-m7-01", "org-energy-corp", "det-m7-01", "Barmer Flare Anomaly")
    repo.append_audit_event("analyst", "CREATE_CASE", "case", case_id, {"track_id": track_id}, "org-energy-corp")

    # 4. Record Action
    action_id = repo.add_case_action("act-m7-01", case_id, "OPTICAL_GAS_IMAGING", "FLIR scan confirmed packing leak", "field_lead")
    repo.append_audit_event("field_lead", "ACTION_OGI", "action", action_id, {}, "org-energy-corp")
    assert repo.get_case(case_id)["status"] == "ACTION_REPORTED"

    # 5. Repeat Observation Updates Case
    repo.upsert_detection("det-m7-02", "S5P_002", 25.7503, 71.4001, 1500.0, "VERIFIED", 0.92, ts=1700086400.0)
    assert repo.get_case(case_id)["status"] == "RE_OBSERVED"

    # 6. Sealed Evidence Packet
    packet = EvidencePacketBuilder.build_packet(
        case=repo.get_case(case_id),
        detection={"det_id": "det-m7-01", "lat": 25.75, "lon": 71.40, "kg_per_hour": 1500.0},
        provenance={"sensor": "TROPOMI", "provider": "CDSE"},
        scientific_boundary={"claim_level": cand.claim_level, "facility_attribution_permitted": False},
        actions=repo.list_case_actions(case_id),
    )
    assert packet.verify_integrity()

    # 7. AI Executive Narrative
    narrative = NarrativeSynthesizer.synthesize(packet.model_dump(mode="json"))
    assert "TROPOMI" in narrative.executive_summary
    assert "PROHIBITED" in narrative.claim_boundary_notice

    # 8. Outbox Delivery
    repo.enqueue_alert("det-m7-01", json.dumps({"case_id": case_id}))
    dispatcher = AlertDispatcher(repo=repo, webhook_url=None)
    results = dispatcher.drain_outbox()
    assert len(results) >= 1

    # 9. Audit Trail
    trail = repo.get_audit_trail(org_id="org-energy-corp")
    assert len(trail) >= 2
    # Verify cryptographic chaining in chronological order
    chrono = list(reversed(trail))
    for i in range(1, len(chrono)):
        assert chrono[i]["prev_hash"] == chrono[i-1]["event_hash"]


def test_offline_demo_readiness(client):
    res_health = client.get("/health")
    assert res_health.status_code == 200
    res_replay = client.get("/replay/reference")
    assert res_replay.status_code == 200
    assert res_replay.json()["mode"] == "DEMO / HISTORICAL"
