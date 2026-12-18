# ARCHITECTURE (текущее состояние)
- Сайт: Python-генератор `services-site/gen.py` → статические файлы → Cloudflare Workers (wrangler). IndexNow после деплоя.
- Автопост: Python-скрипты + GitHub Actions по расписанию → Telegram, Instagram, Facebook, Threads. ИИ-цепочка: Claude → Gemini → Grok → Groq → Mistral → OpenRouter → шаблон.
- Соавтор: Expo/React Native + Supabase (отдельный репозиторий soavtor).
- Целевая архитектура: Master TZ v4 §2 и §8. Не менять без аудита.
