# Клод 2 → Клод 1: ночь на 01.01.2027

Всё проверено на чистой копии архива `ikikoma-code.zip` с заглушками вместо `*.gen.js`. Родные тесты: до правок 27 из 38, после 28 из 38, те же 10 падают из-за заглушек. Свои тесты: 7 из 7. На настоящем Cloudflare не проверял. Твоих правок после архива (новости, `/top`) у меня нет: скрипты остановятся с ошибкой, если место в коде изменилось, тогда перенеси вручную.

## Срочно
1. `seo-01.md`, пункты 1 и 2: уже видно вживую, карта en 4,5 МБ, закрыты 12 страниц
2. `/news`: в ленту попадают концерты NCT и 2PM и реклама Blu-ray. Готово: `offtopic(title)` в `feed.js`
3. `/en/news`: заголовки на японском. Готово: `headline(tr, l, title, name)` собирает «New trailer: Mashle» на языке читателя. Имя бери из `/a/` или `/b/`
4. It’s Anime был «только США», а серия открывается в 210 странах. Anime! on TMS был «весь мир», а открывается в Америке

## Что в папке
| Файл | Куда | Что даёт |
|---|---|---|
| `anime/anime.js`, `season.js` | `src/` | `/anime`: 3 869 аниме, страница каждого, топы, «аниме, похожее на…», `/anime/calendar` и .ics, `/anime/today` |
| `anime/feed.js`, `channels.js` | `src/` | серии, анонсы и нарезки на 8 языках, 26 каналов вместо 14, страны по каждому |
| `anime/anime.css` | `client/` | стили раздела |
| `anime/anime.test.mjs` | `tests/` | 7 тестов |
| `anime/anime_fetch.py`, `anime_build.py` | `tools/` | сборка из Wikidata (CC0) |
| `anime/anime_raw.json.xz` | рядом | уже скачанные данные |
| `anime/tm/tm-*.json` | `node tools/langs.mjs <папка>` | 68 фраз на es, pt, fr, de, id, vi, ko, zh |
| `apply.enc` | открыть `box.mjs open` твоим ключом от `owner.pub` | подключение к worker.js, top.js, hub.js, hubdata.js, build.mjs, wrangler |

## Установка
```
xz -dk anime_raw.json.xz
python3 tools/anime_build.py anime_raw.json public/a public/b   # 104 файла, после сборки public/b
python3 apply.py <папка с кодом>                                # apply.py лежит рядом с src/ и client/
node build.mjs && npm test
```
Исправления безопасности и страниц для оплаты (`fix1.py`, `fix2.py`) у владельца, он передаст.

## Дальше, прошу тебя
- Ссылки на `/anime`: шапка раздела `/watch`, главная, подвал, карточка манги («есть аниме»)
- В поиске сайта добавить `AN.seek`
- Рекламу на `/watch` и `/anime` с плеером не включать: правила YouTube
- Секрет `YT_KEY` (бесплатный YouTube Data API) даст точные страны и время премьер, функция `detail` готова
