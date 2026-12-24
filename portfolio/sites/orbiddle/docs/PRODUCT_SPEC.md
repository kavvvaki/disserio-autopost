# Orbiddle

Working name PuzzlePlanet. The new name joins "orb" and "riddle". RDAP showed orbiddle.com unregistered on 2026-12-24 and a web search found no product with this name; trademark registers were not searched.

- Free site, six puzzles: sudoku, picture cross, wires, word search, suns and moons, minesweeper without guessing. Three levels each.
- Puzzles are made in the browser from `game|date|level`, so the puzzle of the day is the same for everyone and no server runs are used.
- Guarantees covered by `tests/orbiddle-engine.test.mjs`: one answer (sudoku, suns and moons), line logic alone (picture cross), no guessing (mines).
- The first solution of a puzzle adds one thing to its land on the 3D planet. Progress lives in `localStorage` only.
- Word lists: Wikidata labels and Wikipedia titles, ready in 40 languages (`data/words.json`).
- Look: sunflower yellow, ink brown, six saturated land colours, Dela Gothic One and Rubik.
- Money: advertising only. Adsterra units are not created yet, so the site carries none. No advertising next to the board.
- Browser check: `node tools/orbiddle/check.mjs` plays every puzzle to the end at four sizes.
- Left: 38 languages, Adsterra keys.
