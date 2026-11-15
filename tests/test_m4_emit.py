"""M4 Tests: NASA EMIT L2B Methane Enhancement and 60m Point Source Soundings."""
import numpy as np
import pytest
from unittest.mock import patch, MagicMock

from archen.ingest.emit import NASAEMITClient, EMITL2BParser
from archen.domain.contracts import Provider, IngestionStatus


def test_emit_cmr_granule_query_parsing():
    mock_response = {
        "feed": {
            "entry": [
                {
                    "title": "EMIT_L2B_CH4ENH_001_20261025T114522_2429811_004",
                    "time_start": "2026-10-25T11:45:22Z",
                    "time_end": "2026-10-25T11:45:34Z",
                    "links": [
                        {
                            "rel": "http://esipfed.org/ns/fedsearch/1.1/data#",
                            "href": "https://data.lpdaac.earthdatacloud.nasa.gov/emit-ch4/EMIT_L2B_CH4ENH_001.tif",
                        }
                    ],
                }
            ]
        }
    }

    client = NASAEMITClient()
    with patch("urllib.request.urlopen") as mock_urlopen:
        mock_resp = MagicMock()
        mock_resp.read.return_value = bytes(__import__("json").dumps(mock_response), "utf-8")
        mock_urlopen.return_value.__enter__.return_value = mock_resp

        granules = client.search_emit_granules(bbox=(71.0, 25.0, 72.0, 26.0), limit=1)

    assert len(granules) == 1
    g = granules[0]
    assert g.provider == Provider.NASA
    assert g.ingestion_status == IngestionStatus.DISCOVERED
    assert "EMIT_L2B_CH4ENH" in g.provider_product_id


def test_emit_insufficient_pixels_unsuitable():
    enhancement = np.full((10, 10), np.nan)
    enhancement[0:2, 0:2] = 500.0  # Only 4 valid pixels (< 20)
    uncertainty = np.full((10, 10), np.nan)
    uncertainty[0:2, 0:2] = 50.0

    res = EMITL2BParser.analyze_emit_patch(enhancement, uncertainty)
    assert res["status"] == "SCENE_UNSUITABLE"
    assert res["plume_pixels"] == 0


def test_emit_enhancement_detected_point_source():
    enhancement = np.full((20, 20), 40.0)
    uncertainty = np.full((20, 20), 20.0)

    # Inject plume core (6 pixels >= 250 ppm*m and SNR >= 3.0)
    enhancement[5:8, 5:7] = 750.0
    uncertainty[5:8, 5:7] = 60.0  # SNR = 750 / 60 = 12.5 >= 3.0

    res = EMITL2BParser.analyze_emit_patch(enhancement, uncertainty)
    assert res["status"] == "ENHANCEMENT_DETECTED"
    assert res["plume_pixels"] == 6
    assert res["max_enhancement"] == 750.0


def test_emit_non_detection_is_not_mitigation_claim():
    """Blueprint Rule 5: Non-detection must never assert or imply mitigation or cessation."""
    enhancement = np.full((20, 20), 50.0)  # Below 250 ppm*m detection floor
    uncertainty = np.full((20, 20), 30.0)

    res = EMITL2BParser.analyze_emit_patch(enhancement, uncertainty)
    assert res["status"] == "NO_ENHANCEMENT_SUPPORTED"
    assert "mitigat" not in res["status"].lower()
    assert "ceas" not in res["status"].lower()
