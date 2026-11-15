"""Copernicus Data Space Ecosystem (CDSE) Sentinel-5P TROPOMI Ingestion Adapter."""
from __future__ import annotations

import json
import os
import re
import urllib.parse
import urllib.request
from datetime import datetime, timezone
from typing import Any, Optional
import numpy as np

from archen.config import (
    CDSE_ODATA_CATALOG_URL,
    COASTAL_LAND_FRACTION_MIN,
    TROPOMI_QA_THRESHOLD,
)
from archen.domain.contracts import IngestionStatus, Provider, ProviderProduct

# Regex matching official S5P naming format: S5P_[NRTI|OFFL|RPRO]_L2__CH4____<start>_<end>_<orbit>_...nc
_S5P_REGEX = re.compile(
    r"^(S5P)_(NRTI|OFFL|RPRO)_L2__CH4____"
    r"(\d{8}T\d{6})_(\d{8}T\d{6})_(\d{5})_(\d{2})_(\d{6})_(\d{8}T\d{6})\.nc$"
)


class CDSEClient:
    """Client for discovering and parsing Sentinel-5P TROPOMI CH4 products from CDSE."""

    def __init__(self, client_id: Optional[str] = None, client_secret: Optional[str] = None):
        self.client_id = client_id or os.environ.get("CDSE_CLIENT_ID")
        self.client_secret = client_secret or os.environ.get("CDSE_CLIENT_SECRET")

    @classmethod
    def parse_s5p_name(cls, filename: str) -> dict[str, Any]:
        match = _S5P_REGEX.match(filename)
        if not match:
            return {"valid": False, "filename": filename}
        return {
            "valid": True,
            "filename": filename,
            "mission": match.group(1),
            "mode": match.group(2),  # NRTI | OFFL | RPRO
            "sensing_start": match.group(3),
            "sensing_end": match.group(4),
            "orbit": int(match.group(5)),
            "collection": match.group(6),
            "processor_version": match.group(7),
        }

    def search_s5p_ch4_products(
        self,
        bbox: tuple[float, float, float, float],
        start_date: datetime,
        end_date: datetime,
        mode: str = "NRTI",
        limit: int = 10,
    ) -> list[ProviderProduct]:
        """Query CDSE OData catalog for Sentinel-5P CH4 granules."""
        min_lon, min_lat, max_lon, max_lat = bbox
        poly_wkt = f"POLYGON(({min_lon} {min_lat}, {max_lon} {min_lat}, {max_lon} {max_lat}, {min_lon} {max_lat}, {min_lon} {min_lat}))"

        filter_expr = (
            f"Collection/Name eq 'SENTINEL-5P' and "
            f"contains(Name, 'L2__CH4___') and "
            f"contains(Name, '{mode}') and "
            f"ContentDate/Start ge {start_date.strftime('%Y-%m-%dT%H:%M:%SZ')} and "
            f"ContentDate/Start le {end_date.strftime('%Y-%m-%dT%H:%M:%SZ')} and "
            f"OData.CSC.Intersects(area=geography'SRID=4326;{poly_wkt}')"
        )
        url = f"{CDSE_ODATA_CATALOG_URL}?$filter={urllib.parse.quote(filter_expr)}&$top={limit}&$orderby=ContentDate/Start desc"

        req = urllib.request.Request(url, headers={"User-Agent": "Archen-Live/1.0"})
        try:
            with urllib.request.urlopen(req, timeout=15) as resp:
                data = json.loads(resp.read().decode("utf-8"))
        except Exception:
            return []

        products = []
        now_iso = datetime.now(timezone.utc).isoformat()
        for item in data.get("value", []):
            name = item.get("Name", "")
            parsed = self.parse_s5p_name(name)
            p = ProviderProduct(
                provider=Provider.CDSE,
                collection=f"Sentinel-5P L2 CH4 {mode}",
                provider_product_id=name,
                product_version=parsed.get("processor_version", "020400"),
                sensing_start=item.get("ContentDate", {}).get("Start", now_iso),
                sensing_end=item.get("ContentDate", {}).get("End", now_iso),
                discovered_at=now_iso,
                license_id="copernicus-legal-notice",
                ingestion_status=IngestionStatus.DISCOVERED,
                asset_uri=item.get("Id"),
            )
            products.append(p)
        return products


class TropomiSoundingParser:
    """Scientific validator for TROPOMI Level-2 column soundings."""

    @classmethod
    def evaluate_sounding(
        cls,
        ch4_bias_corrected_ppb: float,
        qa_value: float,
        land_fraction: Optional[float] = None,
        background_ppb: float = 1900.0,
        enhancement_threshold_ppb: float = 35.0,
    ) -> dict[str, Any]:
        """Applies Blueprint Section 2.1 scientific gates:
        1. qa_value > 0.5 gate
        2. 0 < land_fraction < 0.8 coastal boundary exclusion
        3. Statistical column enhancement extraction
        """
        # 1. Quality gate
        if qa_value <= TROPOMI_QA_THRESHOLD:
            return {
                "valid": False,
                "reason": "low_qa_score",
                "qa_value": qa_value,
                "enhancement_ppb": 0.0,
            }

        # 2. Coastal mixed land-water pixel exclusion
        if land_fraction is not None and (0.0 < land_fraction < COASTAL_LAND_FRACTION_MIN):
            return {
                "valid": False,
                "reason": "coastal_boundary_mixed_pixel",
                "land_fraction": land_fraction,
                "enhancement_ppb": 0.0,
            }

        enhancement = ch4_bias_corrected_ppb - background_ppb
        is_anomaly = enhancement >= enhancement_threshold_ppb

        return {
            "valid": True,
            "is_anomaly": is_anomaly,
            "enhancement_ppb": enhancement,
            "qa_value": qa_value,
            "land_fraction": land_fraction,
        }
