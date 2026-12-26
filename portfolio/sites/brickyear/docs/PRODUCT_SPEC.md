# Brickyear (atlas of the world's buildings by year)
- Home and city pages: working screen `app/atlas.js`: world map (MapLibre, OpenFreeMap tiles), continents, layers, saved places, card of a building, time line. Four cities have years from registers and are drawn by our shader `app/years.js`.
- Anywhere else: outlines and heights of OpenStreetMap; years (`start_date`) are read from Overpass only when the visitor asks. Unknown years stay grey, spans are striped. Years are never guessed.
- Compare: any place next to the four registers. Quiz: houses of the day (same for everyone) or random. Poster: four cities, PNG 2400x3200 made on the device.
- Free, no pay button until a payment provider and a price are approved. Ads by the common rules (`ads.top`), never over the map.
- Data: tools/brickyear/data.mjs (registers), data/world.json.gz (GeoNames). Plan, licences and readiness: DISSERIO/DESIGN/brickyear/PLAN.md. Check: node tools/brickyear/check.mjs.
