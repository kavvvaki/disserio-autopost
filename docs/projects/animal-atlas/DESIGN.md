# Faunary: species profile design system (lion page first)

Status: stage 3 (the lion page, `/{loc}/mammals/lion-140/`). Other species keep the card page until the owner approves this one.

## 1. Concept: "Nature Intelligence Interface"
This is a scientific editorial page with a cinematic photo first screen. The interface stays quiet: thin rules, numbers in tabular figures, instrument-style labels. Colour and light come from the photographs. Gold marks the main action and the data. Cyan marks interactive and geographic layers. There is no glassmorphism and no neon frames. Shine (foil) stays only on the collectible cards.

## 2. Tokens
| Token | Value | Use |
|---|---|---|
| `--p-bg` | `#05090D` | page background |
| `--p-bg2` | `#0A1218` | alternating bands |
| `--p-surface` | `#101B22` | panels, map sea |
| `--p-line` | `rgba(242,240,233,.10)` | rules, borders |
| `--p-ink` | `#F2F0E9` | main text |
| `--p-mute` | `#9AA7AA` | secondary text |
| `--p-gold` | `#F3B52E` | data, primary action, current range |
| `--p-cyan` | `#38D9E8` | interactivity, observations, focus |
| `--p-ember` | `#E0603A` | former range, threats |
Status colours are reused from the cards (LC…EX).

**Type.** Cormorant (display, italic for Latin names) and Manrope (interface). Both are self-hosted with 5 subsets (latin, latin-ext, cyrillic, cyrillic-ext, vietnamese).
Scale (clamp): display 72→168, h2 40→64, h3 24→30, body 17, small 13, label 11 (uppercase, tracking .16em).

**Spacing.** Base 8 px: 8 / 16 / 24 / 40 / 64 / 96 / 144. Sections: 96–144 px vertical.

**Grid.** 12 columns, max 1360 px, gutters 24 px. Full-bleed: hero, map, gallery band.

**Radii.** 4 px (inputs), 14 px (panels), 999 px (pills).

**Shadows.** Only `0 30px 80px -30px rgba(0,0,0,.8)` on lifted elements.

**Motion.** Easing `--ease-out: cubic-bezier(.2,.8,.2,1)`, `--ease-io: cubic-bezier(.65,0,.35,1)`. Durations 160 ms (hover), 320 ms (tabs, tooltips), 700 ms (reveals), 1200 ms (number count-up).

**Breakpoints.** 390 (phone), 768 (tablet), 1024 (laptop), 1440 (desktop).

## 3. Components
- **Section navigation.** Sticky bar under the header with a sliding indicator driven by scrollspy.
- **Hero.** Three photo layers: graded background with the lion removed, cut-out lion, and a light layer that follows the pointer. Small parallax (≤14 px), and a slight scale and fade on scroll. Quick facts sit in a vertical "instrument" column with the status dial.
- **Classification ladder.** Kingdom → species as a horizontal rail with nodes; each rank opens its group in the atlas.
- **Fact numerals.** Large numbers with units and a numbered source mark.
- **Characteristic chart.** Tabs: weight, length, lifespan, speed. Female and male ranges are animated bars on a real scale, with a human reference line.
- **Chapter tabs.** Overview, appearance, behaviour, diet, reproduction, habitat. Each tab has its own composition: photo left or right, panorama, or numbers inside the text.
- **Range map.** SVG with d3-geo (Natural Earth 1:50m, public domain), zoom, pan, pinch and keyboard control. Layers:
  - present range: countries from Wikidata P9714;
  - former range: countries named in the Wikipedia "Lion" article;
  - GBIF records 2000+ (human observations);
  - GBIF records before 1950.
  
  Records from countries outside the wild and former range (zoos) are excluded. Hover shows a tooltip with the country, its status and the record count. Legend and focus buttons (World / Africa / India) are included.
- **Relationship graph.** Radial tree of the family: family → subfamily → genus → species from atlas data. Click to focus a branch; species nodes link to their cards.
- **Gallery.** Editorial mosaic plus a full-screen lightbox (arrow keys, Esc, swipe). Every photo carries author, licence and a link.
- **Contextual popover.** Hovering or focusing a species in the graph or related list shows its card data without leaving the page.
- **Sources.** Numbered references linked from facts.

## 4. Data rules
- Measurements come only from cited sources (Wikipedia "Lion" with its references, and Wikidata Q140 with qualifiers). Where a value is missing, the block is hidden; nothing is estimated.
- There are no protected-area or habitat-threat layers: WDPA and IUCN range polygons are licence-restricted, so the map says so in its note.
- Photos are self-hosted WebP derivatives of Wikimedia Commons files (CC BY-SA). The changes are stated ("resized, colour-graded; background separated for the hero").

## 5. Technology choices
- No GSAP or Motion: the effects are covered by CSS transitions, IntersectionObserver and one rAF loop that runs only while the pointer is over the hero.
- No Three.js: there is no meaningful 3D data for a species page, so adding it would be decoration.
- d3-geo, d3-zoom and d3-selection are used instead of MapLibre: the map is country-level and record-grid only, so a light SVG is enough (no WebGL, no external tiles, CSP stays strict). It loads only when the map scrolls into view.
- Cross-document View Transitions are used for page changes, with a fallback to a normal navigation.
- `prefers-reduced-motion` turns parallax, count-ups and reveals off.

## 6. QA
Playwright screenshots at 1440 / 1024 / 768 / 390, e2e for tabs, map layers and tooltip, graph focus, lightbox, and no JS errors.
