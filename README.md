# Автопостинг Disserio в Telegram

Каждый день сам публикует (время Астаны):
- 10:07 — Telegram (RU), пост/карусель Instagram, пост Facebook
- 12:37 — сторис Instagram, пост Threads
- 15:07 — Reels Instagram, сторис
- 18:07 — Telegram (KZ), Threads
- 20:37 — сторис, Threads

У каждой соцсети свой текст. Фото — Pexels (секрет PEXELS_API_KEY), запасные — ИИ-картинки.
Расписание меняется в config.py (SLOTS) и .github/workflows/autopost.yml (cron).
Текст пишет ИИ. Если первый не ответил, включается следующий (Claude → Gemini → Grok → Groq → Mistral → OpenRouter).
Если не ответил ни один, публикуется готовый шаблон. Пост выходит в любом случае.

Ключи и токены **никому не отправляйте, в том числе в чат**: они вставляются только в GitHub → Secrets.


Ручной запуск: Actions → Run workflow → task (tg, ig_post, ig_reel, ig_story, fb, threads) или slot (s1…s5).
