"""M8 Tests: 6-Step Operational Lifecycle, Ed25519 Cryptographic Manifests, and Outbox Receipts (Blueprint Section 5)."""
import pytest
from starlette.testclient import TestClient

from archen.api.app import create_app
from archen.domain.enums import AnalystDecision, ClaimRung, DeliveryStatus, WorkflowStage
from archen.reports.evidence_packet import get_public_key_hex


@pytest.fixture
def client(tmp_path):
    app = create_app(db_path=str(tmp_path / "test_m8_operational.db"))
    with TestClient(app) as c:
        yield c


def test_ed25519_pubkey_endpoint(client):
    res = client.get("/crypto/pubkey")
    assert res.status_code == 200
    data = res.json()
    assert data["algorithm"] == "Ed25519"
    assert len(data["public_key_hex"]) == 64
    assert data["public_key_hex"] == get_public_key_hex()


def test_live_orbits_sgp4_fleet(client):
    res = client.get("/orbits/live")
    assert res.status_code == 200
    sats = res.json()["satellites"]
    assert len(sats) == 5
    norads = [s["norad_id"] for s in sats]
    assert 43013 in norads  # Sentinel-5P
    assert 25544 in norads  # ISS EMIT
    assert 40697 in norads  # Sentinel-2A
    for s in sats:
        assert -90.0 <= s["lat"] <= 90.0
        assert -180.0 <= s["lon"] <= 180.0
        assert s["alt_km"] > 300.0
        assert s["velocity_kms"] > 6.0


def test_initial_cases_seeded_and_signed(client):
    res = client.get("/cases")
    assert res.status_code == 200
    cases = res.json()
    assert len(cases) >= 6
    case_ids = [c["case_id"] for c in cases]
    assert "AR-00421" in case_ids
    assert "AR-00504" in case_ids

    # Verify manifest integrity
    c = next(x for x in cases if x["case_id"] == "AR-00421")
    assert c["signed_manifest"]["manifest_version"] == "1.0"
    assert len(c["signed_manifest"]["canonical_sha256"]) == 64
    assert len(c["signed_manifest"]["ed25519_signature_hex"]) == 128


def test_step4_gate_blocks_unapproved_dispatch(client):
    """Enforce Blueprint Rule: Step 5 dispatch must be forbidden if Step 4 is not APPROVED."""
    # AR-00421 starts at SCREENING with PENDING decision
    res = client.post(
        "/cases/AR-00421/dispatch",
        json={"channel": "LOOPBACK_WEBHOOK", "destination": "https://httpbin.org/post"},
    )
    assert res.status_code == 403
    assert "Human analyst approval" in res.json()["detail"]


def test_full_6_step_operational_lifecycle(client):
    # Step 1: Scan live coordinate to create new case
    scan_res = client.post(
        "/cases/scan-live",
        json={
            "lat": 43.6532,
            "lon": 51.1601,
            "title": "Mangystau Active Wellhead 303",
            "basin": "Mangystau Basin",
        },
    )
    assert scan_res.status_code == 200
    case = scan_res.json()
    cid = case["case_id"]
    assert cid.startswith("AR-")
    assert case["screening"]["passed"]

    # Step 2: High-Res Confirmation
    conf_res = client.post(f"/cases/{cid}/confirm")
    assert conf_res.status_code == 200
    case = conf_res.json()
    assert case["confirmation"] is not None

    # Step 3: Challenge & Claim Engine
    chal_res = client.post(f"/cases/{cid}/challenge")
    assert chal_res.status_code == 200
    case = chal_res.json()
    assert case["stage"] == WorkflowStage.HUMAN_REVIEW.value
    assert case["challenge"]["assigned_rung"] in (ClaimRung.RUNG_3_QUANTIFIED.value, ClaimRung.ABSTAIN.value)

    # Step 4: Mandatory Human Review
    rev_res = client.post(
        f"/cases/{cid}/review",
        json={
            "analyst_name": "Elena Rostova",
            "analyst_email": "e.rostova@archen.earth",
            "decision": AnalystDecision.APPROVED.value,
            "notes": "Corroborated 20m SWIR Band 12 absorption anomaly with ERA5 wind corridor.",
        },
    )
    assert rev_res.status_code == 200
    case = rev_res.json()
    assert case["analyst_review"]["decision"] == AnalystDecision.APPROVED.value

    # Step 5A: Dispatch with Simulated Failure (to test retry pathway)
    fail_res = client.post(
        f"/cases/{cid}/dispatch",
        json={
            "channel": "LOOPBACK_WEBHOOK",
            "destination": "https://httpbin.org/post",
            "simulate_failure": True,
        },
    )
    assert fail_res.status_code == 200
    fail_data = fail_res.json()
    receipt = fail_data["receipt"]
    assert receipt["status"] == DeliveryStatus.FAILED.value
    assert receipt["http_status_code"] == 503

    # Step 5B: Retry Delivery (Recovers to DELIVERED)
    retry_res = client.post(f"/cases/{cid}/retry-delivery/{receipt['receipt_id']}")
    assert retry_res.status_code == 200
    retry_data = retry_res.json()
    delivered_receipt = retry_data["receipt"]
    assert delivered_receipt["status"] == DeliveryStatus.DELIVERED.value
    assert delivered_receipt["attempt_count"] == 2
    assert delivered_receipt["http_status_code"] == 200

    # Step 5C: Document Operator Action
    fix_res = client.post(
        f"/cases/{cid}/record-fix",
        json={
            "operator_name": "Karachaganak Field Services",
            "action_summary": "Replaced manifold isolation gasket; flare header depressurized.",
            "document_ref": "KZ-WO-4912",
        },
    )
    assert fix_res.status_code == 200
    case = fix_res.json()
    assert case["stage"] == WorkflowStage.FOLLOW_UP.value
    assert len(case["documented_actions"]) >= 1

    # Step 6: Follow-Up Satellite Verification
    follow_res = client.post(f"/cases/{cid}/followup")
    assert follow_res.status_code == 200
    case = follow_res.json()
    assert case["followup"]["suitable_observations_count"] >= 0
    assert (
        "Not detected" in case["followup"]["status_statement"]
        or "Verified stopped" in case["followup"]["status_statement"]
        or "Awaiting" in case["followup"]["status_statement"]
    )
