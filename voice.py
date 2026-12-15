"""Озвучка текста для Reels. Цепочка: Microsoft Edge TTS (бесплатно, есть русский и казахский)
→ Gemini TTS (ключ GEMINI_API_KEY). Если не вышло — ролик будет только с музыкой."""
import asyncio, base64, json, os, random, subprocess, urllib.request, wave

VOICES = {"ru": ["ru-RU-SvetlanaNeural", "ru-RU-DmitryNeural"], "kk": ["kk-KZ-AigulNeural", "kk-KZ-DauletNeural"]}
UA = "Mozilla/5.0 (compatible; DisserioAutopost/1.0)"


def duration(path):
    out = subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", path],
                         capture_output=True, text=True).stdout.strip()
    return float(out or 0)


import re
import numwords

GEMINI_VOICES = ["Puck", "Aoede", "Kore", "Charon"]
STYLE = {"ru": "Скажи живо, бодро и дружелюбно, как харизматичный ведущий короткого видео, с естественными паузами: ",
         "kk": "Speak in Kazakh, lively, friendly and energetic, like a charismatic short-video host, with natural pauses: "}
WORDS = {
    "ru": [(r"\bDirect\b", "директ"), (r"\bWhatsApp\b", "ватсап"), (r"\bInstagram\b", "инстаграм"), (r"\bDisserio\b", "диссерио"),
           (r"\bГОСТ\w*", "гост"), (r"\bScopus\b", "скопус"), (r"\bВКР\b", "вэ-ка-эр"), (r"\bРГР\b", "эр-гэ-эр"), (r"\bИИ\b", "искусственный интеллект"),
           (r"\bAutoCAD\b", "автокад"), (r"\bКОМПАС\b", "компас"), (r"\bWord\b", "ворд"), (r"\bExcel\b", "эксель"), (r"\bPDF\b", "пэ-дэ-эф"),
           (r"\bвуз\b", "вуз"), (r"₸", " тенге"), (r"%", " процентов"), (r"№", "номер "), (r"\bт\.\s?е\.", "то есть"), (r"\bт\.\s?к\.", "так как"),
           (r"\bи т\.\s?д\.", "и так далее"), (r"\bдн\.", "дней"), (r"\bмин\.", "минут"), (r"\bстр\.", "страниц")],
    "kk": [(r"\bDirect\b", "директ"), (r"\bWhatsApp\b", "ватсап"), (r"\bInstagram\b", "инстаграм"), (r"\bDisserio\b", "диссерио"),
           (r"\bМЕМСТ\b", "мемст"), (r"\bГОСТ\w*", "гост"), (r"\bScopus\b", "скопус"), (r"\bЖИ\b", "жасанды интеллект"),
           (r"\bAutoCAD\b", "автокад"), (r"\bWord\b", "ворд"), (r"\bExcel\b", "эксель"), (r"₸", " теңге"), (r"%", " пайыз"), (r"№", "нөмір "),
           (r"\bт\.б\.", "тағы басқа"), (r"\bсағ\.", "сағат")],
}
EMOJI = re.compile("[\U0001F000-\U0001FAFF\u2600-\u27BF\uFE0F\u200d]+")


def normalize(text, lang):
    """Текст для диктора: без эмодзи и звёздочек, числа и сокращения — словами."""
    t = EMOJI.sub("", (text or "").replace("*", "")).replace("«", "").replace("»", "").replace("—", ", ").replace("–", "-")
    for pat, rep in WORDS[lang]:
        t = re.sub(pat, rep, t, flags=re.I)
    t = re.sub(r"(\d)\s(?=\d{3}\b)", r"\1", t)          # 25 000 → 25000
    conv = numwords.ru if lang == "ru" else numwords.kk
    t = re.sub(r"(\d+)-(\d+)", lambda m: f"{conv(int(m.group(1)))}-{conv(int(m.group(2)))}", t)
    if lang == "ru":
        t = re.sub(r"(\d+)\s*ч\b\.?", lambda m: f"{m.group(1)} " + numwords._plural(int(m.group(1)), ("час", "часа", "часов")), t)
    t = re.sub(r"\d+", lambda m: conv(int(m.group(0))) if len(m.group(0)) <= 9 else m.group(0), t)
    t = re.sub(r"[()\[\]#/\\|_]", " ", t)
    t = re.sub(r"(теңге|директ)-(\w)", r"\1\2", t)
    t = re.sub(r"\s+([,.!?])", r"\1", re.sub(r"\s+", " ", t))
    return t.strip(" ,")


def _edge(text, lang, path, voice):
    import edge_tts
    rate = "+6%" if lang == "ru" else "+2%"
    # Ролик собирается внутри Playwright, у которого свой цикл asyncio: asyncio.run() там падает.
    # Поэтому озвучку запускаем в отдельном потоке со своим циклом.
    import threading
    err = []

    def run():
        try:
            asyncio.run(edge_tts.Communicate(text, voice, rate=rate, pitch="+2Hz").save(path))
        except Exception as e:  # передаём ошибку в основной поток
            err.append(e)
    th = threading.Thread(target=run)
    th.start()
    th.join(120)
    if err:
        raise err[0]
    return path if os.path.exists(path) and os.path.getsize(path) > 1000 else None


def _gemini(text, lang, path, gvoice="Puck", style=None):
    key = os.getenv("GEMINI_API_KEY", "").strip()
    if not key:
        return None
    models = json.loads(urllib.request.urlopen(urllib.request.Request(
        f"https://generativelanguage.googleapis.com/v1beta/models?key={key}&pageSize=200", headers={"User-Agent": UA}), timeout=30).read())
    names = [m["name"] for m in models.get("models", []) if "tts" in m["name"]]
    for name in names[:2]:
        body = json.dumps({"contents": [{"parts": [{"text": (STYLE[lang] if style is None else style) + text}]}],
                           "generationConfig": {"responseModalities": ["AUDIO"],
                                                "speechConfig": {"voiceConfig": {"prebuiltVoiceConfig": {"voiceName": gvoice}}}}}).encode()
        req = urllib.request.Request(f"https://generativelanguage.googleapis.com/v1beta/{name}:generateContent?key={key}",
                                     data=body, headers={"Content-Type": "application/json", "User-Agent": UA})
        d = json.loads(urllib.request.urlopen(req, timeout=120).read())
        part = d["candidates"][0]["content"]["parts"][0]["inlineData"]
        pcm = base64.b64decode(part["data"])
        wav = path.rsplit(".", 1)[0] + ".wav"
        with wave.open(wav, "wb") as w:
            w.setnchannels(1); w.setsampwidth(2); w.setframerate(24000); w.writeframes(pcm)
        return wav
    return None


MALE = {"ru": ["ru-RU-DmitryNeural"], "kk": ["kk-KZ-DauletNeural"]}
GEMINI_MALE = ["Fenrir", "Puck"]  # бодрые мужские голоса (Charon — слишком медленный)
STYLE_PREMIUM = {"ru": "Говори низким, уверенным, бархатным мужским голосом, как диктор дорогой рекламы премиального бренда: "
                       "уверенно, в хорошем темпе, с лёгкой улыбкой в голосе: ",
                 "kk": "Speak in Kazakh with a deep, confident, velvety male voice like a premium brand commercial narrator, with expressive pauses: "}


def speak(texts, lang, folder, male=False):
    """Озвучивает список фраз одним голосом. Русский — сначала выразительный Gemini TTS, казахский — Microsoft (лучше знает язык).
    Возвращает список путей или None, если озвучка недоступна."""
    os.makedirs(folder, exist_ok=True)
    voice = random.choice(MALE[lang] if male else VOICES[lang])
    gvoice = random.choice(GEMINI_MALE if male else GEMINI_VOICES)
    style = STYLE_PREMIUM[lang] if male else None
    engines = ([lambda t, p: _gemini(t, lang, p, gvoice, style), lambda t, p: _edge(t, lang, p, voice)] if lang == "ru"
               else [lambda t, p: _edge(t, lang, p, voice), lambda t, p: _gemini(t, lang, p, gvoice, style)])
    for eng_i, eng in enumerate(engines):      # одним движком всю озвучку, чтобы голос не менялся посередине
        out = []
        try:
            for i, raw in enumerate(texts):
                t = normalize(raw, lang)
                r = eng(t, os.path.join(folder, f"v{eng_i}_{i}.mp3"))
                if not r:
                    raise RuntimeError("пустой ответ")
                out.append(r)
            print(f"[voice] озвучено фраз: {len(out)} (движок {eng_i + 1}, {voice if (eng_i == 1) == (lang == 'ru') else gvoice})")
            return out
        except Exception as e:
            print(f"[voice] движок {eng_i + 1}: {type(e).__name__}: {str(e)[:120]}")
    print("[voice] озвучка недоступна — ролик будет с музыкой")
    return None


def _split_by_silence(path, n, folder, weights):
    """Режет одну дорожку на n фраз по самым длинным паузам; если пауз мало — пропорционально длине фраз."""
    total = duration(path)
    log = subprocess.run(["ffmpeg", "-i", path, "-af", "silencedetect=noise=-35dB:d=0.22", "-f", "null", "-"],
                         capture_output=True, text=True).stderr
    st = [float(x) for x in re.findall(r"silence_start: ([\d.]+)", log)]
    en = [float(x) for x in re.findall(r"silence_end: ([\d.]+)", log)]
    gaps = [((a + b) / 2, b - a) for a, b in zip(st, en) if 0.3 < a < total - 0.3]
    cuts = []
    if len(gaps) >= n - 1:
        # ожидаемые точки разреза по длине текста → ближайшая пауза к каждой
        acc, exp = 0, []
        for w in weights[:-1]:
            acc += w
            exp.append(total * acc / sum(weights))
        pool = sorted(gaps, key=lambda g: -g[1])[: max(n - 1, int((n - 1) * 1.8))]
        for e in exp:
            best = min((g for g in pool if g[0] not in cuts), key=lambda g: abs(g[0] - e) - g[1] * 0.8, default=None)
            cuts.append(best[0] if best else e)
        cuts = sorted(cuts)
    else:
        acc = 0
        for w in weights[:-1]:
            acc += w
            cuts.append(total * acc / sum(weights))
    bounds = [0.0] + cuts + [total]
    out = []
    for i in range(n):
        p = os.path.join(folder, f"seg{i}.wav")
        subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", path, "-ss", f"{bounds[i]:.3f}", "-to", f"{bounds[i + 1]:.3f}", p], check=True)
        out.append(p)
    return out


def speak_script(lines, lang, folder, male=True, per_line=3.2):
    """Весь текст ОДНИМ запросом (бесплатный лимит Gemini TTS маленький), затем режем по паузам на фразы.
    Запасной путь — Microsoft Edge по фразам. Возвращает список файлов по фразам или None."""
    import time
    os.makedirs(folder, exist_ok=True)
    texts = [normalize(x, lang) for x in lines]
    gvoice = random.choice(GEMINI_MALE if male else GEMINI_VOICES)
    style = ""  # без инструкций: модель иногда зачитывает их вслух
    full = "\n\n".join(texts)
    for attempt in range(3):
        try:
            r = _gemini(full, lang, os.path.join(folder, "full.mp3"), gvoice, style)
            if r:
                dur, limit = duration(r), per_line * len(texts)  # Reels: ~35–45 с
                if dur > limit:
                    f = min(1.35, dur / limit)
                    fast = os.path.join(folder, "full_fast.wav")
                    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", r, "-af", f"atempo={f:.3f}", fast], check=True)
                    print(f"[voice] ускорение ×{f:.2f} ({dur:.1f} с → {dur / f:.1f} с)")
                    r = fast
                segs = _split_by_silence(r, len(texts), folder, [len(t) + 8 for t in texts])
                print(f"[voice] озвучено одним запросом: {gvoice}, {duration(r):.1f} с")
                return segs
            break
        except Exception as e:
            msg = str(e)
            print(f"[voice] Gemini: {type(e).__name__}: {msg[:120]}")
            if "429" in msg and attempt < 2:
                time.sleep(35)
                continue
            break
    try:
        return speak(lines, lang, folder, male=male)
    except Exception as e:
        print(f"[voice] запасная озвучка: {e}")
    return None


def _bounds(path, n, weights):
    """Границы фраз (сек) по паузам в цельной дорожке."""
    total = duration(path)
    log = subprocess.run(["ffmpeg", "-i", path, "-af", "silencedetect=noise=-35dB:d=0.18", "-f", "null", "-"],
                         capture_output=True, text=True).stderr
    st = [float(x) for x in re.findall(r"silence_start: ([\d.]+)", log)]
    en = [float(x) for x in re.findall(r"silence_end: ([\d.]+)", log)]
    gaps = [((a + b) / 2, b - a) for a, b in zip(st, en) if 0.3 < a < total - 0.3]
    acc, exp = 0, []
    for w in weights[:-1]:
        acc += w
        exp.append(total * acc / sum(weights))
    lens = [total * w / sum(weights) for w in weights]
    cuts, prev = [], 0.0
    for i, e in enumerate(exp):
        lo, hi = prev + 0.6 * lens[i], e + 0.6 * lens[i + 1]
        cand = [g for g in gaps if lo < g[0] < hi]
        g = min(cand, key=lambda g: abs(g[0] - e) - g[1] * 1.5, default=None)
        prev = g[0] if g else max(e, lo)
        cuts.append(prev)
    return [0.0] + cuts + [total]


def speak_full(lines, lang, folder, male=True, per_line=3.0):
    """→ (путь цельной дорожки, границы фраз) или None. Одна дорожка: ни одно слово не обрезается."""
    os.makedirs(folder, exist_ok=True)
    texts = [normalize(x, lang) for x in lines]
    weights = [len(t) + 8 for t in texts]
    path = None
    gvoice = random.choice(GEMINI_MALE if male else GEMINI_VOICES)
    import time
    for attempt in range(3):
        try:
            path = _gemini("\n\n".join(texts), lang, os.path.join(folder, "full.mp3"), gvoice, "")
            break
        except Exception as e:
            print(f"[voice] Gemini: {type(e).__name__}: {str(e)[:120]}")
            if "429" in str(e) and attempt < 2:
                time.sleep(35)
                continue
            break
    if not path:
        segs = None
        try:
            segs = speak(lines, lang, folder, male=male)
        except Exception as e:
            print(f"[voice] запасная озвучка: {e}")
        if not segs:
            return None
        path = os.path.join(folder, "joined.wav")
        inp = sum((["-i", s] for s in segs), [])
        flt = "".join(f"[{i}:a]aresample=24000,aformat=channel_layouts=mono,apad=pad_dur=0.25[a{i}];" for i in range(len(segs)))
        flt += "".join(f"[a{i}]" for i in range(len(segs))) + f"concat=n={len(segs)}:v=0:a=1"
        subprocess.run(["ffmpeg", "-y", "-loglevel", "error"] + inp + ["-filter_complex", flt, path], check=True)
    dur, limit = duration(path), per_line * len(texts)
    if dur > limit:
        f = min(1.35, dur / limit)
        fast = os.path.join(folder, "full_fast.wav")
        subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", path, "-af", f"atempo={f:.3f}", fast], check=True)
        print(f"[voice] ускорение ×{f:.2f} ({dur:.1f} с → {dur / f:.1f} с)")
        path = fast
    b = _bounds(path, len(texts), weights)
    print(f"[voice] {gvoice}: {duration(path):.1f} с, фразы: {[round(b[i + 1] - b[i], 1) for i in range(len(texts))]}")
    return path, b
