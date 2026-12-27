# ARCHITECTURE (текущее состояние)
- Сайт: Python-генератор `services-site/gen.py` → статические файлы → Cloudflare Workers (wrangler). IndexNow после деплоя.
- Автопост: Python-скрипты + GitHub Actions по расписанию → Telegram, Instagram, Facebook, Threads. ИИ-цепочка: Claude → Gemini → Grok → Groq → Mistral → OpenRouter → шаблон.
- Соавтор: Expo/React Native + Supabase (отдельный репозиторий soavtor).
- Целевая архитектура: Master TZ v4 §2 и §8. Не менять без аудита.

## Обход лимита 20 000 файлов (ветка claude/r2-offload)
Проблема: Workers assets принимают до 20 000 файлов, сайт занимает 17 584.
Решение: `split_site.py` выносит большие разделы (en, kk, goroda, raboty, vuzy, temy, baza-tem, predmety, kak-napisat, blog) в R2, `worker/index.js` отдаёт их из бакета `disserio-pages`, остальное из assets. После разделения в assets остаётся около 300 файлов. R2 лимита на число файлов не имеет; бесплатно 10 ГБ (сайт около 0,8 ГБ).
Проверено локально: страница из R2 отдаётся (200), адрес без слэша редиректится (301), отсутствующая страница даёт 404. В Cloudflare не развёрнуто. Запуск: workflow `deploy-site-r2` вручную, после создания бакета и секретов R2.


> С 27.12.2026 R2 для disserio.com не используется: все страницы лежат в файлах Worker (см. DECISIONS.md). Ниже — история.

## Статус R2 (18.12.2026)
Включено и проверено на живом сайте: 17 287 страниц лежат в бакете R2 `disserio-pages`, в assets осталось 297 файлов. Worker `disserio` отдаёт разделы en, kk, goroda, raboty, vuzy, temy, baza-tem, predmety, kak-napisat, blog из R2. Основной деплой: `deploy-site-r2.yml`. Старый `deploy-site.yml` только вручную: он снял бы Worker и вернул лимит.

## После P0 (19.12.2026)
- Worker `disserio` запускается только на разделах R2 (`run_worker_first` — список из 20 маршрутов); остальная статика отдаётся напрямую, заголовки безопасности для неё — файл `site/_headers`.
- Worker `disserio-units` обслуживает 26 поддоменов по Host (run_worker_first: true). Камера/микрофон разрешены только room.
- Загрузка R2: манифест хешей + отчёт `_stale.json`; удаление только по `r2_retire.json`, в корзину `_trash/`.
