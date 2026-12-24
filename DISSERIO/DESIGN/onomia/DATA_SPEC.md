# Onomia v2 — Data spec

## Sources (all open)
| Data | Source | Licence | File |
|---|---|---|---|
| Name items, gender, native name (P1705), writing system (P282), language (P407), variants (P460), different-from (P1889) | Wikidata | CC0 | data/raw/sel, props, labels(40) |
| IPA (P898, 348 names) | Wikidata | CC0 | raw/ipa.json |
| Notable bearers: count by citizenship and birth decade | Wikidata P735 + P27/P569 | CC0 | raw/agg.json |
| Meaning / history text | Wikipedia lead (REST summary), per language | CC BY-SA 4.0, attributed with link | raw/wp/<lang>.json |
| Births by name and year | US SSA (public domain) 1880–2017 local copy; Norway SSB table 10467 (CC BY 4.0) 1880–2017 local copy | | data/pop/us,no |
| World map | Natural Earth 1:110m | Public domain | built into data/geo.json |

Fetch script for newer official series (SSA to 2025, Insee 1900–2024, SSB to 2025, CSO Ireland 1964–2024): `data/pop/fetch_pop.py` — runs where statistics sites are reachable; the sandbox cannot reach them.

## Audit (24.12.2026)
- 48,533 Wikidata given-name items → 44,184 canonical spellings; 2,003 spellings had several items (e.g. Anna ×9) and are merged as forms of one record.
- IPA present for 348 names only → Sound lab marks device speech as generated.
- Meanings: Wikidata has no structured meaning; text comes only from Wikipedia leads, shown with source. No meaning is written by us.
- Popularity: only official birth registers count as popularity. Wikidata bearer counts are labelled "notable people in Wikidata", never "popularity".

## Canonical record
key = slug of the main label; fields: forms (all QIDs), labels per locale, gender (m/f/u; merged → u if items disagree), languages where the name is used (P407 — not etymology), scripts, IPA[], variants (QIDs → canonical keys), bearers {total, byCountry, byDecade, top people}, wiki {lang: [title, extract]}, pop {cc: {F|M: {c, s}}}.

## Pages
- Indexed profile pages: top 3,000 records by score (bearers, sitelinks, births); a locale gets the page only if the name has a label or article in that language.
- All other records: searchable, open in a client-rendered profile (`/l/name/?n=`), `noindex`.
- Never: generated spelling variations, invented rankings, estimates presented as counts.
