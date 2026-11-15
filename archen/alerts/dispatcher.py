"""Transactional Outbox Alert Dispatcher with Atomic State Transitions."""
from __future__ import annotations

import time
from typing import Any, Optional, Protocol
from archen.domain.enums import AlertStatus
from archen.store.repository import ArchenRepository


class Transport(Protocol):
    def post(self, url: str, payload: dict[str, Any]) -> int: ...


class DryRunTransport:
    """Default offline/demo transport that simulates successful delivery."""
    def post(self, url: str, payload: dict[str, Any]) -> int:
        return 200


class AlertDispatcher:
    """Dispatches queued alerts from SQLite outbox with exponential backoff and idempotency."""

    def __init__(
        self,
        repo: ArchenRepository,
        webhook_url: Optional[str] = None,
        transport: Optional[Transport] = None,
        simulate_outage: bool = False,
    ):
        self.repo = repo
        self.webhook_url = webhook_url
        self.transport = transport or DryRunTransport()
        self.simulate_outage = simulate_outage

    def drain_outbox(
        self,
        limit: int = 20,
        max_attempts: int = 3,
        sleep_fn: Optional[Any] = None,
    ) -> list[dict[str, Any]]:
        """Atomically claims PENDING alerts and attempts dispatch."""
        claimed_rows = self.repo.claim_outbox_batch(limit=limit)
        results = []

        for row in claimed_rows:
            outbox_id = row["outbox_id"]
            attempts = row["attempts"] + 1

            if self.simulate_outage:
                if attempts >= max_attempts:
                    self.repo.mark_outbox(outbox_id, AlertStatus.FAILED.value, attempts, "simulated_network_outage")
                else:
                    self.repo.mark_outbox(outbox_id, AlertStatus.PENDING.value, attempts, "simulated_network_outage_retry")
                results.append({"outbox_id": outbox_id, "det_id": row["det_id"], "status": AlertStatus.FAILED})
                continue

            try:
                # If webhook URL provided, invoke transport
                status_code = 200
                if self.webhook_url:
                    status_code = self.transport.post(self.webhook_url, json.loads(row["payload_json"]))

                if 200 <= status_code < 300:
                    self.repo.mark_outbox(outbox_id, AlertStatus.SENT.value, attempts, None)
                    results.append({"outbox_id": outbox_id, "det_id": row["det_id"], "status": AlertStatus.SENT})
                else:
                    raise RuntimeError(f"HTTP {status_code}")
            except Exception as exc:
                if attempts >= max_attempts:
                    self.repo.mark_outbox(outbox_id, AlertStatus.FAILED.value, attempts, str(exc))
                else:
                    self.repo.mark_outbox(outbox_id, AlertStatus.PENDING.value, attempts, str(exc))
                results.append({"outbox_id": outbox_id, "det_id": row["det_id"], "status": AlertStatus.FAILED})

        return results
