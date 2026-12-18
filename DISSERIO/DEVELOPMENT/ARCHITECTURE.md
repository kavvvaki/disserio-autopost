# ARCHITECTURE (текущее состояние)
- Сайт: Python-генератор `services-site/gen.py` → статические файлы → Cloudflare Workers (wrangler). IndexNow после деплоя.
- Автопост: Python-скрипты + GitHub Actions по расписанию → Telegram, Instagram, Facebook, Threads. ИИ-цепочка: Claude → Gemini → Grok → Groq → Mistral → OpenRouter → шаблон.
- Соавтор: Expo/React Native + Supabase (отдельный репозиторий soavtor).
- Целевая архитектура: Master TZ v4 §2 и §8. Не менять без аудита.

## Обход лимита 20 000 файлов (ветка claude/r2-offload)
Проблема: Workers assets принимают до 20 000 файлов, сайт занимает 17 584.
Решение: `split_site.py` выносит большие разделы (en, kk, goroda, raboty, vuzy, temy, baza-tem, predmety, kak-napisat, blog) в R2, `worker/index.js` отдаёт их из бакета `disserio-pages`, остальное из assets. После разделения в assets остаётся около 300 файлов. R2 лимита на число файлов не имеет; бесплатно 10 ГБ (сайт около 0,8 ГБ).
Проверено локально: страница из R2 отдаётся (200), адрес без слэша редиректится (301), отсутствующая страница даёт 404. В Cloudflare не развёрнуто. Запуск: workflow `deploy-site-r2` вручную, после создания бакета и секретов R2.
