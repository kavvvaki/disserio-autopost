# SESSION BRIEF — читать первым (1–2 экрана)

Обновлено: 20.12.2026. Главный документ: `PROJECT_PASSPORT.md` (v4.0, черновик). Задание этапа: `HANDOFF_v4.0.md`. Следующая задача: `NEXT_TASK.md`.

## Где мы
- Код в `main` (ветки вливаются через PR). Сборки и тесты локально зелёные на 19.12.2026.
- **GitHub Actions стоят с 19.12.2026 ~18:40 UTC** (биллинг: «recent account payments have failed or your spending limit…»). Не выкладываются room, visibility, grow, studio; не идут автопосты, статьи, status, pr-gate. См. OWNER_ACTIONS 33.
- Временный обход без смены видимости репозитория: переменная репозитория `RUNNER` (Settings → Secrets and variables → Actions → Variables). Пусто — GitHub-раннер `ubuntu-latest`; `self-hosted` — свой компьютер (Linux, с sudo, ffmpeg, Python 3, Node). Убрать переменную — снова GitHub.

## Сделано (кратко, детали в PROGRESS.md)
- Портал disserio.com: R2, Worker, логотип v3, страница `/servisy/` (26 сайтов + Соавтор), заголовки безопасности.
- 26 поддоменов собраны на общем каркасе `ecosystem/sites/_kit` со своими темами и рабочими браузерными функциями: images, convert, write, study, dev, seo, shop, post, video, plant, cad, bots, store; 8 направлений (60 страниц описаний услуг, бриф → Supabase); продукты studio, room, passport, visibility, grow. Всё `noindex`.
- P0 стабилизация (PR #13 влит; PR #20 ждёт согласия), PR-gate, мониторинг status.yml, index_status вместо LAUNCH.
- Автопостинг (autopost.yml и др.) — работал до блокировки Actions.

## Не сделано / долги (по паспорту v4)
1. Аудит паспорт ↔ код: таблица расхождений, честные статусы 26 сайтов / 107 инструментов / 60 услуг с доказательствами (TRACEABILITY.csv сейчас отстаёт от PROGRESS.md).
2. Проверка «уникальный дизайн, а не один `_kit` с перекраской» — скриншоты 1440/390/360, светлая/тёмная.
3. Навигация disserio.com: пункт «Все продукты» в верхнем меню, мобильное меню, футер.
4. Нейминг 26 продуктов (5–10 вариантов, RU/EN/KK, домены, знаки).
5. Платежи: PaymentProvider + ledger в sandbox; Kaspi Pay (QR/ссылка вручную vs «Платежи на Kaspi.kz»/API), MoR, крипто — только после страны юрлица/счёта и KYC. Реальных оплат нет.
6. PAYMENTS_MATRIX.md, ADS_MATRIX.md, монетизация по продуктам (цены — гипотезы, не публиковать).
7. Перевод 60 страниц услуг на EN/KK; DISSERIO ID (вход); автопубликация Studio по OAuth.

## Ждёт владельца (OWNER_ACTIONS, главное)
33 биллинг GitHub · 5/28 платёжный провайдер и KYC · 6/13 цены и оферта · 26/27 вход Google / email · 7 расписание и OAuth соцсетей · 20/32 доступ приложения Claude к репозиториям · 11 где домен soavtor.app · 29 «дальше» по эталону images.

## Правила экономии токенов
- Читать: этот файл, `NEXT_TASK.md`, верх `PROGRESS.md`. Остальное — по разделу через `rg`, не целиком.
- Не читать в начале сессии: `EXECUTION_BRIEF_v2.1.md` (669 строк), `MASTER_PLAN.md` (1034), PDF в `archive/`.
- Механика (подсчёты, CSV, ссылки, дубли) — скриптами. Один агент; субагенты только для независимых задач.
- В конце среза: обновить этот файл и `NEXT_TASK.md`, затем `/compact` или новая сессия.
