# Ecosystem Master Plan v2 — выжимка (читать вместо 4 270 строк исходника)

Источник: `DCCPO_Ecosystem_Master_Plan_v2.docx` (20.12.2026). **«DCCPO» в документе = disserio.com** (ошибка названия). Полный текст — по разделу через `rg` в копии исходника, не целиком.

## Суть
Портфель 30–40 самостоятельных веб-продуктов на одном домене (разделы/поддомены disserio.com), общее ядро, разные бренды и дизайн. Запуск последовательный, с контролем экономики. Масштаб до 100 и 1 000 — только по правилу §16.3.

## 40 проектов (§3)
Природа: 01 Animal Atlas, 02 Pet Passport, 03 Plant Atlas, 04 Garden Planner, 05 Bird Atlas, 06 Aquarium Atlas, 07 Ocean Atlas, 08 Fungi Atlas.
Еда: 09 Recipe Lab, 10 Ingredient Atlas, 11 Baking Lab, 12 Coffee Lab, 13 Food Pairing Lab.
Личное/стиль: 14 Astro World, 15 Name Atlas, 16 Relationship Lab, 17 Conversation & Date Lab, 18 Style Lab, 19 Color Lab.
Дом/транспорт: 20 Home Planner, 21 Renovation Calculator, 22 Interior Visualizer, 23 Auto Atlas, 24 Moto Atlas, 25 Cycling Lab.
Мир/образование: 26 World Explorer, 27 Holiday Atlas, 28 World Facts, 29 Language Lab, 30 Science Lab, 31 Space Atlas, 32 Maker Atlas.
Навыки/досуг: 33 How-to/FixLab, 34 Pet Training Lab, 35 Family Activity Lab, 36 Movement Atlas, 37 Gift Finder, 38 Event Planner, 39 History Atlas, 40 Architecture Atlas.

## Порядок (§4.1, §15.2)
1 Home Planner → 2 Animal Atlas → 3 Name Atlas (или Astro World) → 4 Plant Atlas → 5 Recipe Lab. До разработки — market validation 1 и 2.
Этап 0 (Core): репо+шаблон, site.config + Brand Kit/токены, CMS+Media Library, локализация и URL, SEO (sitemap, canonical, hreflang, robots, schema), единая почтовая форма, аналитика по project_id, pipeline изображений, CI/CD, staging, бэкапы, мониторинг. Gate 0: выпуск/обновление/откат безопасны.

## Стек (§6.1, §22)
SSR/SSG (Next.js или аналог), TypeScript-монорепо, PostgreSQL, R2, очередь (managed/BullMQ), Postgres FTS → Meilisearch/Typesense, Cloudflare CDN/WAF, GA4+Search Console, своя мультипроектная админка. Без микросервисов и Kubernetes на старте.
Текущая реальность репо: Python-генераторы + Cloudflare Workers/R2 + Supabase (бриф). Переход на другой стек — только решением владельца.

## Движки
Growth Engine (§7, §24), Visual Engine (§8, §25.3–25.4: свои/лицензируемые источники → AI с правами), Text Engine с Quality Gate (§24.3), Brand Engine (дизайн не повторяется, §25.1), 30–50 языков постепенно (§9), Media Studio: один общий аккаунт + несколько профильных, не 40 (§11), email-поддержка и админка (§12), монетизация: AdSense и выше, affiliate, лиды, премиум, B2B/API (§13), право/приватность (§14).

## Плагины и инструменты (§21, §28)
Старт: Frontend Design, Superpowers, Context7, Playwright; Design — для бренд-систем. Условно: Figma, Canva, Cloudflare, Vercel, Supabase, Exa, Code Review. Не ставить «на всякий случай»; Supabase и отдельный Postgres не держать одновременно без причины. Регистр: `docs/PLUGIN_REGISTER.md`.
Медиа: ffmpeg, yt-dlp, whisper.cpp, Remotion/HyperFrames — по задаче.

## Правила Claude (§20)
Короткий CLAUDE.md, документы состояния (SESSION_BRIEF/NEXT_TASK), skills по требованию, механика скриптами, целевые сессии, `/usage`. Без согласия владельца: платные тарифы, деплой в production, DNS, рассылки, публикации.

## KPI и 90 дней (§17, §18)
Дни 1–15 валидация; 16–30 минимальное ядро; 31–60 первый продукт; 61–90 запуск и решение о второй волне. Бюджетные лимиты и реестр рисков — §17.2–17.3.
