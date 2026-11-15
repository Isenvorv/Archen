# Archen --- Copernicus Sentinel-2 Scene Discovery Agent

## Search the Karaturun East event archive and produce a human-downloadable shortlist

**Task type:** Catalogue discovery and download shortlist only\
**Do not download products.** The user will download selected products
manually through Copernicus Browser using their own account.

## Mission

Search the public Copernicus Data Space Ecosystem catalogue for every
relevant Sentinel-2 Level-1C and Level-2A product covering the Karaturun
East well area during the historical event window. Inspect catalogue
metadata, spatial footprints, acquisition times, relative orbit, MGRS
tile, product versions and cloud information. Produce a concise result
page that tells the user exactly which `.SAFE` products to download,
which are optional, and which should be skipped.

Do not merely repeat a search result list. Independently validate each
candidate against the target location and event timeline.

## Case identity and scope

The current scene search is for the **Karaturun East well blowout,
Kazakhstan**, discussed in Guanter et al. (2024). This is not
automatically a UNEP MARS Turkmenistan case. Keep those case identities
separate in all files and labels.

Target well coordinates reported in the paper:

-   Latitude: `45.3324`
-   Longitude: `52.3730`
-   CRS: WGS84 / EPSG:4326

Initial tile clue from the products already found by the user:

-   MGRS tile: `T39TWL`
-   Relative orbit: `R049`

Treat the tile and orbit as search hints, not hard-coded truth. Search
spatially around the actual point and inspect product footprints.
Include adjacent MGRS tiles if the footprint intersects the defined
search area or a plausible downwind plume corridor.

### Time window

Search:

-   **Pre-event context:** 2023-05-01 through 2023-06-08.
-   **Active event:** 2023-06-09 through 2023-12-25.
-   **Post-intervention observations:** 2023-12-26 through 2024-02-01.

The paper reports: - blowout start: 2023-06-09; - final intervention:
2023-12-25; - post-event observations with no methane signal:
2024-01-01, 2024-01-12 and 2024-01-14.

Use exact dates as reported by the paper, but inspect the paper and
Supporting Information before making any timeline claims. The article's
stated 205-day duration does not directly match the simple inclusive
calendar interval between 9 June and 25 December; do not try to
reconcile this through satellite acquisition dates.

## Official catalogue access

Use the Copernicus Data Space Ecosystem public catalogue. Metadata
search does not require the user's Copernicus login. Product download
may require authentication, which the user will perform.

Preferred search interfaces:

-   STAC search endpoint:
    `https://stac.dataspace.copernicus.eu/v1/search`
-   STAC Sentinel-2 L1C collection:
    `https://stac.dataspace.copernicus.eu/v1/collections/sentinel-2-l1c`
-   STAC Sentinel-2 L2A collection:
    `https://stac.dataspace.copernicus.eu/v1/collections/sentinel-2-l2a`
-   OData catalogue:
    `https://catalogue.dataspace.copernicus.eu/odata/v1/Products`
-   Copernicus Browser: `https://browser.dataspace.copernicus.eu/`

Official documentation: - Catalogue APIs:
https://documentation.dataspace.copernicus.eu/APIs.html - STAC:
https://documentation.dataspace.copernicus.eu/APIs/STAC.html - OData:
https://documentation.dataspace.copernicus.eu/APIs/OData.html - Browser:
https://documentation.dataspace.copernicus.eu/Applications/Browser.html

## Search geometry

Search a broad but bounded area around the well so that plume coverage
and neighbouring tiles are not missed.

Use an initial bbox in EPSG:4326:

``` text
west=52.05
south=45.10
east=52.70
north=45.57
```

This is a catalogue-search window, not a claim that the whole rectangle
is plume area.

Also use the exact point `POINT(52.3730 45.3324)` for product-footprint
intersection checks. If appropriate, compute a buffer around the well in
a metric CRS (not by assuming degrees are uniform distances). Explain
the final chosen search corridor and why it is large enough for the
event.

## Required catalogue queries

Search L1C and L2A independently. Do not assume one collection contains
all products.

The following are starting search URLs. The agent must verify that the
endpoints return results, follow pagination, and inspect the live
response. If necessary, use POST STAC search or OData filters according
to current documentation.

### Sentinel-2 Level-1C

``` text
https://stac.dataspace.copernicus.eu/v1/search?collections=sentinel-2-l1c&bbox=52.05,45.10,52.70,45.57&datetime=2023-05-01T00:00:00Z/2024-02-01T00:00:00Z&limit=100
```

### Sentinel-2 Level-2A

``` text
https://stac.dataspace.copernicus.eu/v1/search?collections=sentinel-2-l2a&bbox=52.05,45.10,52.70,45.57&datetime=2023-05-01T00:00:00Z/2024-02-01T00:00:00Z&limit=100
```

Use the STAC collection queryables endpoint to discover actual property
names before filtering on fields such as cloud cover or MGRS tile. Do
not assume property names without checking.

Use OData as a cross-check where it provides useful product IDs, names,
sizes, footprints and product download endpoints. Catalogue API
documentation recommends constraining by collection, acquisition time
and geography to avoid slow broad queries.

## Candidate products already found by the user

These are **user-supplied catalogue candidates**, not yet fully
validated for target-point coverage or local cloud suitability. Search
for them in the live catalogue and include them in the results if they
still exist and pass the checks.

### Level-2A candidates

``` text
S2B_MSIL2A_20230927T072649_N0510_R049_T39TWL_20241026T085816.SAFE
S2A_MSIL2A_20231002T072731_N0510_R049_T39TWL_20241109T011707.SAFE
```

### Level-1C candidates

``` text
S2A_MSIL1C_20231022T072941_N0510_R049_T39TWL_20241027T223532.SAFE
S2A_MSIL1C_20231101T073041_N0510_R049_T39TWL_20241028T092048.SAFE
S2A_MSIL1C_20231111T073131_N0510_R049_T39TWL_20241121T013355.SAFE
S2A_MSIL1C_20231201T073241_N0510_R049_T39TWL_20241031T192602.SAFE
```

The user previously had a fourth Level-1C result truncated in chat; no
extra product should be inferred from that missing text.

Also search for Level-1C counterparts to the two Level-2A dates:

``` text
2023-09-27 — expected S2B, around 07:26 UTC, R049, T39TWL
2023-10-02 — expected S2A, around 07:27 UTC, R049, T39TWL
```

These are search targets, not guaranteed products. Verify exact product
names in the live catalogue.

## Product validation rules

For every catalogue result, validate and report:

1.  Product name and exact product ID.
2.  Collection / processing level (`MSIL1C` or `MSIL2A`).
3.  Platform (`S2A` or `S2B`).
4.  Sensing start time in UTC.
5.  MGRS tile.
6.  Relative orbit.
7.  Processing baseline and product generation time.
8.  Product footprint intersects the target point and/or defined search
    corridor.
9.  Product covers the well and relevant surrounding buffer, not merely
    another part of the large tile.
10. Catalogue cloud-cover metadata, where present.
11. Whether local cloud/shadow suitability has actually been checked.

### Critical distinction: product cloud cover vs local scene suitability

A product-level cloud percentage is not enough. The target well may be
clouded even when the product cloud percentage is low, or clear when the
product percentage is high.

-   For L2A, inspect the Scene Classification Layer (SCL) around the
    well where the asset is accessible.
-   For L1C, inspect available cloud / quality assets or cross-reference
    a suitable cloud product. Do not pretend L1C has L2A SCL.
-   If you cannot inspect pixel-level data from catalogue metadata
    alone, state **LOCAL CLOUD CHECK REQUIRED**.
-   Do not mark a scene "clear" based only on visual thumbnail or
    product-wide cloud percentage.

### Temporal usefulness

Classify candidates by timeline role:

-   **PRE-EVENT:** before 2023-06-09; potentially useful for background
    context.
-   **ACTIVE:** during 2023-06-09 to 2023-12-25.
-   **NEAR INTERVENTION:** nearest available acquisitions before/after
    2023-12-25.
-   **POST-EVENT:** after 2023-12-25, especially near 2024-01-01,
    2024-01-12 and 2024-01-14.

Sentinel-2 does not guarantee an acquisition on the exact date of
another satellite's observation. Search the nearest actual acquisitions.
Never imply that a Sentinel-2 scene corresponds to a GHGSat / EMIT /
PRISMA / EnMAP date unless the timestamps establish it.

### L1C vs L2A use

-   L1C is the preferred source representation for faithful reproduction
    of the CH4Net Sentinel-2 methodology, subject to checking the
    paper's exact input preprocessing.
-   L2A is useful as auxiliary surface-reflectance and quality context.
-   Do not substitute L2A channels directly into a model trained on L1C
    without a documented, evaluated adaptation.
-   Do not download every L2A counterpart automatically. Recommend
    selected L2A scenes only where they add quality/context value or
    support local cloud/shadow checks.

## Prioritization: tell the user exactly what to download

Do not tell the user to download every matching 800 MB scene. Produce a
short, defensible list divided into:

### DOWNLOAD FIRST

The minimum useful L1C set for one event replay: - at least one suitable
pre-event reference if available; - several representative active-period
acquisitions spanning the event; - the nearest suitable acquisition
before the 2023-12-25 intervention; - the nearest suitable acquisition
after the intervention; - scenes that cover the target well and have
acceptable local scene conditions.

The final count should be determined from the actual catalogue and
quality checks, not pre-decided.

### DOWNLOAD IF AVAILABLE / OPTIONAL

-   corresponding L2A products for selected L1C dates when they help
    evaluate cloud/shadow or surface conditions;
-   extra dates useful for temporal continuity;
-   adjacent tile products only where they materially cover the
    source/plume corridor.

### DO NOT DOWNLOAD

-   products that do not intersect the target area;
-   duplicate products or superseded processing versions unless a
    comparison is deliberately required;
-   scenes with severe local cloud/shadow over the target where they
    provide no useful context;
-   irrelevant acquisition dates;
-   products whose identity / processing level cannot be verified.

If a scene is scientifically important but locally cloudy, retain it in
the catalogue and mark it as an unsuitable/negative-observability
observation; do not silently discard it from the chronology.

## Output requirements

Create a self-contained results package. The user should not need to run
code.

### 1. `Copernicus_Scene_Results.html`

A clean, readable local HTML report with: - case name and exact
coordinates; - search window and date range; - totals searched /
returned by collection; - clickable product names; - product metadata; -
scene date and timeline category; - MGRS tile / orbit; - cloud-cover
metadata; - target-intersection status; - local-cloud-check status; -
recommendation category; - precise reason for recommendation; - link to
Copernicus Browser or product catalogue entry; - direct product download
link if the catalogue exposes a valid official URL.

The page must visibly separate verified catalogue metadata from analysis
/ inference. Include last search time and API endpoints used. Avoid
presenting thumbnails as methane evidence.

### 2. `Copernicus_Scene_Results.csv`

One row per product with all key metadata and recommendation.

### 3. `Copernicus_Scene_Results.json`

Machine-readable full result / provenance record.

### 4. `DOWNLOAD_CHECKLIST.md`

A short human-readable list of exactly which products the user should
download first, which are optional, and which to skip. Include original
full filenames and direct product links. Do not abbreviate filenames.

### 5. `SEARCH_METHOD.md`

Record: - catalogue/API and query; - geometry and dates; - query
pagination; - filters; - properties / queryables used; - selection
logic; - limitations; - any failed request.

## Download link rules

The agent must not ask the user for Copernicus credentials and must not
download the `.SAFE` products.

For each recommended result, provide the best official link available: -
product details in Copernicus catalogue / Browser; - direct official
product download endpoint if returned by OData or asset metadata.

Do not invent a product UUID, URL, or asset ID. Test that each link is
syntactically derived from actual catalogue metadata. Note that product
download may require the user's CDSE login.

## Architecture and tooling freedom

Use any reasonable method: - direct STAC API HTTP requests; - OData
catalogue; - Python `requests` / `httpx`; - `pystac-client`; - browser
automation only if required.

Prefer STAC for standardized geospatial search and OData as a
product-level cross-check. Follow pagination and deduplicate by product
ID/name. Do not overbuild a web app; a static HTML report plus CSV/JSON
is enough.

The search must be reproducible and restartable. Store the raw catalogue
response or its provenance, plus query parameters. No credentials or
tokens are needed for public metadata search.

## Important case and science guardrails

-   This search is for the Kazakhstan Karaturun East case described by
    Guanter et al. (2024).
-   It is not automatically a UNEP MARS case in Turkmenistan.
-   A Sentinel-2 L1C/L2A scene is not automatically a methane plume
    detection.
-   The product catalogue confirms that a product exists and covers an
    area; it does not confirm cloud-free conditions at the well or
    methane presence.
-   A neural segmentation output alone is not independent methane
    confirmation.
-   A post-intervention non-detection is not proof of causal mitigation.
-   Do not fabricate products, cloud estimates, scene checks, dates, or
    links.
-   If pixel-level cloud checks require the full product, report that
    the user must download it before this check can be completed.

## Final response format to the user

When finished, return only: 1. Link to `Copernicus_Scene_Results.html`.
2. Link to `DOWNLOAD_CHECKLIST.md`. 3. A concise list of **DOWNLOAD
FIRST** filenames. 4. A concise list of optional filenames. 5. Any scene
that should not be downloaded and why. 6. A one-line warning for any
local cloud / shadow checks still outstanding.

The user will download the products manually. Do not bury the download
decision in a long technical essay.
