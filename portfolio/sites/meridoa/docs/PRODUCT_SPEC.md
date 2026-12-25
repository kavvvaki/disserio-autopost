# Meridoa
Where to go by month, how safe and expensive it is, and a day-by-day route. Host: meridoa.disserio.com. Look: the owner's pictures of 25 December 2026 (sky, real Earth, photo cards, orange button).

- Pages per language (about 410): home, 218 cities, 56 islands, 99 countries, 12 months, lists, 16 tools (compare, beach, safety, seasons, budget, years, holidays, together, blind, duel, spring, route, layover, jetlag, passport, today), multi-city trip (Plus), Plus, how it works, legal pages.
- Plus: 4.99 $ (2500 KZT) for 30 days, 14.99 $ (7500 KZT) for a year, one payment, no renewal. Plans: `pay/plans.mjs`; the pay service is shared with Mechanica (`sites/mechanica/pay/worker.mjs`, plans that start with `trip`). Kaspi works; the card opens when Paddle approves the domain and `TRIP_PRICES` is filled.
- Data: `tools/meridoa/data.mjs` and `more.mjs` (NASA POWER days 2015-2024, NOAA OISST, IBTrACS, USGS, World Bank, US and UK travel advice, Nager.Date, Wikidata). `calc` needs `TZ_LOOKUP`. Travel advice is refreshed every day by the schedule in `deploy-meridoa.yml`.
- Countries at US level 4 are left out of recommendations; their pages stay.
- Photos: Wikimedia Commons, credit on the page and on /how/ (`data/photos.json`). Earth: NASA Blue Marble, one picture a month.
- Engine: `engine/fit.mjs`, `plan.mjs`, `smart.mjs`. Checks: `node --test tests/meridoa-*.test.mjs`; `node tools/meridoa/check.mjs <folder> ru,en tools|city|sizes` (real browser, four sizes).
- No invented prices, opening hours, marks or entry rules.
