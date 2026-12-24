# Pulsaterra

Working name EarthWatch. RDAP showed pulsaterra.com unregistered on 2026-12-24 and one web search found no product with this name; trademark registers were not searched.

- Live globe: earthquakes (USGS feed, once a minute), storms, volcanoes and icebergs (NASA EONET), volcano levels (USGS HANS). The visitor's browser asks the sources, no server runs are used.
- Wildfires are left out: the EONET list holds almost only planned burns in the United States.
- Near you: 12 months from magnitude 3 within 100, 300 or 1000 km; messages only while the page is open.
- Magnitude calculator, climate charts (NOAA, NASA GISTEMP; refresh with `node tools/pulsaterra/data.mjs`), safety rules after Ready.gov.
- Not a warning service; every page says so in the footer.
- Data: relief NOAA ETOPO (0.75° x 0.5°), places GeoNames CC BY 4.0, names Wikidata in 40 languages.
- Look: engraving in black ink on fog grey, magma red for events, Exo 2 and Wix Madefor Text.
- Browser check: `node tools/pulsaterra/check.mjs` (about 2 minutes, no shorter time limit).
- Left: 38 languages, paid alerts, no pop-up advertising.
