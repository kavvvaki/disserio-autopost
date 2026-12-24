# Onomia v3 — the living atlas of names

onomia.disserio.com. Static site (no code runs per request): `tools/static/export.mjs` renders every page to
files, one assets-only Cloudflare Worker per language (`site-onomia` = English + shared data, `site-onomia-s2…s40`
= one language each, routes `/<loc>/*`). Design direction chosen by the owner: encyclopedia base + living map
(DISSERIO/DESIGN/onomia/v3).

## Data (data/)

| Step | Script | Source | Licence |
|---|---|---|---|
| All given-name items, labels in 40 languages, languages, scripts, variants | `fetch.mjs`, `fetch2.mjs labels40`, `fetch_mul.py` | Wikidata SPARQL | CC0 |
| Spellings missing in a language, taken from how ≥2 notable bearers write the name (≥60 % agree), marked on the page | `derive_labels.py` | Wikidata | CC0 |
| Meaning and history (lead paragraph) | `wp_batch.py` | Wikipedia | CC BY-SA 4.0 |
| Births by year | `pop/fetch_pop.py` | SSA (US), ONS (England & Wales), CSO (Ireland), INSEE (France), Retraite Québec, SSB (Norway) | see each register |
| Recorded pronunciation | `fetch2.mjs` (P443) | Wikimedia Commons | file licence, linked |
| Former states (SU, DD, YU…) | `geo/historic.json` | Wikidata labels | CC0 |
| Model | `model.py` → `model.json.gz` | — | — |
| Audit (gaps, shared spellings, suspicious labels) | `audit.py` → `raw/audit.json` | — | — |

Rules: one record per spelling; no invented spellings, statistics or etymology; a name gets a full article only
when it has something to show (bearers, official series or a Wikipedia lead); other names get a short entry built
in the browser (`/<loc>/name/?n=<key>`, noindex). Names known only from registers (≥200 births) are kept.

## Content engine

Each data run: `node data/fetch.mjs …` → `python3 data/derive_labels.py` → `python3 data/pop/fetch_pop.py` →
`python3 data/wp_batch.py` (1 request / 1.2 s, waits on 429) → `python3 data/model.py` → `python3 data/audit.py`.
The audit lists work (missing meanings per language, shared spellings, odd labels); nothing is auto-published from
it. Collections, data stories and the daily name are computed from the model in `insights.mjs` at build time, so
they update with every deploy and never contain hand-typed numbers.

## Pages (per language)

Home (search, coverage, alphabet, living map, name of the day), name article, short entry, letters (the page
language's own alphabet; other scripts grouped separately), names A–Z, boys/girls/unisex, languages, countries
and country pages, collections, data stories, today, map, trends, pronunciation, network, finder, compare,
shortlist, search results (noindex), about/method/privacy/terms/contact, 404.

## Browser data

`/data/n/*.json` records (256 shards), `/data/sx/*.json` search index by Latin key (Cyrillic and Greek
transliterated), `/data/facets.json` finder, `/<loc>/_d/dl` display spellings, `/<loc>/_d/ix` full letter lists,
`/<loc>/_d/day` name of the day, `/<loc>/_d/ui.json` interface strings.

## Translations

`i18n/ui.mjs` + `i18n/ui/<loc>.json` (v2 strings) and `i18n/v3/<loc>.json` (v3 strings, built from
`i18n/v3/src/<loc>.json` by `i18n/v3/build.py`, which checks count, placeholders and HTML tags). 40 languages,
RTL for ar, he, fa. Tests: `node --test tests/onomia.test.mjs`.

## Deploy

`.github/workflows/deploy-static-sites.yml`, entry `perlocale: true`: each language is rendered and deployed in
turn (`RENDER_LOCALES`), so the runner never holds the whole site. `tools/static/free-routes.mjs` releases a
route still held by an older Onomia shard before the new shard takes it.

## Money

AdSense (ca-pub-6333627116855311, after approval) and Adsterra units of this site; slots keep their height, no
pop-unders. Ready for later, not built: premium (saved lists across devices, CSV export), a names API from the
same shards, B2B data licences for the register series (each register's licence allows reuse with attribution).
