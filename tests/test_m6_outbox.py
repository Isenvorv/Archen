"""M6 Tests: AI Narrative Synthesis with Deterministic Baseline and Outbox Alerting."""
import json
import pytest
from starlette.testclient import TestClient

from archen.alerts.dispatcher import AlertDispatcher
from archen.api.app import create_app
from archen.domain.enums import AlertStatus
from archen.reports.synthesis import NarrativeSynthesizer
from archen.store.repository import ArchenRepository


@pytest.fixture
def repo(tmp_path):
    return ArchenRepository(db_path=str(tmp_path / "test_m6.db"))


@pytest.fixture
def client(tmp_path):
    app = create_app(db_path=str(tmp_path / "test_m6_api.db"))
    with TestClient(app) as c:
        yield c


def test_narrative_synthesis_tropomi_boundary():
    packet = {
        "case": {"case_id": "c-01"},
        "detection": {"det_id": "d-01", "lat": 25.75, "lon": 71.40, "kg_per_hour": 1420.0},
        "provenance": {"sensor": "TROPOMI", "source_product_id": "S5P_NRTI_001.nc"},
        "scientific_boundary": {
            "claim_level": "REGIONAL_ANOMALY",
            "facility_attribution_permitted": False,
            "qa_score": 0.88,
            "wind_speed_m_s": 4.0,
            "wind_corridor_aligned": True,
        },
        "actions": [],
    }
    report = NarrativeSynthesizer.synthesize(packet)
    assert report.is_fallback
    assert "TROPOMI" in report.executive_summary
    assert "cannot attribute emissions to a specific facility" in report.executive_summary
    assert "PROHIBITED" in report.claim_boundary_notice


def test_narrative_synthesis_emit_point_source():
    packet = {
        "case": {"case_id": "c-02"},
        "detection": {"det_id": "d-02", "lat": 31.80, "lon": -103.50, "kg_per_hour": 2850.0},
        "provenance": {"sensor": "EMIT", "source_product_id": "EMIT_L2B_001.tif"},
        "scientific_boundary": {
            "claim_level": "POINT_SOURCE_CONFIRMED",
            "facility_attribution_permitted": True,
            "qa_score": 0.95,
            "wind_speed_m_s": 3.0,
            "wind_corridor_aligned": True,
        },
        "actions": [{"action_type": "GASKET_REPLACED"}],
    }
    report = NarrativeSynthesizer.synthesize(packet)
    assert "EMIT" in report.executive_summary
    assert "point-source" in report.executive_summary
    assert "PERMITTED" in report.claim_boundary_notice


def test_outbox_transactional_lifecycle_and_stale_recovery(repo):
    payload = json.dumps({"det_id": "det-outbox", "kg_per_hour": 1500.0})
    outbox_id = repo.enqueue_alert("det-outbox", payload)
    assert outbox_id is not None

    # Initial state is PENDING
    pending = repo.list_outbox(status="PENDING")
    assert any(r["outbox_id"] == outbox_id for r in pending)

    # Dispatcher processes, atomically claims, and transitions to SENT
    dispatcher = AlertDispatcher(repo=repo, webhook_url=None)
    results = dispatcher.drain_outbox()
    assert any(r["det_id"] == "det-outbox" and r["status"] == AlertStatus.SENT for r in results)

    rows = repo.list_outbox()
    assert next(r for r in rows if r["outbox_id"] == outbox_id)["status"] == "SENT"

    # Subsequent drain has nothing pending
    assert len(dispatcher.drain_outbox()) == 0


def test_outbox_simulated_outage_backoff(repo):
    payload = json.dumps({"det_id": "det-outage", "kg_per_hour": 800.0})
    outbox_id = repo.enqueue_alert("det-outage", payload)

    dispatcher = AlertDispatcher(repo=repo, webhook_url="http://fake.local", simulate_outage=True)
    results = dispatcher.drain_outbox(max_attempts=3)
    assert any(r["det_id"] == "det-outage" and r["status"] == AlertStatus.FAILED for r in results)


def test_api_narrative_endpoint(client):
    headers = {"X-Org-Id": "org-test"}
    client.post("/cases", json={"case_id": "case-ai-01", "det_id": "det-01", "title": "Field Case"}, headers=headers)
    res = client.get("/cases/case-ai-01/narrative")
    assert res.status_code == 200
    assert "executive_summary" in res.json()
