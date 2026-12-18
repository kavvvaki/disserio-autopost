# Проверка аудита 19.12.2026 по коду (этап I0)

База: коммит `17fda5a` (main на 19.12.2026). Архив `Disserio-sources-2026-12-19.zip` совпадает с main, кроме шрифтов `assets/fonts` (в архив не попали).
Живое состояние Cloudflare (только чтение, 19.12.2026): Worker `disserio` (домены disserio.com, www), `disserio-units` (маршрут `*.disserio.com/*`), `disserio-bot`; DNS `AAAA *` proxied; тариф зоны Free.
Сборка в этой среде: `gen.py` — 41 с, 17 512 HTML, 0 ошибок (аудит не дождался конца за 120 с — это была медленная среда, не дефект).

| № | Утверждение аудита | Подтверждено? | Доказательство (до исправления) | Исправление и тест |
|---|---|---|---|---|
| P0-1 | Автостатьи запускают старый деплой | Да | `daily-article.yml:51`, `translate-blog.yml:37` — `gh workflow run deploy-site.yml` | вызов `deploy-site-r2.yml`; старый деплой заблокирован; `tests/test_p0.py::Workflows` |
| P0-2 | check.py принимает 0 HTML за успех | Да | `services-site/check.py:81` — выход 0 при пустом списке; `check_units.py` проверял только найденные папки | минимум 15 000 HTML, `expected_pages.json`, обязательные файлы; строгий список 26 сайтов; `SiteCheck`, CI |
| P0-3 | geo.js шлёт на несуществующие языки | Частично | `geo.js:12` — часовой пояс СНГ перебивал язык браузера. Главная шла только на kk/en (есть), /3d/ собран на 21 языке (есть) — 404 не было | новый порядок, цели сверяются с собранными страницами в check.py; `tests/geo.test.mjs` (10 сценариев) |
| P0-4 | Worker запрещает камеру/микрофон для Room | Да | `ecosystem/worker/index.js:5` — общий `camera=()` | `camera=(self), microphone=(self)` только room.; `tests/units-worker.test.mjs` |
| P0-5 | Мониторинг не видит 26 поддоменов | Да | `status_check.py:27` — только live/external; в units.json 30 planned | states staging/planned; проверка всех staging/live + smoke; staging обязан быть noindex; `Status` |
| P0-6 | Глобальный LAUNCH открывает всё | Да | `build_units.py:8` | per-site/per-page `index_status`; LAUNCH ломает сборку; `IndexGate` |
| P0-7 | run_worker_first: true тратит запросы Worker | Да | `services-site/wrangler-r2.jsonc:5`, `ecosystem/wrangler.jsonc:6` | основной Worker — только 20 маршрутов R2 (проверено `wrangler deploy --dry-run` 4.176.0); units оставлен (маршрут по Host), см. D-P0-7; `R2Config` |
| P0-8 | upload_r2 не замечает устаревшие объекты | Да | `upload_r2.mjs:69-70` — манифест перезаписывается, сбой записи не меняет код выхода | `r2plan.mjs`, отчёт `_stale.json`, мягкое удаление по правилу, ошибка манифеста = exit 1; `tests/r2-upload.test.mjs` (8 сценариев: загрузка, замена, без изменений, устаревшие, корзина, повтор, сбой манифеста) |
| P1-10 | Нет PR-проверки ecosystem | Да | `site-check.yml` только `services-site/**` | `ecosystem-check.yml`; `deploy-units.yml` сначала гоняет тесты |
| P1-11 | Wrangler не закреплён | Да | `npx --yes wrangler@4` во всех деплоях | `wrangler@4.176.0`; минимальные permissions у деплоев |

Не входит в P0 и ждёт решения владельца: OWNER_ACTIONS 17 (индексация 3D на 18 языках), 18 (частота автостатей), 19 (формулировки «Снижение ИИ»).
Ещё не сделано из P1 (следующие PR): pin GitHub Actions по SHA, lockfile Python с хешами, Semgrep/Lighthouse/axe в CI, единый source of truth реестров, отдельные дизайны 26 сайтов.
