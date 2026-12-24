# Meridoa
Where to go by month, and a day-by-day route for every city. Host: meridoa.disserio.com. Plan name was Roamio (changed: the name is used by TiVo).

- Pages per language: home, all cities, 218 city pages, 12 month pages, how it works, about, privacy, terms, contact.
- Data: `tools/meridoa/data.mjs` (Wikidata, NASA POWER 2015–2024, NOAA NCEP, World Bank, Natural Earth). City maps: OpenFreeMap.
- Engine: `engine/fit.mjs` (month choice, daylight, packing), `engine/plan.mjs` (split into days, order, share link).
- Checks: `node --test tests/meridoa-*.test.mjs`, `node tools/meridoa/check.mjs` (real browser, four sizes).
- No invented prices, opening hours or entry rules. The budget uses only the visitor's numbers.
- Later: 38 languages, paid plan (Paddle needs the domain approved), one native ad block, partner links (the owner registers).
