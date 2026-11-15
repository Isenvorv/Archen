"""Configuration, environment defaults, and scientific thresholds for Archen Live."""
import os

# Database
DEFAULT_DB_PATH = os.environ.get("ARCHEN_DB", "archen_live.db")

# Scientific Thresholds (Blueprint Section 1 & 2)
TROPOMI_QA_THRESHOLD = 0.5
COASTAL_LAND_FRACTION_MIN = 0.8  # Exclude mixed land-water boundary pixels: 0 < land_fraction < 0.8
CALM_WIND_THRESHOLD_MS = 0.5     # Abstain when wind speed < 0.5 m/s

# EMIT 60m Point Source Soundings (Blueprint Section 2.2)
EMIT_ENHANCEMENT_FLOOR_PPM_M = 250.0
EMIT_MIN_SNR = 3.0

# Deduplication & Temporal Tracking (EC9)
DEDUP_RADIUS_M = 200.0
DEDUP_WINDOW_HOURS = 48.0

# External Catalogues
CDSE_ODATA_CATALOG_URL = "https://catalogue.dataspace.copernicus.eu/odata/v1/Products"
NASA_CMR_GRANULES_URL = "https://cmr.earthdata.nasa.gov/search/granules.json"
ECMWF_OPEN_DATA_URL = "https://data.ecmwf.int/forecasts/"
