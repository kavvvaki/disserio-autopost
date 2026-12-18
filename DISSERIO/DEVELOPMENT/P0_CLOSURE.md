# Закрытие P0 — доказательства (19.12.2026, ветка claude/p1-hardening, PR #14)

Метод: одни и те же регрессионные тесты запущены на коде **до исправлений** (коммит `17fda5a`) и **после** (ветка PR #14).
До: Python — 19 из 20 тестов падают; Node — 6 из 20 файлов/сценариев падают (часть файлов не может даже загрузиться: функций ещё нет).
После: Python 20/20, Node 41/41. Те же тесты автоматически идут в GitHub Actions: `pr-gate.yml` (каждый PR и push в main), перед каждой выкладкой (`deploy-site-r2.yml`, `deploy-units.yml`).

| P0 | Файлы и строки (после) | Что исправлено | Тест, воспроизводивший ошибку | До → после |
|---|---|---|---|---|
| P0-1 устаревший деплой | `daily-article.yml:51`, `translate-blog.yml:37` → `deploy-site-r2.yml`; `deploy-site.yml:5–19` (ввод LEGACY-NO-R2, < 19 000 файлов) | Автоматика больше не может вызвать деплой без R2. По логам Actions до исправления он реально срабатывал (#25, #26, 18.12 20:33 UTC) | `test_no_workflow_dispatches_legacy_deploy`, `test_content_workflows_use_r2_deploy`, `test_legacy_deploy_is_locked` | FAIL → OK |
| P0-2 пустая сборка = успех | `services-site/check.py:19` (нет site/), `:88` (минимум HTML и падение > 5% от `expected_pages.json`), `:105` (цели geo.js); `ecosystem/check_units.py:14,45` (ровно 26 сайтов, ≥ 100 страниц, sitemap/robots/index_status) | Пустая, урезанная или несогласованная сборка роняет проверку | `test_missing_site_fails`, `test_empty_site_fails`; `check_units` в CI | FAIL → OK |
| P0-3 язык | `services-site/assets/geo.js:14` (список собранных версий), `:20` (порядок выбора) | Явный выбор → языки браузера → часовой пояс; цели сверяются со сборкой в check.py. Поправка к аудиту: 404-редиректов не было, ошибка — пояс перебивал язык | `tests/geo.test.mjs` (10 сценариев), сценарий «казахский в Алматы» | not ok → ok |
| P0-4 камера/микрофон Room | `ecosystem/worker/index.js:12–16`; `ecosystem/build_units.py:22,25` (`_headers` сайта) | `camera=(self), microphone=(self)` только room.; остальные запрещены; файлы `_headers` совпадают с политикой Worker | `units-worker.test.mjs`: «room: камера и микрофон…», «_headers совпадают…» | not ok → ok |
| P0-5 мониторинг | `ecosystem/status_check.py:12,34`; `units.json` (26 staging, 4 planned) | Проверяются все staging/live/external + маршруты smoke; staging обязан быть noindex; после выкладки units — автоматически | `test_all_deployed_subdomains_monitored`, `test_staging_must_be_noindex` | ERROR → OK |
| P0-6 глобальный LAUNCH | `ecosystem/build_units.py:11` (состояния), `:36` (`page_indexable`), `:172` (robots), `:261` (sitemap только indexable) | `index_status` сайта и страницы; LAUNCH ломает сборку | `test_launch_flag_rejected`, `test_page_needs_site_and_page_indexable`, `test_no_unit_indexable_yet` | FAIL → OK |
| P0-7 Worker на каждом запросе | **Основной сайт:** `services-site/wrangler-r2.jsonc:13` — `run_worker_first` = 20 маршрутов R2 из `r2_prefixes.json`. **Ecosystem:** `ecosystem/split_workers.py:17` + `deploy-units-split.yml` — 26 Worker без кода | См. раздел P0-7 ниже | `test_r2_prefixes_consistent`, `test_units_split_workers_are_static_only`, dry-run всех 28 конфигураций в CI | FAIL → OK |
| P0-8 устаревшие объекты R2 | `services-site/r2plan.mjs` (план, правила), `upload_r2.mjs:45` (проверка правил), `:7` и конец файла (`_routes.json`, `_stale.json`), `worker/index.js:24,52` (301/410), `r2_retire.mjs:17` (проверка на живом сайте → корзина), `r2_restore.mjs:17` (откат) | См. раздел P0-8 ниже | `tests/r2-upload.test.mjs` (13), `tests/main-worker.test.mjs` (10) | файлы не загружались → 23/23 ok |

## P0-7: обе конфигурации Cloudflare

**Основной сайт (Worker `disserio`).** `run_worker_first` — только `/en`, `/en/*`, … для 10 разделов из `r2_prefixes.json`. Все остальные адреса (главная, /uslugi/, /3d/, /servisy/, картинки, CSS, JS — 299 файлов assets) отдаются напрямую из статики: Worker не запускается, запрос не тратит лимит 100 000/сутки и бесплатен. Заголовки безопасности для них берутся из `site/_headers` (проверено в API: правила `/*` применены к версии). Проверка: `wrangler deploy --dry-run --config wrangler-r2.jsonc` в CI; тест сверяет список с Worker и `split_site.py`.

**Ecosystem (26 поддоменов).** Честно: в текущей схеме (один `disserio-units`, статика лежит под папками `dist/<host>/`) Worker запускается на **каждый** запрос, и `run_worker_first: false` ничего не изменит — без кода нельзя выбрать папку по Host. Поэтому решение — отдельный Worker **без кода** на каждый сайт (`du-<id>`, assets only, маршрут `<host>/*`, точнее общего `*.disserio.com/*`). Код подготовлен и проверен dry-run в CI, но **не выложен**: это изменение production-маршрутов, нужен ваш ответ (OWNER_ACTIONS 22). До миграции ecosystem продолжает тратить по одному запросу Worker на каждый запрос к поддоменам — сейчас трафик там минимальный (все сайты noindex).

Расчёт запросов Worker в сутки (≈ 15 запросов на просмотр страницы: HTML, CSS, JS, картинки):

| Активных пользователей/сутки (×5 страниц) | Основной сайт до (всё через Worker) | Основной сайт после (только R2-разделы, ~ 1 запрос на страницу) | Поддомены сейчас (всё через Worker) | Поддомены после миграции |
|---|---|---|---|---|
| 100 | ~7 500 | ~250–500 | ~7 500 | 0 |
| 1 000 | ~75 000 | ~2 500–5 000 | ~75 000 | 0 |
| 10 000 | ~750 000 (лимит Free превышен) | ~25 000–50 000 | ~750 000 (лимит превышен) | 0 |

Оценка порядка величины, не замер; лимит Free — 100 000 запросов Worker в сутки на аккаунт (developers.cloudflare.com/workers/platform/limits, 19.12.2026).

## P0-8: политика устаревших объектов R2

1. `upload_r2.mjs` сравнивает старый манифест бакета с новой сборкой → `stale` (лежит в R2, но не собирается).
2. Правила — `services-site/r2_retire.json`: `redirects` (старый адрес → новый, 301) и `retired` (410). До заливки правила проверяются: источник в разделах R2, страница больше не собирается, цель существует, нет цепочек и конфликтов. Ошибка правила — заливка не начинается.
3. Правила пишутся в бакет как `_routes.json`; Worker применяет их **раньше**, чем читает объект — адрес отвечает по правилу сразу, даже пока старый объект лежит.
4. `stale` без правила **не удаляются** и открываются как раньше; они в отчёте `_stale.json` и в предупреждении CI. Решение по ним — добавить правило.
5. Удаление — отдельный шаг `r2_retire.mjs` (ручной запуск `deploy-site-r2` с `retire=yes`): для каждого объекта с правилом проверяется **живой** ответ (301 на нужную цель или 410); только тогда объект переносится в `_trash/<дата>/` и убирается из манифеста. Не подтвердилось — не трогаем.
6. Откат: `node r2_restore.mjs <дата>` возвращает объекты из корзины; правило убрать из `r2_retire.json`.

Сейчас правил нет, удалять нечего; первый отчёт `_stale.json` появится после следующей выкладки.
