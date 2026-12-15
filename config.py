"""Настройки бренда. Меняйте здесь контакты, если они изменятся."""
BRAND = "Disserio"
SITE = "https://disserio.com"
WHATSAPP = "77766202909"          # номер без +
TELEGRAM = "soavtorpro"           # личный Telegram для заказов (без @)
SOAVTOR = "https://soavtor.org"

# Цвета как на сайте
NAVY = (10, 26, 47)
NAVY2 = (15, 47, 67)
TEAL = (22, 103, 92)
ORANGE = (255, 138, 31)
WHITE = (255, 255, 255)
SOFT = (200, 214, 222)

# Расписание: какой язык в какой запуск (UTC-час запуска → язык).
# 05 UTC = 10:00 Астана, 13 UTC = 18:00 Астана
LANG_BY_HOUR = {5: "ru", 13: "kk"}

# Порядок ИИ. Каждый пропускается, если для него не задан ключ.
# Можно переопределить секретом/переменной AI_ORDER, например "gemini,groq,claude"
AI_ORDER = ["claude", "gemini", "grok", "groq", "mistral", "openrouter"]

# Модели (можно заменить переменными окружения CLAUDE_MODEL, GEMINI_MODEL и т.д.,
# через запятую — пробуются по очереди)
MODELS = {
    "claude": "claude-haiku-5-5,claude-sonnet-5-5",
    "gemini": "gemini-3.5-flash-lite,gemini-3.8-flash,gemini-flash-latest",
    "grok": "grok-3-mini,grok-3",
    "groq": "llama-3.3-70b-versatile,llama-3.1-8b-instant",
    "mistral": "mistral-small-latest",
    "openrouter": "meta-llama/llama-3.3-70b-instruct:free,deepseek/deepseek-chat-v3-0324:free",
}

# ---------------- Расписание на день (время UTC; Астана = UTC+5) ----------------
# В каждом запуске выполняются задания своей «смены». "auto" — язык выбирается сам.
SLOTS = {
    "s1": [("tg", "auto"), ("ig_post", "auto"), ("fb", "auto")],   # 10:07 — Telegram, пост Instagram, Facebook
    "s2": [("ig_story", "auto"), ("threads", "auto")],             # 12:37 — сторис, Threads
    "s3": [("ig_reel", "auto"), ("ig_story", "auto")],             # 15:07 — Reels, сторис
    "s4": [("tg", "auto"), ("threads", "auto")],                   # 18:07 — Telegram, Threads
    "s5": [("ig_reel", "auto"), ("ig_story", "auto"), ("threads", "auto")],  # 20:37 — 2-й Reels, сторис, Threads
}
KK_SHARE = 0.15  # доля публикаций на казахском в каждой соцсети, остальное — на русском
CRON_SLOT = {"7 5 * * *": "s1", "37 7 * * *": "s2", "7 10 * * *": "s3", "7 13 * * *": "s4", "37 15 * * *": "s5"}
KK_DAYS = {1, 3, 5}  # вт, чт, сб — пост и Reels в Instagram на казахском
