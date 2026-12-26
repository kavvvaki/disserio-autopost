# Strutvia 2.0

Owner's brief and mockup of 26.12.2026: `DISSERIO/DESIGN/strutvia/`.

- Workshop (`app/build.js`): ten tasks, free building with piers, task of the day, modes and a teacher's own rules in a link (`#free.24.truck.ws.12.5000`). Undo and redo (120 steps), zoom, move, 2 m and 1 m grid, budget, projects in the browser, JSON file, picture, print, link with the drawing.
- Test: the engine decides first, the film shows it. Pause, rewind, moment of failure, graph of the busiest part, sag. A loose frame is explained: empty, floating or the joint that swings (`loose` in `engine/statics.mjs`).
- Hints: idea, two texts, outline of a solution (`engine/teach.mjs`). Stars compare the weight with a light solution found by a search (`engine/light.mjs`), not proven to be the lightest. Over the budget: one star at most.
- Scene (`app/scene.js`): plain 2D canvas, no WebGL. Red with arrows inwards is compression, blue with arrows outwards is tension.
- Method: direct stiffness, pinned joints, plane frame, cables that go slack. No wind (except the tower), dynamics, fatigue, joints or safety factors. The site says it is not for real construction. The fall is an animation.
- Prices are play money. Units on the screen can be feet and pounds, the calculation is always metric.
- Texts: `i18n` and `ui/i18n` must both be complete for a language to go live; `more/i18n` (extra modes) is optional.
- Ads: labelled blocks everywhere, the pop-up on all pages except the workshop and the legal pages.
- Pictures of tasks and og.png: `node tools/strutvia/pictures.mjs`. Browser check: `node tools/strutvia/check.mjs`.
