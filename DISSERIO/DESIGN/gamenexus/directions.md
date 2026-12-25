# GameNexus — three art directions

The owner allowed choosing the design myself and will review it in the morning (25.12). I'm choosing **B**; A and C stay here in case it needs redoing.

## A. "Cartridge shelf"
Metaphor: a shelf of physical boxes and cartridges. Warm wood, plastic, box spines.
Palette: #2B2118 wood, #F2E6D0 paper, #D9482B red, #2F6E8F blue. Fonts: Unbounded + Onest.
Main screen: a shelf with spines, and the picker as a cartridge you insert.
Risk: nostalgia for the 90s doesn't fit board games or modern games; it drifts into a "retro" stereotype.

## B. "Game table" — chosen
Metaphor: **a table for the evening** where cards are dealt. Video games and board games look the same: tiles and cards on a felt-green tabletop with paper rules. The picker literally deals three cards.
Palette: #17352B deep felt green, #F4EFE3 card stock, #1C1C1A ink, #E8A33D brass (accent, at most one per screen), #C8553D chip red (only for "coming out soon"), #7FA88F faded green.
Fonts: **Bricolage Grotesque** (headings, lively and with Cyrillic) + **Onest** (body). Numbers in tabular figures.
Main screen (1440):
```
[logo  Pick  Collection  Calendar  Tabletop  Catalog     lang]
┌──────────── felt green ─────────────────────────────────────┐
│ What should I play tonight?   (large, on the left)          │
│ [15 min][An hour][An evening][Weekend]                      │
│ [Unwind][Challenge][Story][With friends][Something new]     │
│ [Alone][Two of us][A group][With kids]  [Deal ▸]            │
│        ┌card┐ ┌card┐ ┌card┐  ← three cards fan out          │
└─────────────────────────────────────────────────────────────┘
 Paper sheet: "Coming soon" ribbon by date · genres · tabletop
```
Mobile 390: the three answers are horizontal chip rows, the cards stack as a deck and swipe.
Covers: generated, not taken from publishers. A pattern drawn from the genre (the stripes, circles and grid of a board-game box), the title set in type, the year in a corner. Each game has its own colour pairing from a hash of its ID within the palette.
Motion: (1) dealing the cards, 420 ms, cubic-bezier(.2,.8,.2,1), a 60 ms stagger, only on the "Deal" click; (2) flipping a card for its reason, 300 ms; (3) a card swipe on a phone follows the finger; (4) a "+1" when adding to the collection, a scale pulse of 150 ms. Off under prefers-reduced-motion.
Signature feature: the deal itself, plus "swap one card" while keeping the other two.

## C. "Release radar"
Metaphor: a mission dashboard. A dark screen, a timeline of releases, radar.
Palette: #0E1116, #A6FF4D acid green. Rejected straight away: that's the typical "dark + acid accent" AI pairing (impeccable list of anti-patterns), and it puts the calendar first when the main thing is the picker.

## Checked against anti-patterns (impeccable, frontend-design)
No gradient text, glows, neon, cream + terracotta, uppercase eyebrows over every heading, or "→" in buttons. Numbered markers only where there is an order. One accent per screen.

## v3 (25.12.2026, владелец): тёмный геймерский
Владелец отклонил светлый v2 («в тысячу раз хуже других») и выбрал тёмный геймерский вид.
- Палитра: фон #0B0C16, поверхности #161827/#1D2033, линии #272A42, текст #EEF0FF/#AEB3D6, акценты фиолетовый #8B5CFF, бирюзовый #2BD9F5, оранжевый #FF7A1A (главные кнопки), зелёный #3BE38B (скидки, онлайн).
- Шрифты: Russo One (заголовки, кириллица) + Nunito Sans (текст). Оба OFL, в портфеле больше нигде не используются.
- Картинки: официальные материалы магазинов (Steam: обложка 600×900, hero, скриншоты, HLS-трейлеры; Nintendo eShop и Microsoft Store: обложки), со ссылкой на магазин. Без обложек — наши жанровые иллюстрации. С новостных сайтов и форумов не берём.
- Эффекты: Ken Burns и полоса прогресса в герое, 3D-наклон с бликом у карточек, трейлер при наведении (десктоп), счётчики онлайна, кольцо Metacritic, конфетти в мини-играх. Всё выключается при prefers-reduced-motion.
- Новые разделы: Топы, Скидки (цены по 19 регионам Steam), Мини-игры (Угадай игру, Больше/меньше, Угадай год), Подбор свайпами, Рулетка, Тир-лист (PNG и ссылка), Сравнение, уровни XP.
