# Product

<!-- impeccable:product-schema 1 -->

Source: owner's brief "MYCORA — Complete product and design redesign" (23.12.2026) and the data audit in `DISSERIO/DESIGN/mycora/brief-v2.md`. Facts below are taken from that brief; nothing was added beyond it.

## Platform

web

## Users
- Curious people anywhere in the world who saw a mushroom (on a walk, in a photo, in a shop) and want to know what it is and how it lives.
- Hobby foragers and nature walkers who want to learn identification principles, compare look-alikes and see season and distribution.
- Students and teachers looking for clear morphology, taxonomy and ecology with sources.
- Visitors arrive mostly from search engines and AI assistants, on phones as often as on desktops, in 40 languages.

## Product Purpose
Mycora is an interactive platform for exploring fungi: discover species, understand anatomy, compare similar species, see habitat, distribution and season, explore mycelium and ecological relationships, and keep a personal field journal. Success: a visitor wants to explore a mushroom, not just look at a photo — compares it, opens its habitat and season, discovers the hidden world of mycelium.

## Positioning
"Living Fungi Intelligence": a modern international mycology tool built on real open data (iNaturalist photos with licences, GBIF occurrences, Wikidata traits) with honest uncertainty, rather than an old encyclopedia or a generic nature site.

## Operating Context
- Phone in a forest or at home after a walk; desktop for study and comparison.
- Data sources: iNaturalist (photos, observation counts), GBIF (occurrences), Wikidata (traits, edibility where sourced), Wikipedia links.
- Static site exported to files (free host limit 20 000 files per site); heavy tools load on demand.

## Capabilities and Constraints
- 1100 species (Basidiomycota 737, Ascomycota 362, other 1); 204 lichens are a separate category; photos for all, CC licences with authors.
- Edibility is sourced for only 299 species; it is shown only where sourced, with a warning.
- MycoID shows candidates and features, never a permission to eat. Safety information is always free.
- Required tools: species catalogue with real filters, species profile, MycoID + result, MycoMap (GBIF, source and date shown, sensitive locations hidden), Season Radar, Spore Print Lab, Mycelium Explorer (educational model clearly labelled), anatomy, families/taxonomy, comparison, field journal (local, not auto-published), library, conservation (cited only), search, legal/support/methodology.
- 40 languages; Latin names never translated; no incomplete language versions published.
- Undecided: accounts and premium (brief lists them; no backend chosen yet — journal stays local in the browser).

## Brand Commitments
- Name: Mycora. Concept: Living Fungi Intelligence.
- Light foundation required; dark only inside immersive visualisations. Must not look like other Disserio sites, an old encyclopedia, a vintage museum, a brown-gold catalogue or identical image cards.
- Owner palette suggestion: mineral #F1F5ED, deep forest #183A32, electric lime #B9E64A, mushroom orange #F17845, turquoise #45B9AC, coral warning #E74F4F.
- Owner fonts: Space Grotesk (headings), Inter (body), IBM Plex Mono (scientific data).
- Hero headline given by owner: «Мир грибов — гораздо больше, чем кажется.»
- Composition reference: owner image `946aab1e` (macro photo hero, search, quick chips, category tiles, map tile, "mushroom of the day") — direction only, not to be copied; fewer glass panels, more unusual graphics, macro photos, dynamic visualisations.

## Evidence on Hand
- `data/fungi.json`: species records with names in 14 languages, taxonomy, iNaturalist photo URLs (author, licence), observation counts, Wikidata traits.
- No testimonials, no user counts, no expert endorsements: do not invent any. Counts shown must come from the data.

## Product Principles
1. Explore, don't just look: every species leads to comparison, habitat, season and relationships.
2. Honest science: show the source and the uncertainty; never invent traits, edibility or distribution.
3. Safety first and free: no eating verdicts; dangerous look-alikes are prominent.
4. Real photos of the right species, with author and licence.
5. Fast everywhere: heavy tools load only where used.

## Accessibility & Inclusion
Readable on phones outdoors (contrast), keyboard reachable tools, reduced-motion respected, scripts for 40 languages incl. RTL.
