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

## Second set of tests (25 December 2026)

- 25 tests instead of 14. New: an IQ-style test (40 tasks in 25 minutes or 12 in 8, eight kinds of tasks), fold, scales, gears, cubes, code, tower, hue, paint, clock, eye.
- The IQ-style test never names an IQ score: there is no norm sample. It gives right answers, four areas and an explanation of every mistake.
- Code: `engine/more.mjs` (tasks), `engine/show.mjs` (drawing), `more/i18n/<language>.mjs` (texts). A language without the file shows the earlier 14 games.
- Checks: `tests/mindaltis-more.test.mjs`; `tools/mindaltis/check.mjs <out> <language> games|small|modes|pages [tests]`.
- Payments are not connected. Prices wait for the owner's decision.

## Third set of tests (25 December 2026)

- 77 tests in six groups: thinking, attention, memory, reaction, sums, countries. The third set has 52 tests in `engine/next.mjs`; texts in `next/i18n/`, turned into full pages by `next/grow.mjs`. A language shows them only when its file is there.
- Ways to play: choice with an instant answer, typed sums, sprints, a marathon until three mistakes, and seven games of their own.
- Every task is made from a seed, so each run is new; a challenge link repeats the same tasks for a friend.
- Combo: every fifth right answer in a row. 21 awards on the progress page. Search and a random test on the home page.
- Names of countries, currencies and languages are written into the page at build time (Intl): browsers lack some languages.
- Flags: `brand/img/f/`, from flag-icons 7.10.0 by Panayiotis Lipiridis, MIT licence (https://github.com/lipis/flag-icons). Countries and flags follow ISO 3166.
