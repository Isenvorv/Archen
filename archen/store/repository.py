"""SQLite persistence repository with transactional outbox and cryptographic audit chain."""
from __future__ import annotations

import hashlib
import json
import math
import sqlite3
import threading
import time
from typing import Any, Optional

from archen.config import DEFAULT_DB_PATH, DEDUP_RADIUS_M, DEDUP_WINDOW_HOURS
from archen.domain.contracts import AOI, DeliveryReceipt, OperationalCase, ProviderProduct
from archen.domain.enums import DeliveryStatus, IngestionStatus, WorkflowStage

_SCHEMA = """
CREATE TABLE IF NOT EXISTS provider_products (
    product_id TEXT PRIMARY KEY,
    provider TEXT NOT NULL,
    collection TEXT NOT NULL,
    provider_product_id TEXT NOT NULL UNIQUE,
    product_version TEXT NOT NULL,
    sensing_start TEXT NOT NULL,
    sensing_end TEXT NOT NULL,
    discovered_at TEXT NOT NULL,
    license_id TEXT NOT NULL,
    ingestion_status TEXT NOT NULL,
    geometry_json TEXT,
    asset_uri TEXT,
    sha256 TEXT,
    superseded_by_id TEXT,
    created_at REAL NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_products_status ON provider_products(ingestion_status);

CREATE TABLE IF NOT EXISTS aois (
    aoi_id TEXT PRIMARY KEY,
    org_id TEXT NOT NULL,
    name TEXT NOT NULL,
    min_lat REAL NOT NULL, min_lon REAL NOT NULL,
    max_lat REAL NOT NULL, max_lon REAL NOT NULL,
    created_at REAL NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_aois_org ON aois(org_id);

CREATE TABLE IF NOT EXISTS detections (
    det_id TEXT PRIMARY KEY,
    scene_id TEXT NOT NULL,
    lat REAL NOT NULL,
    lon REAL NOT NULL,
    kg_per_hour REAL,
    verdict TEXT NOT NULL,
    confidence REAL NOT NULL,
    first_seen REAL NOT NULL,
    last_seen REAL NOT NULL,
    repeat_count INTEGER NOT NULL DEFAULT 1,
    track_id TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_detections_lat_lon ON detections(lat, lon);
CREATE INDEX IF NOT EXISTS idx_detections_track ON detections(track_id);

CREATE TABLE IF NOT EXISTS mitigation_cases (
    case_id TEXT PRIMARY KEY,
    org_id TEXT NOT NULL,
    det_id TEXT NOT NULL,
    status TEXT NOT NULL,
    assigned_to TEXT,
    title TEXT NOT NULL,
    notes TEXT,
    created_at REAL NOT NULL,
    updated_at REAL NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_cases_org ON mitigation_cases(org_id);

CREATE TABLE IF NOT EXISTS case_actions (
    action_id TEXT PRIMARY KEY,
    case_id TEXT NOT NULL,
    action_type TEXT NOT NULL,
    description TEXT NOT NULL,
    performed_by TEXT NOT NULL,
    performed_at REAL NOT NULL,
    created_at REAL NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_case_actions_case ON case_actions(case_id);

CREATE TABLE IF NOT EXISTS alert_outbox (
    outbox_id TEXT PRIMARY KEY,
    det_id TEXT NOT NULL,
    payload_json TEXT NOT NULL,
    status TEXT NOT NULL,
    attempts INTEGER NOT NULL DEFAULT 0,
    created_at REAL NOT NULL,
    last_attempt_at REAL,
    last_error TEXT
);
CREATE INDEX IF NOT EXISTS idx_outbox_status ON alert_outbox(status);

CREATE TABLE IF NOT EXISTS audit_chain (
    event_id INTEGER PRIMARY KEY AUTOINCREMENT,
    ts REAL NOT NULL,
    org_id TEXT,
    actor TEXT NOT NULL,
    action TEXT NOT NULL,
    resource_type TEXT NOT NULL,
    resource_id TEXT NOT NULL,
    details_json TEXT,
    prev_hash TEXT NOT NULL,
    event_hash TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS operational_cases (
    case_id TEXT PRIMARY KEY,
    stage TEXT NOT NULL,
    payload_json TEXT NOT NULL,
    updated_at_utc TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS delivery_receipts (
    receipt_id TEXT PRIMARY KEY,
    case_id TEXT NOT NULL,
    channel TEXT NOT NULL,
    destination TEXT NOT NULL,
    status TEXT NOT NULL,
    http_status_code INTEGER,
    provider_message_id TEXT,
    attempt_count INTEGER NOT NULL,
    error_detail TEXT,
    payload_sha256 TEXT NOT NULL,
    dispatched_at_utc TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_delivery_case ON delivery_receipts(case_id);
"""

_EARTH_R_M = 6371000.0


def _haversine_m(lat1: float, lon1: float, lat2: float, lon2: float) -> float:
    phi1, phi2 = math.radians(lat1), math.radians(lat2)
    dphi = math.radians(lat2 - lat1)
    dlambda = math.radians(lon2 - lon1)
    a = math.sin(dphi / 2.0) ** 2 + math.cos(phi1) * math.cos(phi2) * math.sin(dlambda / 2.0) ** 2
    return 2.0 * _EARTH_R_M * math.asin(math.sqrt(max(0.0, min(1.0, a))))


class ArchenRepository:
    """Thread-safe SQLite storage for Archen Live."""

    def __init__(self, db_path: str = DEFAULT_DB_PATH):
        self.db_path = db_path
        self._lock = threading.RLock()
        self._conn = sqlite3.connect(db_path, check_same_thread=False)
        with self._lock:
            self._conn.executescript(_SCHEMA)
            self._conn.commit()

    def close(self) -> None:
        with self._lock:
            self._conn.close()

    # ---- Provider Products ------------------------------------------------

    def record_provider_product(self, product: ProviderProduct) -> str:
        import uuid
        prod_id = product.product_id or f"prod-{uuid.uuid4().hex[:8]}"
        with self._lock:
            self._conn.execute(
                """INSERT INTO provider_products
                (product_id, provider, collection, provider_product_id, product_version,
                 sensing_start, sensing_end, discovered_at, license_id, ingestion_status,
                 geometry_json, asset_uri, sha256, superseded_by_id, created_at)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
                ON CONFLICT(provider_product_id) DO UPDATE SET
                  ingestion_status=excluded.ingestion_status,
                  superseded_by_id=excluded.superseded_by_id""",
                (
                    prod_id,
                    product.provider.value if hasattr(product.provider, "value") else str(product.provider),
                    product.collection,
                    product.provider_product_id,
                    product.product_version,
                    product.sensing_start,
                    product.sensing_end,
                    product.discovered_at,
                    product.license_id,
                    product.ingestion_status.value if hasattr(product.ingestion_status, "value") else str(product.ingestion_status),
                    product.geometry_json,
                    product.asset_uri,
                    product.sha256,
                    product.superseded_by_id,
                    product.created_at,
                ),
            )
            self._conn.commit()
        return prod_id

    def list_provider_products(self, limit: int = 50) -> list[dict[str, Any]]:
        with self._lock:
            rows = self._conn.execute(
                "SELECT product_id, provider, collection, provider_product_id, product_version, "
                "sensing_start, sensing_end, discovered_at, license_id, ingestion_status, "
                "asset_uri, sha256, superseded_by_id, created_at FROM provider_products "
                "ORDER BY created_at DESC LIMIT ?",
                (limit,),
            ).fetchall()
        cols = [
            "product_id", "provider", "collection", "provider_product_id", "product_version",
            "sensing_start", "sensing_end", "discovered_at", "license_id", "ingestion_status",
            "asset_uri", "sha256", "superseded_by_id", "created_at",
        ]
        return [dict(zip(cols, r)) for r in rows]

    def link_superseded_product(self, nrti_product_id: str, offl_product_id: str) -> None:
        with self._lock:
            self._conn.execute(
                "UPDATE provider_products SET ingestion_status = ?, superseded_by_id = ? "
                "WHERE provider_product_id = ?",
                (IngestionStatus.SUPERSEDED.value, offl_product_id, nrti_product_id),
            )
            self._conn.commit()

    # ---- AOIs ------------------------------------------------------------

    def create_aoi(self, aoi: AOI) -> str:
        with self._lock:
            self._conn.execute(
                "INSERT INTO aois (aoi_id, org_id, name, min_lat, min_lon, max_lat, max_lon, created_at) "
                "VALUES (?, ?, ?, ?, ?, ?, ?, ?) ON CONFLICT(aoi_id) DO UPDATE SET name=excluded.name",
                (aoi.aoi_id, aoi.org_id, aoi.name, aoi.min_lat, aoi.min_lon, aoi.max_lat, aoi.max_lon, aoi.created_at),
            )
            self._conn.commit()
        return aoi.aoi_id

    def list_aois(self, org_id: str) -> list[dict[str, Any]]:
        with self._lock:
            rows = self._conn.execute(
                "SELECT aoi_id, org_id, name, min_lat, min_lon, max_lat, max_lon, created_at "
                "FROM aois WHERE org_id = ?",
                (org_id,),
            ).fetchall()
        return [
            {
                "aoi_id": r[0], "org_id": r[1], "name": r[2],
                "bbox": [r[3], r[4], r[5], r[6]], "created_at": r[7],
            }
            for r in rows
        ]

    # ---- Detections & Deduplication ---------------------------------------

    def upsert_detection(
        self, det_id: str, scene_id: str, lat: float, lon: float,
        kg_per_hour: float, verdict: str, confidence: float,
        ts: Optional[float] = None
    ) -> str:
        now = ts if ts is not None else time.time()
        with self._lock:
            # Check existing det_id
            row = self._conn.execute("SELECT track_id FROM detections WHERE det_id = ?", (det_id,)).fetchone()
            if row:
                self._conn.execute(
                    "UPDATE detections SET last_seen = MAX(last_seen, ?), kg_per_hour = MAX(kg_per_hour, ?) WHERE det_id = ?",
                    (now, kg_per_hour, det_id),
                )
                self._conn.commit()
                return row[0]

            # Spatial dedup prefilter (~200m)
            dlat = DEDUP_RADIUS_M / 111320.0
            dlon = DEDUP_RADIUS_M / (111320.0 * max(math.cos(math.radians(lat)), 0.01))
            candidates = self._conn.execute(
                "SELECT det_id, track_id, first_seen, last_seen, lat, lon FROM detections "
                "WHERE verdict = ? AND lat BETWEEN ? AND ? AND lon BETWEEN ? AND ?",
                (verdict, lat - dlat, lat + dlat, lon - dlon, lon + dlon),
            ).fetchall()

            for r_det, r_track, r_first, r_last, r_lat, r_lon in candidates:
                dist = _haversine_m(lat, lon, r_lat, r_lon)
                in_time = (r_first - DEDUP_WINDOW_HOURS * 3600) <= now <= (r_last + DEDUP_WINDOW_HOURS * 3600)
                if dist <= DEDUP_RADIUS_M and in_time:
                    self._conn.execute(
                        "UPDATE detections SET repeat_count = repeat_count + 1, "
                        "first_seen = MIN(first_seen, ?), last_seen = MAX(last_seen, ?), "
                        "kg_per_hour = MAX(kg_per_hour, ?) WHERE det_id = ?",
                        (now, now, kg_per_hour, r_det),
                    )
                    # Advance existing cases for this detection to RE_OBSERVED
                    self._conn.execute(
                        "UPDATE mitigation_cases SET status = 'RE_OBSERVED', updated_at = ? "
                        "WHERE det_id = ? AND status IN ('ACTION_REPORTED', 'RESOLVED')",
                        (now, r_det),
                    )
                    self._conn.commit()
                    return r_track

            track_id = f"track-{det_id}"
            self._conn.execute(
                "INSERT INTO detections (det_id, scene_id, lat, lon, kg_per_hour, verdict, "
                "confidence, first_seen, last_seen, repeat_count, track_id) "
                "VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 1, ?)",
                (det_id, scene_id, lat, lon, kg_per_hour, verdict, confidence, now, now, track_id),
            )
            self._conn.commit()
            return track_id

    def get_detection(self, det_id: str) -> Optional[dict[str, Any]]:
        with self._lock:
            r = self._conn.execute(
                "SELECT det_id, scene_id, lat, lon, kg_per_hour, verdict, confidence, "
                "first_seen, last_seen, repeat_count, track_id FROM detections WHERE det_id = ?",
                (det_id,),
            ).fetchone()
        if not r:
            return None
        cols = ["det_id", "scene_id", "lat", "lon", "kg_per_hour", "verdict", "confidence",
                "first_seen", "last_seen", "repeat_count", "track_id"]
        return dict(zip(cols, r))

    def list_detections(self, limit: int = 100) -> list[dict[str, Any]]:
        with self._lock:
            rows = self._conn.execute(
                "SELECT det_id, scene_id, lat, lon, kg_per_hour, verdict, confidence, "
                "first_seen, last_seen, repeat_count, track_id FROM detections "
                "ORDER BY last_seen DESC LIMIT ?",
                (limit,),
            ).fetchall()
        cols = ["det_id", "scene_id", "lat", "lon", "kg_per_hour", "verdict", "confidence",
                "first_seen", "last_seen", "repeat_count", "track_id"]
        return [dict(zip(cols, r)) for r in rows]

    # ---- Mitigation Cases & Actions ---------------------------------------

    def create_case(
        self, case_id: str, org_id: str, det_id: str, title: str,
        status: str = "NEW", assigned_to: Optional[str] = None, notes: Optional[str] = None
    ) -> str:
        now = time.time()
        with self._lock:
            self._conn.execute(
                "INSERT INTO mitigation_cases (case_id, org_id, det_id, status, assigned_to, title, notes, created_at, updated_at) "
                "VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)",
                (case_id, org_id, det_id, status, assigned_to, title, notes, now, now),
            )
            self._conn.commit()
        return case_id

    def get_case(self, case_id: str) -> Optional[dict[str, Any]]:
        with self._lock:
            r = self._conn.execute(
                "SELECT case_id, org_id, det_id, status, assigned_to, title, notes, created_at, updated_at "
                "FROM mitigation_cases WHERE case_id = ?",
                (case_id,),
            ).fetchone()
        if not r:
            return None
        return {
            "case_id": r[0], "org_id": r[1], "det_id": r[2], "status": r[3],
            "assigned_to": r[4], "title": r[5], "notes": r[6],
            "created_at": r[7], "updated_at": r[8],
        }

    def list_cases(self, org_id: str) -> list[dict[str, Any]]:
        with self._lock:
            rows = self._conn.execute(
                "SELECT case_id, org_id, det_id, status, assigned_to, title, notes, created_at, updated_at "
                "FROM mitigation_cases WHERE org_id = ? ORDER BY updated_at DESC",
                (org_id,),
            ).fetchall()
        return [
            {
                "case_id": r[0], "org_id": r[1], "det_id": r[2], "status": r[3],
                "assigned_to": r[4], "title": r[5], "notes": r[6],
                "created_at": r[7], "updated_at": r[8],
            }
            for r in rows
        ]

    def add_case_action(
        self, action_id: str, case_id: str, action_type: str,
        description: str, performed_by: str, performed_at: Optional[float] = None
    ) -> str:
        now = time.time()
        p_at = performed_at if performed_at is not None else now
        with self._lock:
            self._conn.execute(
                "INSERT INTO case_actions (action_id, case_id, action_type, description, performed_by, performed_at, created_at) "
                "VALUES (?, ?, ?, ?, ?, ?, ?)",
                (action_id, case_id, action_type, description, performed_by, p_at, now),
            )
            self._conn.execute(
                "UPDATE mitigation_cases SET status = 'ACTION_REPORTED', updated_at = ? WHERE case_id = ? AND status IN ('NEW', 'INVESTIGATING')",
                (now, case_id),
            )
            self._conn.commit()
        return action_id

    def list_case_actions(self, case_id: str) -> list[dict[str, Any]]:
        with self._lock:
            rows = self._conn.execute(
                "SELECT action_id, case_id, action_type, description, performed_by, performed_at, created_at "
                "FROM case_actions WHERE case_id = ? ORDER BY performed_at ASC",
                (case_id,),
            ).fetchall()
        return [
            {
                "action_id": r[0], "case_id": r[1], "action_type": r[2],
                "description": r[3], "performed_by": r[4], "performed_at": r[5],
                "created_at": r[6],
            }
            for r in rows
        ]

    # ---- Transactional Alert Outbox ---------------------------------------

    def enqueue_alert(self, det_id: str, payload_json: str) -> str:
        import uuid
        outbox_id = f"out-{uuid.uuid4().hex[:10]}"
        now = time.time()
        with self._lock:
            self._conn.execute(
                "INSERT INTO alert_outbox (outbox_id, det_id, payload_json, status, attempts, created_at) "
                "VALUES (?, ?, ?, 'PENDING', 0, ?)",
                (outbox_id, det_id, payload_json, now),
            )
            self._conn.commit()
        return outbox_id

    def claim_outbox_batch(self, limit: int = 20) -> list[dict[str, Any]]:
        now = time.time()
        with self._lock:
            self._conn.execute(
                "UPDATE alert_outbox SET status = 'CLAIMED', last_attempt_at = ? "
                "WHERE outbox_id IN (SELECT outbox_id FROM alert_outbox WHERE status = 'PENDING' ORDER BY created_at ASC LIMIT ?)",
                (now, limit),
            )
            self._conn.commit()
            rows = self._conn.execute(
                "SELECT outbox_id, det_id, payload_json, status, attempts, created_at, last_attempt_at, last_error "
                "FROM alert_outbox WHERE status = 'CLAIMED' AND last_attempt_at = ?",
                (now,),
            ).fetchall()
        cols = ["outbox_id", "det_id", "payload_json", "status", "attempts", "created_at", "last_attempt_at", "last_error"]
        return [dict(zip(cols, r)) for r in rows]

    def mark_outbox(self, outbox_id: str, status: str, attempts: int, last_error: Optional[str] = None) -> None:
        now = time.time()
        with self._lock:
            self._conn.execute(
                "UPDATE alert_outbox SET status = ?, attempts = ?, last_attempt_at = ?, last_error = ? WHERE outbox_id = ?",
                (status, attempts, now, last_error, outbox_id),
            )
            self._conn.commit()

    def list_outbox(self, status: Optional[str] = None) -> list[dict[str, Any]]:
        with self._lock:
            if status:
                rows = self._conn.execute(
                    "SELECT outbox_id, det_id, payload_json, status, attempts, created_at, last_attempt_at, last_error "
                    "FROM alert_outbox WHERE status = ? ORDER BY created_at DESC",
                    (status,),
                ).fetchall()
            else:
                rows = self._conn.execute(
                    "SELECT outbox_id, det_id, payload_json, status, attempts, created_at, last_attempt_at, last_error "
                    "FROM alert_outbox ORDER BY created_at DESC",
                ).fetchall()
        cols = ["outbox_id", "det_id", "payload_json", "status", "attempts", "created_at", "last_attempt_at", "last_error"]
        return [dict(zip(cols, r)) for r in rows]

    # ---- Cryptographic Audit Chain ----------------------------------------

    def append_audit_event(
        self, actor: str, action: str, resource_type: str, resource_id: str,
        details: dict[str, Any], org_id: Optional[str] = None
    ) -> str:
        now = time.time()
        details_str = json.dumps(details, sort_keys=True)
        with self._lock:
            last = self._conn.execute("SELECT event_hash FROM audit_chain ORDER BY event_id DESC LIMIT 1").fetchone()
            prev_hash = last[0] if last else "0" * 64
            payload = f"{now}|{org_id or ''}|{actor}|{action}|{resource_type}|{resource_id}|{details_str}|{prev_hash}"
            event_hash = hashlib.sha256(payload.encode("utf-8")).hexdigest()

            self._conn.execute(
                "INSERT INTO audit_chain (ts, org_id, actor, action, resource_type, resource_id, details_json, prev_hash, event_hash) "
                "VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)",
                (now, org_id, actor, action, resource_type, resource_id, details_str, prev_hash, event_hash),
            )
            self._conn.commit()
        return event_hash

    def get_audit_trail(self, org_id: Optional[str] = None, limit: int = 100) -> list[dict[str, Any]]:
        with self._lock:
            if org_id:
                rows = self._conn.execute(
                    "SELECT event_id, ts, org_id, actor, action, resource_type, resource_id, details_json, prev_hash, event_hash "
                    "FROM audit_chain WHERE org_id = ? ORDER BY event_id DESC LIMIT ?",
                    (org_id, limit),
                ).fetchall()
            else:
                rows = self._conn.execute(
                    "SELECT event_id, ts, org_id, actor, action, resource_type, resource_id, details_json, prev_hash, event_hash "
                    "FROM audit_chain ORDER BY event_id DESC LIMIT ?",
                    (limit,),
                ).fetchall()
        return [
            {
                "event_id": r[0], "ts": r[1], "org_id": r[2], "actor": r[3], "action": r[4],
                "resource_type": r[5], "resource_id": r[6], "details": json.loads(r[7] or "{}"),
                "prev_hash": r[8], "event_hash": r[9],
            }
            for r in rows
        ]

    # ---- 6-Step Operational Cases & Delivery Receipts (Blueprint Section 3.5) ----

    def save_operational_case(self, case: OperationalCase) -> None:
        payload_json = json.dumps(case.model_dump(mode="json"))
        stage_str = case.stage.value if hasattr(case.stage, "value") else str(case.stage)
        with self._lock:
            self._conn.execute(
                """INSERT INTO operational_cases (case_id, stage, payload_json, updated_at_utc)
                VALUES (?, ?, ?, ?)
                ON CONFLICT(case_id) DO UPDATE SET
                    stage = excluded.stage,
                    payload_json = excluded.payload_json,
                    updated_at_utc = excluded.updated_at_utc""",
                (case.case_id, stage_str, payload_json, case.updated_at_utc),
            )
            self._conn.commit()

    def get_operational_case(self, case_id: str) -> Optional[OperationalCase]:
        with self._lock:
            row = self._conn.execute(
                "SELECT payload_json FROM operational_cases WHERE case_id = ?",
                (case_id,),
            ).fetchone()
        if not row:
            return None
        return OperationalCase.model_validate(json.loads(row[0]))

    def list_operational_cases(self) -> list[OperationalCase]:
        with self._lock:
            rows = self._conn.execute(
                "SELECT payload_json FROM operational_cases ORDER BY updated_at_utc DESC"
            ).fetchall()
        cases = []
        for r in rows:
            try:
                cases.append(OperationalCase.model_validate(json.loads(r[0])))
            except Exception:
                pass
        return cases

    def save_delivery_receipt(self, receipt: DeliveryReceipt) -> None:
        with self._lock:
            self._conn.execute(
                """INSERT INTO delivery_receipts
                (receipt_id, case_id, channel, destination, status, http_status_code,
                 provider_message_id, attempt_count, error_detail, payload_sha256, dispatched_at_utc)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
                ON CONFLICT(receipt_id) DO UPDATE SET
                    status = excluded.status,
                    http_status_code = excluded.http_status_code,
                    attempt_count = excluded.attempt_count,
                    error_detail = excluded.error_detail,
                    dispatched_at_utc = excluded.dispatched_at_utc""",
                (
                    receipt.receipt_id,
                    receipt.case_id,
                    receipt.channel,
                    receipt.destination,
                    receipt.status.value if hasattr(receipt.status, "value") else str(receipt.status),
                    receipt.http_status_code,
                    receipt.provider_message_id,
                    receipt.attempt_count,
                    receipt.error_detail,
                    receipt.payload_sha256,
                    receipt.dispatched_at_utc,
                ),
            )
            self._conn.commit()

    def list_delivery_receipts(self, case_id: str) -> list[DeliveryReceipt]:
        with self._lock:
            rows = self._conn.execute(
                """SELECT receipt_id, case_id, channel, destination, status, http_status_code,
                          provider_message_id, attempt_count, error_detail, payload_sha256, dispatched_at_utc
                   FROM delivery_receipts WHERE case_id = ? ORDER BY dispatched_at_utc DESC""",
                (case_id,),
            ).fetchall()
        cols = [
            "receipt_id", "case_id", "channel", "destination", "status", "http_status_code",
            "provider_message_id", "attempt_count", "error_detail", "payload_sha256", "dispatched_at_utc"
        ]
        return [DeliveryReceipt.model_validate(dict(zip(cols, r))) for r in rows]

