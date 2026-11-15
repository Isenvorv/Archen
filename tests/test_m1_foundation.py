"""M1 Tests: Provider Registry, Multi-Tenant AOIs, and Cryptographic Audit Chain."""
import pytest
from starlette.testclient import TestClient

from archen.api.app import create_app
from archen.domain.contracts import AOI, ProviderProduct
from archen.domain.enums import IngestionStatus, Provider
from archen.store.repository import ArchenRepository


@pytest.fixture
def repo(tmp_path):
    return ArchenRepository(db_path=str(tmp_path / "test_m1.db"))


@pytest.fixture
def client(tmp_path):
    app = create_app(db_path=str(tmp_path / "test_m1_api.db"))
    with TestClient(app) as c:
        yield c


def test_provider_product_registration(repo):
    prod = ProviderProduct(
        provider=Provider.CDSE,
        collection="Sentinel-5P L2 CH4 NRTI",
        provider_product_id="S5P_NRTI_L2__CH4____20261024T103000_20261024T103500_12345_02_020400_20261024T120000.nc",
        product_version="020400",
        sensing_start="2026-10-24T10:30:00Z",
        sensing_end="2026-10-24T10:35:00Z",
        discovered_at="2026-10-24T11:00:00Z",
        license_id="copernicus-legal-notice",
        ingestion_status=IngestionStatus.DISCOVERED,
    )
    prod_id = repo.record_provider_product(prod)
    assert prod_id.startswith("prod-")

    products = repo.list_provider_products()
    assert len(products) == 1
    assert products[0]["provider"] == "CDSE"
    assert products[0]["ingestion_status"] == "DISCOVERED"


def test_multi_tenant_aoi_isolation(repo):
    aoi1 = AOI(aoi_id="aoi-01", org_id="org-alpha", name="Basin Alpha", min_lat=20.0, min_lon=70.0, max_lat=25.0, max_lon=75.0)
    aoi2 = AOI(aoi_id="aoi-02", org_id="org-beta", name="Basin Beta", min_lat=30.0, min_lon=-105.0, max_lat=35.0, max_lon=-100.0)

    repo.create_aoi(aoi1)
    repo.create_aoi(aoi2)

    alpha_aois = repo.list_aois(org_id="org-alpha")
    assert len(alpha_aois) == 1
    assert alpha_aois[0]["name"] == "Basin Alpha"

    beta_aois = repo.list_aois(org_id="org-beta")
    assert len(beta_aois) == 1
    assert beta_aois[0]["name"] == "Basin Beta"


def test_cryptographic_audit_chain_integrity(repo):
    hash1 = repo.append_audit_event(
        actor="system", action="DISCOVER_SCENE", resource_type="product",
        resource_id="prod-01", details={"status": "DISCOVERED"}, org_id="org-alpha",
    )
    hash2 = repo.append_audit_event(
        actor="analyst", action="APPROVE_CASE", resource_type="case",
        resource_id="case-01", details={"action": "escalate"}, org_id="org-alpha",
    )

    trail = repo.get_audit_trail(org_id="org-alpha")
    assert len(trail) == 2
    # Newest event points to older event's hash
    assert trail[0]["prev_hash"] == trail[1]["event_hash"]
    # Genesis event points to 64 zeros
    assert trail[1]["prev_hash"] == "0" * 64


def test_api_foundation_endpoints(client):
    headers = {"X-Org-Id": "org-test"}
    res_aoi = client.post(
        "/aois",
        json={"aoi_id": "aoi-api-01", "org_id": "org-test", "name": "API AOI", "min_lat": 24.0, "min_lon": 71.0, "max_lat": 26.0, "max_lon": 73.0},
        headers=headers,
    )
    assert res_aoi.status_code == 200

    res_list = client.get("/aois", headers=headers)
    assert res_list.status_code == 200
    assert len(res_list.json()["aois"]) == 1
