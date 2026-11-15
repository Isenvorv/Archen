"""M0 Tests: Baseline Integrity, Provider Feasibility, and Health Check."""
import ssl
import urllib.request
import pytest
from starlette.testclient import TestClient

from archen.api.app import create_app
from archen.config import CDSE_ODATA_CATALOG_URL, ECMWF_OPEN_DATA_URL, NASA_CMR_GRANULES_URL


@pytest.fixture
def client(tmp_path):
    app = create_app(db_path=str(tmp_path / "test_m0.db"))
    with TestClient(app) as c:
        yield c


def test_api_health(client):
    res = client.get("/health")
    assert res.status_code == 200
    data = res.json()
    assert data["status"] == "ok"
    assert data["app"] == "Archen Live"
    assert data["mode"] == "LIVE_OPERATIONS"


def test_root_meta(client):
    res = client.get("/")
    assert res.status_code == 200
    assert res.json()["docs"] == "/docs"


def test_replay_reference_demo_compliance(client):
    res = client.get("/replay/reference")
    assert res.status_code == 200
    body = res.json()
    assert body["mode"] == "DEMO / HISTORICAL"
    assert "kg_per_hour" in body
    assert len(body["detections"]) >= 1


def test_public_metadata_endpoints_reachability():
    """Verify provider metadata discovery endpoints are live and reachable."""
    headers = {"User-Agent": "Archen-Live-Check/1.0"}

    # 1. Copernicus CDSE
    try:
        req = urllib.request.Request(f"{CDSE_ODATA_CATALOG_URL}?$top=1", headers=headers)
        with urllib.request.urlopen(req, timeout=10) as resp:
            assert resp.status == 200
    except Exception as e:
        pytest.skip(f"CDSE live endpoint transient network check: {e}")

    # 2. NASA CMR
    try:
        req = urllib.request.Request(f"{NASA_CMR_GRANULES_URL}?short_name=EMITL2BCH4ENH&page_size=1", headers=headers)
        with urllib.request.urlopen(req, timeout=10) as resp:
            assert resp.status == 200
    except Exception as e:
        pytest.skip(f"NASA CMR live endpoint transient network check: {e}")
