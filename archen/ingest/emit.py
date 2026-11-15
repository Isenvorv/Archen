"""NASA EMIT L2B Methane Enhancement (EMITL2BCH4ENH.002) Ingestion Adapter."""
from __future__ import annotations

import json
import os
import urllib.parse
import urllib.request
from datetime import datetime, timezone
from typing import Any, Optional
import numpy as np

from archen.config import (
    EMIT_ENHANCEMENT_FLOOR_PPM_M,
    EMIT_MIN_SNR,
    NASA_CMR_GRANULES_URL,
)
from archen.domain.contracts import IngestionStatus, Provider, ProviderProduct

EMIT_COLLECTION_SHORT_NAME = "EMITL2BCH4ENH"
EMIT_VERSION = "002"


class NASAEMITClient:
    """Client for discovering NASA EMIT L2B Methane Enhancement products via CMR."""

    def __init__(self, earthdata_token: Optional[str] = None, timeout_seconds: int = 15):
        self.token = earthdata_token or os.environ.get("EARTHDATA_TOKEN")
        self.timeout = timeout_seconds

    def search_emit_granules(
        self,
        bbox: tuple[float, float, float, float],
        start_time: Optional[datetime] = None,
        end_time: Optional[datetime] = None,
        limit: int = 5,
    ) -> list[ProviderProduct]:
        """Search CMR for EMIT L2B CH4 granules covering a geographic bounding box."""
        min_lon, min_lat, max_lon, max_lat = bbox
        params: dict[str, Any] = {
            "short_name": EMIT_COLLECTION_SHORT_NAME,
            "version": EMIT_VERSION,
            "bounding_box": f"{min_lon},{min_lat},{max_lon},{max_lat}",
            "page_size": limit,
            "sort_key": "-start_date",
        }
        if start_time and end_time:
            params["temporal"] = (
                f"{start_time.strftime('%Y-%m-%dT%H:%M:%SZ')},"
                f"{end_time.strftime('%Y-%m-%dT%H:%M:%SZ')}"
            )

        url = f"{NASA_CMR_GRANULES_URL}?{urllib.parse.urlencode(params)}"
        headers = {"User-Agent": "Archen-Live/1.0"}
        if self.token:
            headers["Authorization"] = f"Bearer {self.token}"

        req = urllib.request.Request(url, headers=headers)
        try:
            with urllib.request.urlopen(req, timeout=self.timeout) as resp:
                data = json.loads(resp.read().decode("utf-8"))
        except Exception:
            return []

        products: list[ProviderProduct] = []
        now_iso = datetime.now(timezone.utc).isoformat()

        for entry in data.get("feed", {}).get("entry", []):
            title = entry.get("title", "")
            links = entry.get("links", [])
            data_link = next((l.get("href") for l in links if "data#" in l.get("rel", "")), None)

            p = ProviderProduct(
                provider=Provider.NASA,
                collection="NASA EMIT L2B Methane V002",
                provider_product_id=title,
                product_version=EMIT_VERSION,
                sensing_start=entry.get("time_start", now_iso),
                sensing_end=entry.get("time_end", now_iso),
                discovered_at=now_iso,
                license_id="nasa-open-data",
                ingestion_status=IngestionStatus.DISCOVERED,
                asset_uri=data_link,
            )
            products.append(p)
        return products


class EMITL2BParser:
    """Parser for EMIT 3-layer 60m Cloud-Optimized GeoTIFF soundings."""

    @classmethod
    def analyze_emit_patch(
        cls,
        enhancement_layer: np.ndarray,
        uncertainty_layer: np.ndarray,
        min_snr: float = EMIT_MIN_SNR,
        enhancement_floor: float = EMIT_ENHANCEMENT_FLOOR_PPM_M,
    ) -> dict[str, Any]:
        """Analyze EMIT patch and determine escalation state."""
        valid_pixels = np.isfinite(enhancement_layer) & np.isfinite(uncertainty_layer)
        if np.sum(valid_pixels) < 20:
            return {
                "status": "SCENE_UNSUITABLE",
                "reason": "insufficient_valid_pixels",
                "max_snr": 0.0,
                "max_enhancement": 0.0,
                "plume_pixels": 0,
            }

        safe_unc = np.where(uncertainty_layer > 0.0, uncertainty_layer, np.nan)
        snr = enhancement_layer / safe_unc
        plume_mask = (enhancement_layer >= enhancement_floor) & (snr >= min_snr)
        plume_count = int(np.sum(plume_mask))

        if plume_count == 0:
            max_snr = float(np.nanmax(snr)) if np.any(np.isfinite(snr)) else 0.0
            max_enh = float(np.nanmax(enhancement_layer)) if np.any(np.isfinite(enhancement_layer)) else 0.0
            return {
                "status": "NO_ENHANCEMENT_SUPPORTED",
                "reason": "no_statistically_significant_plume",
                "max_snr": max_snr,
                "max_enhancement": max_enh,
                "plume_pixels": 0,
            }

        return {
            "status": "ENHANCEMENT_DETECTED",
            "reason": "verified_point_source_enhancement",
            "max_snr": float(np.nanmax(snr[plume_mask])),
            "max_enhancement": float(np.nanmax(enhancement_layer[plume_mask])),
            "plume_pixels": plume_count,
            "mean_uncertainty": float(np.nanmean(uncertainty_layer[plume_mask])),
        }
