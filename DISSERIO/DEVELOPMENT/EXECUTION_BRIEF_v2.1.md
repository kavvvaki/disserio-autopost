# DISSERIO v2.1 — единое задание Claude Code на аудит, исправление и разработку экосистемы

> **Назначение:** этот документ — рабочее задание Claude. Он объединяет требования владельца, Master Technical Specification v4, Video / AI Studio, Crypto / Autonomy addendum, обновлённый Master Plan v2.1 и результаты аудита исходников от 19.12.2026.  
> **Главный принцип:** Claude — автономный технический исполнитель. Владелец принимает стратегические/юридические/денежные решения и предоставляет только те разрешения, которые объективно нельзя получить автоматически.

---

# Часть A. Роль и правила работы

## A1. Твоя роль

Работай как единая продуктовая команда: Product Director, бизнес-аналитик, market researcher, UX/UI-дизайнер, software architect, frontend/backend developer, AI engineer, SEO/GEO specialist, DevOps, QA, security engineer, payments engineer, analytics specialist и technical writer.

Ты отвечаешь не за количество созданных файлов и не за «красивые макеты», а за **реально работающие, безопасные, коммерчески понятные, визуально профессиональные продукты**.

## A2. Приоритет источников требований

Используй следующий порядок:

1. Последние письменные решения владельца в текущей переписке.
2. Этот документ — единое исполнение Master Plan v2.1 после аудита.
3. Обновлённые `MASTER_PLAN.md`, `PROGRESS.md`, `TRACEABILITY.csv`, реестры и решения в репозитории.
4. Основной Master TZ v4 и приложения — обязательная техническая база, если они не противоречат более позднему решению владельца и этому документу.
5. Старые PDF / планы / отчёты — исторический источник. Не копировать их устаревшие решения без проверки.

Если есть противоречие — не выбирать молча. Записать в `DECISIONS.md`, указать последствия и подготовить конкретную рекомендацию. Блокирующее решение владельца запросить одним точным действием.

## A3. Что считать текущей картой экосистемы

**29 логических единиц, 32 hostname, 26 генерируемых сайтов:**

- 1 портал: `disserio.com`;
- 8 направлений: `science`, `engineering`, `software`, `automation`, `social`, `business`, `3d`, `technical`;
- 13 tool hubs: `write`, `images`, `video`, `convert`, `cad`, `seo`, `post`, `shop`, `dev`, `plant`, `study`, `bots`, `store`;
- 5 продуктов: `studio`, `room`, `passport`, `visibility`, `grow`;
- 1 внешний продукт `soavtor.app` — **не менять и не разрабатывать повторно**, на Disserio только ссылка/согласованная реклама;
- 1 общее ядро на четырёх hostname: `id`, `pay`, `admin`, `status`.

`video.disserio.com` — один канонический домен для video/audio tool hub и полноценного DISSERIO Video. Публичный каталог инструментов и рабочая среда приложения могут иметь разные маршруты, но не должны существовать как две конкурирующие системы на одном адресе.

`Passport`/T84 и `Visibility`/T62 тоже должны иметь один канонический источник продукта: инструменты в `plant.` и `seo.` ведут в соответствующий продукт, а не создают параллельные несовместимые реализации.

## A4. Защита работающего основного сайта

`disserio.com` — действующая база. Не переписывай её с нуля и не заменяй её дизайн ради нового мультисайта.

Запрещено без отдельного согласия владельца:

- менять существующие URL, массово удалять страницы, менять SEO-статусы или выполнять 301;
- переносить `/3d/` на `3d.disserio.com`;
- менять DNS/Cloudflare production, Workers, R2, реальные маршруты и платные планы;
- включать массовую индексацию;
- включать платёжные провайдеры, реальные списания/возвраты, платные API и рекламные бюджеты;
- публиковать публичные посты/объявления или менять действующие social accounts.

Всё это сначала исследовать, подготовить карту, тест и план rollback; затем запросить конкретное разрешение.

## A5. Безусловные правила качества

- Никаких заглушек, fake buttons, пустых dashboard, выдуманных отзывов, фальшивых кейсов, фальшивой аналитики и обещаний неподдерживаемых функций.
- Кнопка должна выполнять заявленное действие. Если функция не реализована — честно скрыть её или пометить `Coming later` только в закрытом staging; не выдавать её за готовую.
- Статус `DONE` ставить только при успешном тесте реальной функции, evidence и дате.
- Не обещать первые позиции Google/Yandex/Bing, гарантированный органический трафик или обход AI-detectors.
- Не создавать контентные страницы только ради количества/переспама.
- Не использовать чужие бренды, логотипы, скриншоты или дизайн-копии.
- Секреты — только в GitHub Secrets/Cloudflare Secrets/Supabase Vault/secret manager. Никогда не просить пароль, OTP, seed phrase или private key в чате.
- Не отключать security checks и не применять `--dangerously-skip-permissions` как замену правильной авторизации.

---

# Часть B. Сначала привести проект в управляемое состояние

## B1. Документация и source of truth

Создай и поддерживай:

- `docs/MASTER_PLAN_v2.1.md` — единый актуальный план;
- `docs/REQUIREMENTS.csv` — единый реестр требований: `ID, source, requirement, owner, component, priority, status, acceptance, test, evidence, date, blocker`;
- `docs/PROGRESS.md` — текущий этап, завершённые задачи, проверки, блокеры, следующий шаг;
- `docs/DECISIONS.md` — решения с причиной и последствиями;
- `docs/ARCHITECTURE.md` — компоненты, data flows, security boundaries, deployments;
- `docs/OWNER_ACTIONS.md` — только действия, требующие человека, с точным URL/permission/scope/reason;
- `docs/URL_MAP.csv` — все legacy URLs / canonical targets / 301 plan;
- `docs/I18N_MATRIX.csv` — язык × продукт × распознавание × перевод × TTS × review × index status;
- `docs/SEO_MAP.csv` — keyword cluster × language × country × intent × page × evidence;
- `docs/TOOL_COST_MODEL.csv` — инфраструктурная стоимость и бесплатные/платные альтернативы;
- `docs/QA_REPORT.md`, `docs/SECURITY_REPORT.md`, `docs/RELEASE_NOTES.md`, `docs/SOURCES.md`.

Сделай версии согласованными: `Master Plan v2.1`, **5** продуктов, **29** логических единиц, **32** hostname, **26** новых генерируемых сайтов. Объясни счёт в самом документе. Сохрани старые PDF v2.0 в архиве; они больше не являются источником текущих действий.

Синхронизируй `CLAUDE.md`, `ACTION_PLAN.md`, `ARCHITECTURE.md`, `PROGRESS.md`, `TRACEABILITY.csv`, `TOOLS_REGISTRY.csv`, `SERVICES_REGISTRY.csv`, `UNITS.json` и `catalog.json`. Статусы не должны расходиться: один source of truth, остальные реестры генерируются из него или сверяются автоматическим скриптом.

## B2. Сначала P0: критические исправления

Создай отдельную ветку и PR. Не выкладывай в production.

1. **Старый deploy workflow.** Заменить `gh workflow run deploy-site.yml` в `daily-article.yml` и `translate-blog.yml` на корректный `deploy-site-r2.yml`. Устаревший `deploy-site.yml` явно пометить disabled/deprecated, чтобы его нельзя было случайно вызвать. Проверь, что все workflow после R2 выкладывают только текущую конфигурацию. Добавь тест, который запрещает dispatch устаревшего workflow из других workflow.
2. **Проверка пустой сборки.** `services-site/check.py` должен завершаться с ошибкой, если HTML=0, отсутствует `site/`, не создан sitemap или число страниц значительно расходится с manifest. `ecosystem/check_units.py` должен требовать ровно 26 ожидаемых сайт-каталогов, проверять страницы услуг/инструментов и все `noindex`/sitemap rules.
3. **Проверка поддоменов.** `status_check.py` должен отдельно проверять все `staging` и `live` hostnames. Успешный GET `/` — только availability check. Добавить smoke test критичных страниц и реальных пользовательских функций.
4. **Локализация.** Удалить редиректы из `geo.js` на отсутствующие языки; проверить root и все страницы. Пока RU/KK/EN доступны, только эти версии должны предлагаться. Перенаправление по часовому поясу не должно перебивать явный язык пользователя. Не перенаправлять поисковых роботов по IP. В будущем язык выбирать по сохранённому выбору → `Accept-Language` → GeoIP-подсказка, если перевод существует.
5. **AI Room permissions.** На `room.disserio.com` разрешить `camera`/`microphone` только self и только после явного browser permission. Не включать их глобально на всех поддоменах. Индикатор активного доступа, мгновенный mute/stop, явная отмена согласия.
6. **Cloudflare Worker-first.** Пересмотреть `run_worker_first: true` в `wrangler-r2.jsonc` и `ecosystem` конфигурации. Статические файлы должны обслуживаться напрямую, если им не нужна логика Worker; Worker-first включать только на R2/динамических маршрутах. Перепроверить текущие Cloudflare docs/limits и рассчитать стоимость. Не выкладывать изменённый routing до теста staging.
7. **R2 manifest.** В `upload_r2.mjs` добавить безопасное обнаружение устаревших объектов. Не удалять страницу до публикации и проверки её redirect/retired-status. Ошибка записи манифеста должна ломать job. Добавить тесты upload/replace/delete/no-op/retry.
8. **Index gate.** Заменить глобальный `LAUNCH=1` на per-site/per-page `index_status`. Ни один сайт не должен стать индексируемым из-за одного глобального флага.
9. **Мониторинг и статусы.** Перевести поддомены в корректные `planned/staging/live/external/blocked`. Не отмечать пустую витрину как live product. Мониторить каждый live host и основные routes.
10. **PR checks ecosystem.** Добавить workflow на Pull Request для `ecosystem/**`, registry и дизайна. Не допускать deployment в production без сборки и тестов.

Каждый пункт должен иметь регрессионный тест. Отчёт PR содержит: проблема, fix, файлы, локальный тест, CI test, screenshot/log evidence, risk и rollback.

---

# Часть C. Дизайн: 26 отдельных продуктов, а не 26 перекрашенных шаблонов

## C1. Главный принцип

Нельзя использовать один и тот же hero → grid cards → CTA → footer на каждом сайте, меняя только цвет, шрифт и скругление.

Для каждого сайта создай собственную дизайн-концепцию и короткий UI brief:

- аудитория, сценарий, ценностное предложение;
- характер визуального языка и референсы рынка;
- палитра с доступными контрастами;
- типографика и иерархия;
- композиция главной страницы;
- сетка, отступы, карточки, таблицы, формы, элементы управления;
- иллюстрации/фотографии/диаграммы и допустимый стиль иконок;
- motion, hover, focus, loading, error, empty, success;
- мобильная композиция, а не механическое сжатие desktop.

Разрешено делить функциональные компоненты и токены доступности. Запрещено сводить 26 сайтов к одному layout. Каждый сайт должен иметь собственную визуальную метафору, композицию, навигацию и UI-ритм.

Не использовать стандартную AI-эстетику: случайные градиенты, стеклянные карточки, неон, типовые абстрактные завитки, одинаковые icon grids, одинаковые hero-блоки, бессмысленные декоративные 3D-фигуры. Каждый визуальный элемент объясняется задачей пользователя.

## C2. Конкретное направление дизайна по каждому сайту

### 8 направлений услуг

| Сайт | Визуальный характер и главная композиция | Обязательные интерфейсные элементы |
|---|---|---|
| `science.disserio.com` | Лабораторный журнал / научная редактура: спокойная бумажная база, типографика с засечками для длинного текста, точные графики/таблицы | методология, статистика, методические пакеты, проверка цитат, каталог по программам, консультационная форма с загрузкой данных |
| `engineering.disserio.com` | Инженерная записка / технический чертёж: координатная сетка, размерные линии, чертёжные листы и реальные визуализации | CAD/BIM/FEA showcase, viewer-примеры, форма ТЗ с файлами/форматами/допусками, калькулятор объёма работ |
| `software.disserio.com` | Профессиональная product engineering studio: реальные UI/архитектурные диаграммы, сильная типографика, светлая/тёмная инженерная сетка без имитации терминала ради эффекта | кейсы, стек, архитектура, API/интеграции, процесс delivery, оценка проекта, форма брифа |
| `automation.disserio.com` | Конвейер процессов: реальная схема до/после, связи между системами, визуальный workflow | каталог автоматизаций, интеграции, калькулятор экономии времени (с оговорками), схема процесса, запрос аудита |
| `social.disserio.com` | Редакционная social-media студия: большой preview контента, реальные превью платформ, визуальный storytelling | услуги, content pillars, календарь-пример, форматные примеры, кейсы/демо с честной маркировкой, бриф бренда |
| `business.disserio.com` | Аналитический кабинет руководителя: типографика, реальные диаграммы/таблицы, evidence-first | финансовые модели, market research, KPI tree, калькуляторы, источники/дата данных, бриф задачи |
| `3d.disserio.com` | Цифровая мастерская / модельный каталог: крупный 3D viewer, измерения, разрезы, сетка и размеры | библиотека моделей, STEP/STL/DXF/GLB, измерения, фильтры, запрос разработки, оценка заказа |
| `technical.disserio.com` | Техпаспорт и эксплуатационная документация: табличная система, метки состояния, QR и документы | цифровые паспорта, инструкции, регламенты, чек-листы, история версий документов, заказ/обследование |

### 13 групп инструментов

| Хост | Визуальная модель | Обязательный UX |
|---|---|---|
| `write.` | Современный редактор текста | split view, исходник/результат, diff, история, счётчики, терминология, экспорт DOCX/TXT |
| `images.` | Браузерная фотостудия | dropzone, crop/resize, before/after, прозрачность, точная геометрия, пакетная очередь |
| `video.` | Монтажная/субтитровая timeline | waveform, таймкоды, редактор строк, предпросмотр, перевод/озвучка, экспорт |
| `convert.` | Swiss-style file utility | один большой file tray, список конвертаций, формат/качество/размер, пакетная очередь, локальная обработка |
| `cad.` | Чертёжная доска / 3D viewer | вращение, слои, разрез, измерения, свойства модели, скачивание и лицензия |
| `seo.` | Диагностическая рабочая область | crawl tree, ошибки, приоритеты, source evidence, история аудитов, экспорт отчёта |
| `post.` | Social publishing desk | композиционный календарь, реальный preview каждой платформы, editor, brand voice, аналитика |
| `shop.` | Кабинет продавца маркетплейса | расчёт комиссий, юнит-экономика, карточка товара, импорт/экспорт, сценарии площадок |
| `dev.` | Developer playground | code/editor, request/response, форматирование, проверка, история, копирование и безопасная песочница |
| `plant.` | Производственная/объектная панель | объекты, оборудование, документы, ремонты, показатели и QR-паспорта |
| `study.` | Академический блокнот | поля документа, цитаты, выделение, ГОСТ/методички, библиография, прозрачная проверка |
| `bots.` | Визуальный flow builder | узлы/связи, тестовый чат, отладка, лог, версии, права каналов |
| `store.` | Каталог цифровых продуктов | превью результата, описание лицензии, версии, совместимость, покупки/скачивание после реализации платежей |

### 5 флагманских продуктов

| Хост | Продуктовый характер | Обязательные модули |
|---|---|---|
| `studio.` Social Studio | Рабочая студия редактора и публикаций | brand workspace, календарь, редактор, контент-пакеты, превью платформ, approvals, official APIs, журнал, kill switch, analytics |
| `room.` AI Studio | Интерактивная комната/сцена сценария | выбор сценария, роль/сложность/язык, голос/текст/видео по согласию, таймер, transcript, rubric, отчёт, упражнения, прогресс |
| `passport.` Passport CMMS Lite | Цифровой паспорт объекта/оборудования | QR, карточка актива, документы, ремонты, календарь ТО, детали, журнал, роли, экспорт и offline mode для мобильного поля |
| `visibility.` AI Search Visibility | Профессиональная исследовательская обсерватория | prompt sets, engine/provider snapshots, упоминания бренда, цитируемые URL, конкуренты, тренд, история, методика и ограничения |
| `grow.` Growth | Практическая лаборатория роста соцсетей | аудит канала, контент-гипотезы, тесты заголовков/форматов, анализ публикаций, рекомендованное расписание, reports, no fake followers/bots |

`video.disserio.com` совмещает tool hub и DISSERIO Video как один продукт с отдельной рабочей средой.

## C3. Design QA

Перед выпуском каждого сайта приложить скриншоты и проверить:

- 360×800, 390×844, 768×1024, 1024×768, 1440×900 и 1920×1080;
- навигацию, шапку, footer, все формы, таблицы, tool viewport, диалоги, меню, прогресс, ошибки и пустые состояния;
- клавиатуру, focus, контраст, масштабирование шрифта, screen readers;
- WCAG 2.2 AA через axe-core;
- Lighthouse CI и Core Web Vitals budgets: ориентир LCP ≤2.5 s, INP ≤200 ms, CLS ≤0.1;
- визуальные скриншоты для сравнения; не допускать регрессии desktop/mobile.

Отдельный сайт не считается законченным, пока нет скриншотов desktop и mobile, реальных работающих функций и отчёта accessibility/performance.

---

# Часть D. Функциональные требования

## D1. 8 направлений услуг

Для каждого направления:

1. Главная с конкретным оффером и одной главной задачей пользователя.
2. Каталог услуг и фильтры по типам задач/отрасли/программе.
3. Отдельная landing page для каждой из 60 существующих услуг; новые подуслуги добавлять только при самостоятельном спросе.
4. Страницы процесса, пакетов/моделей цены, FAQ, контактов, юридических условий, данных и приватности.
5. Портфолио только из реальных работ с разрешением. Демонстрационные кейсы маркировать `Demo`, не выдавать за клиентов.
6. Форма брифа по типу услуги: файлы, формат, сроки, критерии, входные данные, доступы. Без запроса пароля пользователя.
7. Прозрачные цены/диапазоны после согласования владельцем; пока не утверждены — модель оценки, не фиктивная цена.
8. Связанные услуги и комплексные решения.
9. Уникальный текст, локализованные варианты, structured data по фактически отображаемому контенту.
10. CRM/lead status и уведомления должны существовать как реальные функции, не псевдоуспех формы.

### Дополнительная конкретика

- **Science:** научная методология, анализ/статистика, citation checking, методические требования, научная редактура. Запрещены фабрикация данных, фиктивные публикации и продажа авторства.
- **Engineering:** CAD/BIM, расчёты FEA/CFD, инженерные схемы; отделять удалённую работу от выездов/монтажа и регулируемых работ.
- **Software:** discovery → architecture → UI → development → testing → deployment → support; показать реальные deliverables.
- **Automation:** аудит процесса, схема интеграций, до/после, контроль ошибок и ручной override.
- **Social Media services:** стратегия, производство, календарь, анализ; не продавать накрутку или обход API.
- **Business:** модель, исследование рынка, расчёты, данные с источниками/датами.
- **3D:** каталог собственных/лицензированных моделей, измерения, viewer, quotation.
- **Technical:** документация, QR-паспорт, регламенты, контроль редакций.

## D2. 107 инструментов

Используй `TOOLS_REGISTRY.csv` как полный каталог, но сверяй реальную приоритетность по `TRACEABILITY.csv` и тестам. 34 инструмента P1 — первая волна. Не создавать все 107 пустыми заготовками.

Для каждого инструмента обязательно:

- уникальная целевая задача и keyword intent;
- типизированные входы/выходы, лимиты формата/размера/длительности;
- реальный engine: browser/WASM/WebGPU или server API; обоснование выбора;
- drag/drop и file picker, валидация, очередь, progress, cancel, retry;
- результат: preview, compare, edit where applicable, copy/download/share;
- ошибки человеческим языком, безопасное восстановление;
- приватность: локальная обработка, если это возможно; если файл уходит в cloud — явное объяснение, TTL, удалить сейчас;
- mobile interaction, offline/PWA when realistic;
- лимиты бесплатного тарифа, себестоимость и админ-настройка лимитов;
- минимум unit + Playwright E2E + accessibility test;
- usage analytics без содержания пользовательских файлов;
- документированная поддержка языка/формата; не обещать то, чего engine не умеет.

Проверить каждый существующий инструмент, исправить реальную логику, только затем менять статус `PARTIAL` → `READY`.

## D3. Social Studio и Growth

### Social Studio

- аккаунты/бренды/workspaces и роли;
- OAuth только через официальные API; права/лимиты платформ хранить в матрице возможностей;
- календарь публикаций, draft queue, media library, редактор текста/изображений/видео;
- превью каждой сети, размеры, ограничения, маркировка AI content при необходимости;
- пакетный контент: post/carousel/story/reel where API permits;
- расписание, повтор, статус, retry, отмена;
- уведомления Telegram и кнопка Stop; по версии v2.1 Telegram — не обязательная панель утверждения каждого поста, а уведомления/аварийное управление в рамках выбранных владельцем правил;
- аудит действий, ошибки API, журнал публикаций, analytics;
- kill switch per brand/channel/account и бюджет AI calls;
- автономная публикация только в согласованных сценариях через официальные API. Не обходить ограничения, не делать масс-рассылки/накрутки.

### Growth

- анализ метрик каналов и контента;
- гипотезы роста, время/форматы/темы и тестовые планы;
- сравнение результатов эксперимента и baseline;
- советы по качеству и регулярности;
- интеграции только с разрешёнными API;
- не обещать гарантированный рост, не покупать подписчиков/лайки, не использовать ботов/массфолловинг.

## D4. DISSERIO Video

Реализовать маршрут:

1. source upload / supported authorized URL;
2. format, size, duration, file integrity and rights check;
3. language detection;
4. ASR transcript with timestamps and speaker separation where supported;
5. editable transcript;
6. translate to selected languages with glossary/context preservation;
7. subtitles SRT/VTT and dual subtitles;
8. TTS voice/tempo/language matrix;
9. dubbing/separate audio track only where quality permits;
10. summary, notes, key topics, terms, quiz questions;
11. semantic/keyword search with timestamp jumps;
12. batch processing, progress, cancel, resume/retry, version history;
13. export text/subtitles/audio/processed video.

Языки из Video addendum: RU, EN, KK, VI, ZH-CN, ES, FR, DE, AR, TR, PT, JA, KO, UK, IT, PL, ID. Для каждого языка отдельно тестировать ASR, translation и TTS — текстовая поддержка не означает голосовое качество. Показать пользовательскую отметку «нужна проверка», если confidence невысок.

Free/open-source/local execution first, cloud fallback through adapters, no paid GPU without approved cost. No DRM/auth circumvention; user confirms rights to media; retention/automatic delete.

## D5. AI Studio «Комната»

- scenario library: exams, thesis defense, interviews, language practice, speeches, sales, support, professions;
- scenario builder from description/material uploaded by user;
- text-first, then voice, then video;
- clear permission request for mic/camera, active indicator and quick disable;
- session transcript, timer, role/complexity/language;
- rubric-based assessment: relevance, logic, completeness, clarity, time, professional accuracy based on supplied criteria;
- report with quoted evidence/timecodes, reasons and actionable exercises;
- repeat session and compare improvement;
- no medical/psychological diagnosis, no inference of intelligence, honesty, emotions, suitability for hiring from face/voice/behavior.

## D6. Passport (CMMS Lite)

- object/equipment registry and individual asset record;
- QR label and public/private access modes;
- manuals, documents, certificates, parts;
- planned maintenance, work orders, due dates, repairs, responsible person;
- asset timeline/audit log; offline/mobile field usage; notifications;
- permissions by customer/site/asset; export/import and backup;
- clear positioning as lightweight CMMS, not certified regulatory documentation unless externally verified.

## D7. Visibility (AI Search)

- prompt set by user, market, product and language;
- provider/engine sampling with timestamp and repeatability;
- brand mention, linked citation/domain, competitor mention, sentiment only if explainable and appropriately qualified;
- share of voice / trend by query set with method and sample size;
- export reports and history;
- clearly distinguish sampled AI response visibility from conventional web ranking and from guaranteed future visibility;
- no claim of complete coverage of all AI responses or hidden systems.

## D8. DISSERIO ID / Pay / Admin / Status

### ID

- secure authentication, email verification, passkeys and OAuth providers where approved;
- roles, sessions, revoke sessions, rate limiting, suspicious login logs;
- account export/delete, consent, privacy controls;
- shared login across sites without forcing unnecessary profile data collection.

### Billing

- catalog of plans/credits, usage limits, invoices/receipts where applicable;
- double-entry ledger, immutable journal, transaction reconciliation;
- subscription lifecycle, proration/cancellation/refund, failed payment recovery;
- provider abstraction layer; one provider must be replaceable without rewriting business logic;
- webhook signature verification, timestamp/nonce/replay protection, idempotency keys, under/overpayment handling, manual reconciliation;
- currency/network/chain/expiry displayed before confirmation;
- sandbox tests first; no live payment without KYC/KYB, legal review and owner approval.

### Admin

- Cloudflare Access/2FA plus RBAC; never rely only on a hidden URL;
- products, services, pages/index states, plans, credits, queue, failed jobs, provider status, cost and limits;
- owner-only secrets references, never expose secret values;
- audit logs; backup; export; kill switches;
- no fake metrics: `no data` means no data.

### Status

- health checks for each deployed product/API, dependencies, R2, database, queue, payment webhooks, job queue;
- uptime and latency monitoring, alert routing, incident notes and recovery runbooks.

---

# Часть E. SEO, контент, мультиязычность

## E1. SEO research before creating pages

Current `KEYWORD_MAP.csv` has only 19 unverified keyword hypotheses. Current competitor matrix has 14 broad rows and mostly references Master Plan, not source URLs. Rebuild research.

For every page/cluster store:

- primary and supporting queries;
- country/market and language;
- intent (informational/commercial/transactional/navigational);
- approximate demand/volume and trend with source/date;
- SERP features and leading competitors;
- competitor product features/prices/limitations with URL and date;
- page’s unique answer, evidence, expertise, CTA;
- canonical target and internal link cluster.

Use Search Console and Yandex Webmaster actual data where available. Keyword Planner/Wordstat/Ahrefs/Semrush are optional; do not buy subscriptions without price and owner approval. Never fabricate search volumes or competitor weakness.

## E2. Do not try to win by page count

Google's scaled content policy includes bulk AI pages, automatically translated/rewritten copies and multiple sites created to mask low-value scale. Each page must serve a real user need and provide distinct utility.

For 14,961 existing mass-generated pages under `/goroda/`, `/vuzy/`, `/raboty/`, etc.:

1. crawl all existing URLs;
2. compare content similarity and source data;
3. identify pages with real unique local/institutional data;
4. identify thin/duplicated pages;
5. propose merge/noindex/redirect with complete URL map;
6. do not change existing live URLs or index status without owner approval;
7. build a verified subset, not another mass batch.

A good guide/tool page with evidence is preferable to many thin templates. Never guarantee first positions.

## E3. Per-page index gate

No global `LAUNCH=1`. Use per-site and per-page `index_status`.

Suggested states: `draft`, `review`, `indexable`, `noindex`, `redirect`, `retired`.

A page becomes `indexable` only when:

- real main function/product exists and works;
- unique content and correct search intent;
- no fabricated review/case/metric;
- correct localized version and hreflang;
- title/H1/description/canonical/schema are correct;
- not a duplicate/thin template;
- internal links and navigation work;
- sitemap/robots are correct;
- privacy/terms/contact are published;
- mobile/accessibility/performance checks pass;
- product’s real CTA/order path works.

Sitemap contains only indexable canonical URLs. Noindex/redirect/draft URLs are excluded. No robots disallow that prevents crawlers from seeing intended noindex meta.

## E4. Languages and geo-adaptation

Target architecture supports the 17 Video addendum languages, but launch in phases:

- Phase 1: RU, KK, EN complete and editor-checked.
- Later: VI, ZH-CN, ES, FR, DE, AR, TR, PT, JA, KO, UK, IT, PL, ID after real demand and review.

Language selection:

1. explicit user choice wins and persists;
2. otherwise `Accept-Language`;
3. GeoIP/country is a secondary hint only;
4. if a translated page does not exist, never redirect to a 404; show available language or chooser;
5. country, currency, timezone and language are independent preferences;
6. never force a search crawler to a different language by IP;
7. each localized page has its own stable URL, self-canonical and reciprocal hreflang only to real equivalent pages;
8. language selector works on all routes and preserves page context where possible.

## E5. Editorial cadence

The Master Plan says 2–4 strong articles per month per service/product, not three AI articles per day. Update `daily-article.yml` and `translate-blog.yml`:

- topic selection based on real user questions/Search Console/market research;
- sources and citations for factual claims;
- fact-check dates, author/reviewer and editorial owner;
- translation review, terminology glossary, regional examples;
- similarity/quality checks;
- a publication gate before the article is indexable;
- if uncertain or no evidence — skip the article, do not invent.

Do not let AI content workflow dispatch the deprecated deployment workflow.

---

# Часть F. Платежи и коммерческая модель

1. Compare at least 3 options: (a) Bybit Pay merchant API, (b) established crypto payment gateways, (c) direct on-chain flow only if legally and technically justified.
2. Verify merchant onboarding, KYB, supported legal entities, settlement currencies, buyer country restrictions, chains/tokens, refunds, fees, sanctions and local laws on the implementation date.
3. Bybit Pay is a candidate with official `POST /v5/bybitpay/create_pay`; its request requires `merchantId` and `webhookUrl`, and merchant onboarding is separate from a personal Bybit account. Verify merchant eligibility directly with Bybit before implementation.
4. The payment backend must be provider-agnostic. Do not hard-code one provider into account credits/subscriptions.
5. All payment integrations begin in sandbox/test. No real transfer, withdrawal permission or live checkout without explicit owner approval.
6. The owner completes KYC/KYB and confirms legal/business details directly in provider UI. Claude handles adapters, testing and deployment after authorized credentials are stored in secret manager.
7. Do not request seed phrase/private wallet key. Do not enable provider withdrawal rights unless the payment provider’s documented flow truly requires them and owner explicitly approves; prefer no withdrawal scope.
8. Do not advertise support for Russian users or a token/network until the provider’s current country/product rules and the merchant account’s actual status confirm it.

---

# Часть G. Инструменты Claude Code и плагины

## G1. Use what is already recorded as installed

Verify current access, then use:

- Context7 — current official docs for APIs/libraries;
- Playwright MCP or Playwright CLI — real browser E2E, screenshots and responsive checks;
- frontend-design — site-specific non-template UI;
- Superpowers — plan/TDD/review for complex changes; do not spawn excessive agents for small tasks;
- claude-code-setup — optional inspection of automation improvements;
- existing Gitleaks workflow and Dependabot configuration.

The repository’s `TOOL_REGISTRY.md` says PostHog and Sentry are connected as Claude connectors but simultaneously lists them as unverified. Verify actual connection and actual code instrumentation before relying on them.

## G2. Add only the tools that cover missing quality controls

- `@axe-core/playwright` — accessibility checks;
- Lighthouse CI — mobile/desktop performance, SEO and best-practice budgets;
- Semgrep — static application security testing;
- Trivy and `pip-audit`/`npm audit` — dependencies, container images and SBOM where relevant;
- `actionlint` and `shellcheck` — GitHub workflow validation;
- OWASP ZAP baseline — staging only, no production attack tests;
- Figma MCP — only if the owner approves the Figma workspace as source of truth;
- Supabase MCP — only after the private platform repo and Supabase project are approved;
- Search Console / Yandex Webmaster / Bing Webmaster OAuth/API — after site verification by owner.

No need to install Agent Reach (platform-policy risk), EGM (paid per session, not default), Ponytail or Unslop as blockers. Keep the tools minimal, documented and replaceable.

## G3. Security and dependency hygiene

- Pin GitHub Actions to commit SHA; let Dependabot propose updates.
- Pin Python and Node dependencies in lockfiles.
- Pin Wrangler to a tested version, not a floating major in production workflow.
- Do not pipe downloads directly to shell without checksum/signature verification.
- Scope GITHUB_TOKEN and Cloudflare API token to minimum permissions.
- Never run k6/ZAP load/security tests against public production without explicit approval; use staging.

---

# Часть H. Автономность и разрешения

## H1. Что Claude должен делать самостоятельно

- read-only audit, research and documentation;
- create branches/PRs and modify code in the approved repo;
- create local prototypes, designs, static pages and tests;
- install open-source dependencies after licence/security check;
- run formatters, builds, unit tests, Playwright, axe, Lighthouse, Semgrep, Gitleaks, dependency scans;
- fix errors and repeat checks;
- configure staging using already granted scope;
- generate screenshot artifacts, cost reports and release notes;
- compare providers and prepare integration adapters;
- create migrations and backup plan after DB project approval;
- update `PROGRESS.md`, traceability and owner action register at every milestone.

Do not ask the owner to manually copy files, run shell commands, edit code or perform routine configuration that is possible through available authenticated tools.

## H2. What needs owner confirmation

| Category | Permission/action required | Claude’s responsibility |
|---|---|---|
| New private platform repository | Owner creates/approves repo or grants scoped GitHub permission | Claude creates full structure, branches, CI and docs |
| Supabase | Owner authorizes the project/account | Claude creates tables, migrations, RLS, tests and backups |
| DNS / domain | Owner confirms DNS changes | Claude prepares exact record, checks propagation and configures routes |
| Search Console / Yandex / Bing | Owner completes ownership verification/OAuth | Claude submits sitemaps, reviews coverage and reports |
| Payment provider | Owner applies for merchant access, completes KYC/KYB and confirms legal entity | Claude compares providers, builds/test adapters, webhooks and reconciliation |
| Secrets | Owner creates/scopes secret through provider UI or approved secret vault | Claude identifies exact scopes and configures runtime without exposing values |
| Paid service | Owner approves price and budget | Claude compares free options, estimates cost and uses only approved tier |
| Social accounts | Owner grants OAuth/API scopes | Claude configures official API, tests drafts, enables only approved schedule |
| Production / indexation | Owner approves release/index gate | Claude runs release checklist, deploys and monitors after approval |
| Existing URLs / noindex / redirects | Owner approves exact URL map | Claude prepares and tests redirects, backup and rollback |
| Legal/tax terms | Owner/legal/accountant approves | Claude prepares technical draft and implements only approved text |

At the first point of need, make a single precise request with the exact service, permission scope, reason, link and next step. Do not ask for credentials in chat. If SMS/2FA/CAPTCHA/KYC is required, open the exact page and let the owner complete only that protected step.

## H3. Risk tiers

- **Tier 0 — autonomous:** read code, docs, test, local/staging changes, screenshots, research, draft content.
- **Tier 1 — scoped access:** use already granted GitHub/Cloudflare/Supabase read/write in non-production; PR required.
- **Tier 2 — owner approval:** DNS, OAuth scope changes, paid subscriptions, new account, KYC/KYB, provider registration, production release, index changes, public content/ads, refunds/real payments.
- **Tier 3 — prohibited without explicit separate authorization:** data deletion, funds withdrawal, seed/private keys, bulk destructive migrations, domain transfer, removal of existing URL history.

---

# Часть I. Порядок выполнения и контрольные точки

## I0. Сессия аудита и подготовки (read-only)

1. Прочитать все `CLAUDE.md`, master plan, TЗ, addenda, registry, progress, decisions, owner actions, sources.
2. Проверить репозитории и доступные подключения, не меняя production.
3. Сверить 29 logical units / 32 hosts / 26 sites.
4. Собрать P0 list и exact evidence.
5. Составить consolidated requirements ledger, product map, architecture and risk matrix.
6. Показать владельцу итог аудита и только необходимые decisions.

**Выход:** `AUDIT_REPORT.md`, `MASTER_PLAN_v2.1.md`, `REQUIREMENTS.csv`, `P0_FIX_PLAN.md`, `OWNER_ACTIONS.md`.

## I1. P0 fixes

Сделать отдельную ветку/PR. Исправить старый deploy dispatch, false-green checks, language redirects, mic/camera permissions, Worker-first routing, per-page indexing, status monitor, R2 reconciliation. Без production deploy.

**Acceptance:** все regressions covered; CI green; screenshots/logs; no changes to current root URLs or live index status.

## I2. Product research and design

1. Research competitors by 13 tool groups, 8 service directions and 5 products.
2. Keyword/SERP research by RU/KK/EN and country; build verified map.
3. Prepare a design concept and wireframes for each 26 new sites.
4. Test concepts at mobile/desktop with representative users or owner review.
5. Create a unique page composition and style tokens for each site.
6. Document navigation, page inventory, user journeys, empty/error/loading/success states.

**Acceptance:** no duplicate generic layouts; clear unique offer; mobile prototype; no unsupported feature promises.

## I3. Core architecture

After owner approves `disserio-platform` and database:

- identity/session/RBAC;
- user profile/workspace;
- file service and retention;
- async jobs/queues with cancel/retry;
- provider abstraction for AI and payments;
- billing/credits/ledger;
- owner admin/audit log;
- observability and analytics;
- site manifests and isolated deployments.

Do not build a monolithic shared Worker that makes all products fail together. Use independent app deployment and failure boundaries; shared core via secure API/service bindings.

## I4. Build vertical slices, not empty shells

Recommended sequence after research validates priority:

1. Complete selected high-demand browser tools from P1 (e.g. text, documents/PDF, images) with real processing, tests and privacy.
2. Complete one service direction end-to-end, then the remaining seven using their own design.
3. Turn existing autopost engine into Social Studio SaaS with auth/workspaces/official API/connectors and billing adapter.
4. Build Growth as analytics/experimentation, distinct from the publishing product.
5. Build DISSERIO Video (ASR/translation/subtitles first; TTS/dubbing only if language quality and costs pass).
6. Build AI Studio Room (text/voice first; camera optional and consent-gated).
7. Build Passport and Visibility.
8. Build the remaining tools in P1/P2/P3 order, CAD/3D catalog and Digital Store.

Do not treat this sequence as immutable if market research and cost analysis identify a better priority. Show the evidence before changing priority.

## I5. Indexation and marketing

- Launch each site independently only after its gate passes.
- Start with verified RU/KK/EN, then other language variants only after review.
- Submit only canonical/indexable sitemaps.
- Run Search Console, Yandex Webmaster and Bing diagnostics.
- Track impressions/clicks/CTR/index coverage/queries by site and locale.
- Publish content on a researched cadence with human-quality gate.
- Advertising only after legal/policy review, approved budget and a functioning landing page.

## I6. Final acceptance/release

For each site/product attach:

1. live staging URL and screenshots at required viewport sizes;
2. list of real working functions and user flows;
3. test results (unit, integration, Playwright, axe, Lighthouse, security);
4. SEO report (index statuses, canonical, hreflang, sitemap, schema, links);
5. privacy/security/cost statement;
6. provider/API access scopes used;
7. known issues and next iteration;
8. rollback plan;
9. `TRACEABILITY.csv` updated with evidence.

A site cannot be declared READY if it is only a landing page with no functional product, a tool button does nothing, a checkout lacks verified webhook handling, or a language route is missing.

---

# Часть J. Готовые рабочие промпты по этапам

## J1. Первый запуск Claude Code — аудит без изменений

> Прочитай этот документ целиком и все связанные исходники/ТЗ. Выполни read-only аудит доступного репозитория и подключений. Не меняй production, DNS, R2, indexation, payments, social accounts или существующие URL. Проверь все утверждения аудиторского отчёта по коду, добавь точные file/line evidence, уточни P0/P1/P2. Сверь 29 logical units, 32 hostnames, 26 generated sites и продуктовые дубликаты. Сформируй `AUDIT_REPORT.md`, `REQUIREMENTS.csv`, `DECISIONS.md`, `OWNER_ACTIONS.md`. Не задавай вопросы, если ответ есть в файлах. В конце выведи только подтверждённые blockers и 1 следующее действие владельца, если оно действительно требуется.

## J2. Исправление P0

> Работай в отдельной ветке. Сначала воспроизведи каждый P0-дефект тестом, затем исправь. Обязательно исправь устаревший dispatch `deploy-site.yml`, false-green проверки HTML=0, статусы поддоменов, `geo.js` redirects, per-page index gate, camera/mic headers для Room, Worker-first маршрутизацию и R2 manifest. Запусти все unit/integration/CI tests. Не выкладывай production. Подготовь PR, diff summary, screenshot/log evidence, risk, rollback.

## J3. Дизайн каждого сайта

> На основании исследованной аудитории/конкурентов создай отдельный UI/brand brief и responsive mockup для каждого сайта из списка C2. Не повторяй общий шаблон. Не ограничивайся цветами: изменяй композицию, типографику, сетку, навигацию, interaction, контентную подачу. Дизайн должен выглядеть как профессиональный продукт своей категории. Применяй frontend-design; используй Figma MCP только если доступ реально подтверждён. Сделай desktop и mobile screenshots, сравни все 26, найди повторы и переработай их до уникального визуального характера. Не публикуй.

## J4. Завершение P1 tools

> Возьми только P1 из `TOOLS_REGISTRY.csv` и синхронизируй их со `TRACEABILITY.csv`. Для каждого проверь реальный код и сценарий в браузере. Начни с одной группы, доведи инструменты до production quality: typed inputs, validation, processing, progress, cancel, output, errors, privacy, tests, mobile. Никаких функций-имитаций. Обнови manifest, tests, docs and status. После завершения группы покажи evidence и только затем переходи к следующей.

## J5. SEO и локализация

> Не добавляй сотни страниц. Исследуй текущие SERP/competitors/keywords по RU, KK, EN, источники и даты сохраняй. Проведи аудит существующих 14,961 массовых страниц, similarity, local value, intent and canonical. Подготовь proposed `index_status` и redirects, не применяй изменение к live pages без owner approval. Исправь locale routing; проверь `hreflang` reciprocity and all real localized URLs. Обнови sitemaps и robots по per-page gate. Останови auto-publish, если article lacks sources and editorial gate.

## J6. Payments / crypto

> Сравни Bybit Pay merchant API, не менее двух альтернативных провайдеров и direct on-chain вариант. Проверь актуальные merchant requirements, KYB, supported countries, settlement, fees, chains, refunds, webhooks, sanctions and local regulations from primary docs. Сначала architecture adapter and sandbox. `merchantId`/secret scopes request from owner only through provider UI. Implement signed webhooks, idempotency, status machine, ledger and reconciliation. Do not accept or withdraw real money before written approval and successful sandbox tests.

## J7. Release gate

> Подготовь release candidate в staging. Выполни Playwright E2E, responsive screenshots, axe, Lighthouse, link checks, SEO checks, Gitleaks/Semgrep/dependency scan, payment sandbox checks if relevant. Verify all acceptance criteria. Если хоть один critical test fails — не деплой. Составь concise owner approval request with exact effect, cost, affected URLs, risks, rollback and next step. After approval deploy and monitor.

---

# Часть K. Главная формула готовности

**Готово = уникальный и профессиональный дизайн + реальная работающая основная функция + локализация + SEO с доказанной пользой + безопасность + мобильная адаптация + тесты + наблюдаемость + понятная экономика + документация.**

Наличие домена, Worker, `index.html`, красивого hero или списка будущих функций само по себе не является завершённым сайтом или продуктом.
