# Mindaltis: product

A free gym for the head: fourteen short browser games for reaction, attention, memory and thinking. No sign-up, no server, no promises.

- **First screen**: the big button is a real one-try reaction test; beside it the three ways in: a five-minute check-up, the daily workout, the list of games.
- **Games** (`engine/games.mjs`): speed, aim / schulte, stroop, attention / memory, digits, order, seen, n-back / logic, space, numbers, math. Tasks come from a seed (`engine/items.mjs`), so a challenge link and the daily set give everyone the same tasks.
- **Check-up** (`/checkup/`): six short games, four skills, what to train, a picture to keep.
- **Daily workout** (`/today/`): three games by the local date, streak, one toy on the shelf for each finished day, a result to share.
- **Challenge**: the link carries the seed, the number, the points and a name (20 characters). Nothing is stored on a server.
- **Two players** (`/duo/`): one screen, three kinds of rounds, first to seven.
- **Progress** (`/report/`): skills, records, calendar, shelf, backup file. Storage key `mindaltis.v2`.
- **Points** 0 to 100 are our own scale, explained on `/how/`. No IQ, no diagnosis, no comparison with other people.
- **Pictures**: models in `tools/mindaltis/toys/scene.js`, exported with `render.mjs`, rendered with Blender Cycles by `render.py` on a GitHub runner. Icons and `og.png`: `tools/mindaltis/pictures.mjs`.
- **Look**: one solid colour per skill, Onest, everything pressable moves like a key.
- **Money**: advertising only. The earlier paid report is gone.

Checks: `node tools/mindaltis/build.mjs`, `node --test tests/mindaltis-*.test.mjs`, `node tools/mindaltis/check.mjs <shots> ru,en games|modes|pages`.
