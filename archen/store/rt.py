"""Epidemiological R_t persistence dynamics for repeat methane detections."""
from __future__ import annotations

from dataclasses import dataclass
from datetime import datetime


@dataclass
class LeakRt:
    track_id: str
    rt: float
    classification: str  # ESCALATING | RESOLVING | ENDEMIC
    passes: int
    persistence_days: float


def compute_leak_rt(
    kg_current: float,
    kg_previous: float,
    first_seen: datetime,
    last_seen: datetime,
    repeat_count: int,
    track_id: str,
) -> LeakRt:
    """Computes R_t reproduction ratio between consecutive observations."""
    rt = kg_current / max(kg_previous, 0.01)  # Safeguard division by zero
    classification = "ESCALATING" if rt > 1.1 else "RESOLVING" if rt < 0.9 else "ENDEMIC"
    days = max(0.0, (last_seen - first_seen).total_seconds() / 86400.0)
    return LeakRt(
        track_id=track_id,
        rt=rt,
        classification=classification,
        passes=repeat_count,
        persistence_days=days,
    )
