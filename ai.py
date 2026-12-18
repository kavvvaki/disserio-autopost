"""Цепочка ИИ: пробуем по очереди, первый успешный ответ — используем.
Только стандартная библиотека, без pip-пакетов."""
import json, os, re, time, urllib.request, urllib.error
from config import AI_ORDER, MODELS

# Актуальные модели Gemini (старые 2.x отключены для новых ключей)
MODELS = {**MODELS, "gemini": "gemini-3.5-flash-lite,gemini-3.8-flash,gemini-flash-latest"}
UA = "Mozilla/5.0 (compatible; DisserioAutopost/1.0; +https://disserio.com)"

KEY_ENV = {
    "claude": "ANTHROPIC_API_KEY",
    "gemini": "GEMINI_API_KEY",
    "grok": "XAI_API_KEY",
    "groq": "GROQ_API_KEY",
    "mistral": "MISTRAL_API_KEY",
    "openrouter": "OPENROUTER_API_KEY",
}
OPENAI_LIKE = {
    "grok": "https://api.x.ai/v1/chat/completions",
    "groq": "https://api.groq.com/openai/v1/chat/completions",
    "mistral": "https://api.mistral.ai/v1/chat/completions",
    "openrouter": "https://openrouter.ai/api/v1/chat/completions",
}


def _post(url, payload, headers, timeout=90):
    req = urllib.request.Request(url, data=json.dumps(payload).encode(), method="POST",
                                 headers={"Content-Type": "application/json", "User-Agent": UA, **headers})
    for attempt in range(3):
        try:
            with urllib.request.urlopen(req, timeout=timeout) as r:
                return json.loads(r.read().decode())
        except urllib.error.HTTPError as e:
            if e.code in (429, 500, 502, 503) and attempt < 2:
                time.sleep(8 * (attempt + 1))  # перегрузка — подождать и повторить
                continue
            raise


def _claude(key, model, system, prompt):
    d = _post("https://api.anthropic.com/v1/messages",
              {"model": model, "max_tokens": 2000, "system": system,
               "messages": [{"role": "user", "content": prompt}]},
              {"x-api-key": key, "anthropic-version": "2023-06-01"})
    return "".join(b.get("text", "") for b in d["content"])


def _gemini(key, model, system, prompt):
    url = f"https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent?key={key}"
    d = _post(url, {"systemInstruction": {"parts": [{"text": system}]},
                    "contents": [{"role": "user", "parts": [{"text": prompt}]}],
                    "generationConfig": {"temperature": 0.9, "responseMimeType": "application/json"}}, {})
    return d["candidates"][0]["content"]["parts"][0]["text"]


def _openai_like(name, key, model, system, prompt):
    h = {"Authorization": f"Bearer {key}"}
    if name == "openrouter":
        h.update({"HTTP-Referer": "https://disserio.com", "X-Title": "Disserio autopost"})
    d = _post(OPENAI_LIKE[name], {"model": model, "temperature": 0.9,
              "messages": [{"role": "system", "content": system}, {"role": "user", "content": prompt}]}, h)
    return d["choices"][0]["message"]["content"]


def parse_json(text):
    text = text.strip()
    text = re.sub(r"^```(?:json)?|```$", "", text, flags=re.M).strip()
    m = re.search(r"\{.*\}", text, re.S)
    return json.loads(m.group(0) if m else text)


KK_LETTERS = set("әғқңөұүһіӘҒҚҢӨҰҮҺІ")
# слова, которых не бывает в казахском тексте — признак смешения языков
RU_MARKERS = {"курсовая", "курсовой", "курсовую", "курсовые", "дипломная", "дипломную", "дипломной", "работа", "работу", "работы",
              "помощь", "поможем", "помогаем", "помогу", "студентов", "студенты", "сессию", "написать", "напишем", "как", "что",
              "для", "это", "или", "если", "нужно", "можно", "сроки", "срок", "заказ", "пишите", "ваш", "ваша", "наш", "наша",
              "без", "уже", "только", "очень", "когда", "чтобы", "сделаем", "задание", "преподаватель", "защита", "защиты",
              "оформление", "литературы", "статья", "статью", "и", "в", "на", "не", "с", "по", "от", "до", "за", "из"}
KK_MARKERS = {"және", "үшін", "бұл", "жұмыс", "жұмысты", "көмек", "керек", "бойынша", "мен", "сіз", "біз", "тапсырма", "қалай"}

KK_RULE = (
    "\nЯЗЫК: пиши ТОЛЬКО на грамотном литературном казахском языке (кириллица). Ни одного русского слова или окончания — "
    "кроме собственных названий (Scopus, Word, Excel, КОМПАС, AutoCAD, ГОСТ, Disserio, WhatsApp, Direct). "
    "Тема и примеры могут быть даны по-русски — переводи смысл, не переноси русские слова. "
    "Обязательные термины: курсовая работа — курстық жұмыс; курсовой проект — курстық жоба; дипломная работа — дипломдық жұмыс; "
    "ВКР — бітіру жұмысы; диссертация — диссертация; научная статья — ғылыми мақала; защита — қорғау; научный руководитель — ғылыми жетекші; "
    "проверка на заимствования — түпнұсқалықты тексеру (антиплагиат); список литературы — әдебиеттер тізімі; введение — кіріспе; "
    "заключение — қорытынды; чертёж — сызба; расчёт — есептеу; лабораторная — зертханалық жұмыс; РГР — есептік-сызба жұмысы; "
    "отчёт по практике — практика есебі; срочно — шұғыл; стоимость — бағасы; помощь — көмек; консультация — кеңес; дедлайн — мерзім. "
    "ОШИБКИ, которых быть не должно: «Курсовая жұмыс», «дипломная жұмыс», «помощь көрсетеміз», смесь русских и казахских слов в одной фразе. "
    "Проверь окончания (септіктер, тәуелдік) и сингармонизм."
)
RU_RULE = ("\nЯЗЫК: пиши только на грамотном русском языке, без казахских слов и букв (ә, ғ, қ, ң, ө, ұ, ү, һ, і), "
           "кроме собственных названий. Проверь орфографию и пунктуацию.")


def _texts(data, skip=("hashtags", "photo_query", "photo_queries", "image_prompt", "scene", "style", "service", "format", "hook_type", "giant", "hero")):
    out = []
    def walk(x, key=None):
        if key in skip:
            return
        if isinstance(x, str):
            out.append(x)
        elif isinstance(x, dict):
            for k, v in x.items():
                walk(v, k)
        elif isinstance(x, list):
            for v in x:
                walk(v, key)
    walk(data)
    return " ".join(out)


def _words(t):
    return re.findall(r"[А-Яа-яЁёӘәҒғҚқҢңӨөҰұҮүҺһІі]+", t.lower())


def _kk_ok(data):
    """Казахский текст: казахские буквы есть, русских служебных слов нет."""
    words = _words(_texts(data))
    long_ = [w for w in words if len(w) >= 4]
    kk = [w for w in long_ if KK_LETTERS & set(w)]
    ru = [w for w in words if w in RU_MARKERS]
    if len(long_) < 6 or len(kk) / max(1, len(long_)) < 0.2:
        raise ValueError(f"ответ не на казахском ({len(kk)}/{len(long_)} слов)")
    if len(ru) >= 2:
        raise ValueError(f"в казахском тексте русские слова: {', '.join(sorted(set(ru))[:6])}")


def _ru_ok(data):
    words = _words(_texts(data))
    kk = [w for w in words if (KK_LETTERS & set(w)) or w in KK_MARKERS]
    if len(kk) >= 2:
        raise ValueError(f"в русском тексте казахские слова: {', '.join(sorted(set(kk))[:6])}")


_AGREE = [(re.compile(r"\b(сроки|дедлайны|сессии|работы|курсовые|дипломы|задания|экзамены)(\s+(?:уже\s+|прямо\s+сейчас\s+)?)(горит|поджимает|наступает|заканчивается)\b", re.I | re.U),
           {"горит": "горят", "поджимает": "поджимают", "наступает": "наступают", "заканчивается": "заканчиваются"})]


def _fix_agree(x):
    """Детерминированные поправки согласования в русском (мн. число + глагол ед. числа), включая заглавные буквы."""
    if isinstance(x, str):
        for rx, mp in _AGREE:
            def rep(m):
                v = mp[m.group(3).lower()]
                v = v.upper() if m.group(3).isupper() else v
                return m.group(1) + m.group(2) + v
            x = rx.sub(rep, x)
        return x
    if isinstance(x, list):
        return [_fix_agree(i) for i in x]
    if isinstance(x, dict):
        return {k: _fix_agree(v) for k, v in x.items()}
    return x


def _proofread_ru_en(name, key, model, data, validate, lang):
    """Второй проход: корректор исправляет орфографию, согласование, падежи и пунктуацию. Смысл, структуру и ключи не меняет."""
    who = "русского языка (орфография, согласование подлежащего и сказуемого в числе и роде, падежи, пунктуация, естественные обороты)" if lang == "ru" \
        else "английского языка (grammar, agreement, articles, natural phrasing)"
    sys_ = (f"Ты — строгий корректор {who}. Исправь ВСЕ ошибки, включая «сроки горит» → «сроки горят», «сессия горят» → «сессия горит». "
            "Не меняй смысл, длину, структуру, цифры, названия программ и сервисов. Ключи JSON, звёздочки *…*, эмодзи, хэштеги, ссылки и поля на другом языке оставь как есть. Ответ — только JSON.")
    try:
        fixed = parse_json(_call(name, key, model, sys_, json.dumps(data, ensure_ascii=False)))
        validate(fixed)
        if set(fixed) >= set(data):
            return fixed
    except Exception as e:
        print(f"[ai] корректура {lang} не удалась ({type(e).__name__}) — оставляю текст как есть")
    return data


def target_lang(prompt):
    if "казахском" in prompt:
        return "kk"
    if "на английский язык" in prompt or "английский язык (" in prompt:
        return "en"
    if "на русском языке" in prompt:
        return "ru"
    return None


_AVAIL = {}
_DEAD = set()  # модели, ответившие «нет такой модели» — больше не спрашиваем в этом запуске
PREFER = {"groq": ["openai/gpt-oss-120b", "openai/gpt-oss-20b", "qwen/qwen3-32b", "moonshotai/kimi-k2", "llama-4", "llama-3.3", "llama"],
          "openrouter": ["gpt-oss-120b:free", "gpt-oss-20b:free", "deepseek", "qwen3", "llama-4", "gemma", ":free"],
          "mistral": ["mistral-small-latest", "mistral-medium-latest", "mistral-large-latest", "open-mistral"],
          "grok": ["grok-4", "grok-3", "grok"]}


def models_for(name, key, configured):
    """Модели у провайдеров меняются (старые Llama у Groq отключили) — сверяемся со списком доступных."""
    if name not in OPENAI_LIKE:
        return configured
    if name not in _AVAIL:
        try:
            url = OPENAI_LIKE[name].replace("/chat/completions", "/models")
            req = urllib.request.Request(url, headers={"Authorization": f"Bearer {key}", "User-Agent": UA})
            ids = [m["id"] for m in json.loads(urllib.request.urlopen(req, timeout=30).read()).get("data", [])]
            if name == "openrouter":
                ids = [i for i in ids if i.endswith(":free")]
            _AVAIL[name] = ids
        except Exception as e:
            print(f"[ai] {name}: список моделей недоступен ({type(e).__name__})")
            _AVAIL[name] = []
    ids = _AVAIL[name]
    if not ids:
        return configured
    out = []
    for p in PREFER.get(name, []):
        out += [i for i in ids if p in i and i not in out and not any(x in i for x in ("guard", "whisper", "tts", "embed", "vision-only"))][:2]
    out += [m for m in configured if m in ids and m not in out]
    return out[:4] or configured


def _call(name, key, model, system, prompt):
    if name == "claude":
        return _claude(key, model, system, prompt)
    if name == "gemini":
        return _gemini(key, model, system, prompt)
    return _openai_like(name, key, model, system, prompt)


def _proofread(name, key, model, data, validate):
    """Второй проход для казахского: корректор исправляет грамматику и убирает русские слова."""
    sys_ = ("Ты — корректор казахского языка (литературная норма, кириллица). Исправь грамматику, орфографию, окончания и "
            "сингармонизм, замени все русские слова казахскими (кроме собственных названий). Не меняй смысл, длину и структуру. "
            "Ключи JSON, звёздочки *…*, эмодзи, хэштеги и поля на английском оставь как есть. Ответ — только JSON." + KK_RULE)
    try:
        fixed = parse_json(_call(name, key, model, sys_, json.dumps(data, ensure_ascii=False)))
        validate(fixed)
        _kk_ok(fixed)
        if set(fixed) >= set(data):
            print("[ai] корректура казахского: OK")
            return fixed
    except Exception as e:
        print(f"[ai] корректура не удалась ({type(e).__name__}) — оставляю исходный текст")
    return data


_CALLS = 0


def _limit_hit():
    """Предохранитель расходов: не больше AI_CALLS_MAX_PER_RUN запросов к ИИ за один запуск (по умолчанию 150)."""
    return _CALLS >= int(os.getenv("AI_CALLS_MAX_PER_RUN", "150"))


def generate_json(system, prompt, validate):
    """Возвращает (dict, 'провайдер/модель') или (None, None), если все ИИ отказали."""
    if _limit_hit():
        print("[ai] лимит запросов за запуск исчерпан (AI_CALLS_MAX_PER_RUN) — ИИ не вызываю")
        return None, None
    lang = target_lang(prompt)
    system = system + (KK_RULE if lang == "kk" else RU_RULE if lang == "ru" else "")
    order = [x.strip() for x in os.getenv("AI_ORDER", ",".join(AI_ORDER)).split(",") if x.strip()]
    for rnd in range(int(os.getenv("AI_ROUNDS", "3"))):
        if rnd:
            wait = 25 * rnd
            print(f"[ai] все заняты или лимит — ждём {wait} с и пробуем снова (круг {rnd + 1})")
            time.sleep(wait)
        for name in order:
            key = os.getenv(KEY_ENV.get(name, ""), "").strip()
            if not key:
                continue
            models = models_for(name, key, [m.strip() for m in os.getenv(f"{name.upper()}_MODEL", MODELS[name]).split(",") if m.strip()])
            for model in models:
                if f"{name}/{model}" in _DEAD:
                    continue
                if _limit_hit():
                    print("[ai] лимит запросов за запуск исчерпан — останавливаюсь")
                    return None, None
                global _CALLS
                _CALLS += 1
                try:
                    data = parse_json(_call(name, key, model, system, prompt))
                    validate(data)
                    if lang == "kk":
                        _kk_ok(data)
                        data = _proofread(name, key, model, data, validate)
                    elif lang == "ru":
                        _ru_ok(data)
                        data = _proofread_ru_en(name, key, model, data, validate, "ru")
                        data = _fix_agree(data)
                    elif lang == "en":
                        data = _proofread_ru_en(name, key, model, data, validate, "en")
                    print(f"[ai] OK: {name}/{model}")
                    return data, f"{name}/{model}"
                except urllib.error.HTTPError as e:
                    body = e.read().decode(errors="ignore")[:200]
                    print(f"[ai] {name}/{model}: HTTP {e.code} {body}")
                    if e.code in (400, 404) and ("model_not_found" in body or "does not exist" in body or "decommissioned" in body):
                        _DEAD.add(f"{name}/{model}")
                except Exception as e:  # плохой JSON, не тот язык, таймаут — идём дальше
                    print(f"[ai] {name}/{model}: {type(e).__name__}: {str(e)[:200]}")
    print("[ai] все ИИ недоступны — используем готовый шаблон")
    return None, "шаблон"
