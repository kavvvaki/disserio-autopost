# Onomia v2 — Interaction, motion, responsive, assets

## Interaction
- Search (home, header, every tool): type-ahead from the locale index (local script + Latin), modes Name / Meaning / Language / Country. Enter opens the best match; ↑↓ move; Esc closes; empty and no-result states explain what to try.
- Name stage: cycles scripts every 2.4 s; pauses on hover/focus and when hidden; click a script to pin it; play speaks the name in that language with the device voice (labelled), wave follows the speech.
- Profile actions: Compare (adds to compare list, max 3), Save (collection in localStorage), Share (Web Share API → copy link fallback).
- Map: pick name → choropleth; hover/tap country → side panel (count, source, year span, sample note); wheel/pinch/buttons zoom; keyboard: +/−, arrows pan.
- Trends: country select, up to 4 names, year brush (drag handles), toggle share/count, peaks labelled; unsupported country → explicit "no official series" state.
- Network: drag nodes, click to recentre, double-click opens profile; legend explains edge types.
- Discover: every filter changes results live with a count; each result line says why it matched.
- Compare: URL holds names (`?n=maria,mary`) so results can be shared.
- Saved: collections (create, rename, delete), export JSON, share link.

## Motion
One authored moment per screen: the name stage morph (letters crossfade with blur 6px→0, 520 ms, cubic-bezier(.2,.8,.2,1)). Charts draw once on reveal (path length, 700 ms). Map choropleth fades 240 ms. Graph settles by simulation, stops when idle. All stop with `prefers-reduced-motion` and on hidden tabs.

## Responsive
Breakpoints 1440 / 1280 / 1024 / 768 / 390 / 360. Mobile is its own layout: search first, scripts ticker, tools with bottom controls, map ↔ list switch, tables become stacked rows. No horizontal scroll at any width (checked by prod_check).

## Assets
No photos or portraits. Only: fonts (Manrope, Inter, JetBrains Mono — OFL, self-hosted from @fontsource), Natural Earth 110m geometry (public domain), inline SVG icons drawn for the site (1.5px stroke). Manifest in `portfolio/sites/name-atlas/brand/ASSETS.md`.
