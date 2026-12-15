"""Банк постеров: раз в день рисуем запас постеров бесплатно на видеокарте Kaggle (Qwen-Image-2512), а автопостер берёт их из банка.

  python bank.py fill          — запланировать посты на день, нарисовать на Kaggle, проверить текст, сложить в bank/
  python bank.py fill --test   — тестовая партия 20 постеров (RU+KK, все типы стилей) + отчёт bank/report.md и лист bank/_sheet.jpg

Для каждого поста Kaggle рисует 2 варианта: «с надписями» (Qwen пишет текст сам) и «чистую сцену» со свободной зоной.
Если OCR подтвердил надписи — берём первый; иначе — чистую сцену + наш точный текст в типографике стиля (hybrid.py).
Стоковых фото здесь нет: при неудаче пост просто не попадает в банк, и автопостер берёт свой обычный путь.
Нужно: секреты KAGGLE_USERNAME и KAGGLE_KEY (или KAGGLE_API_TOKEN) и подтверждённый телефоном аккаунт Kaggle."""
import datetime, glob, json, os, random, re, shutil, subprocess, sys, time
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
BANK = os.path.join(HERE, "bank")
WORK = os.path.join(HERE, "out", "kaggle")
SLUG = "disserio-posters"

CFG = {"unet": os.getenv("QWEN_UNET", "qwen-image-2512-Q4_K_S.gguf"),
       "lora": os.getenv("QWEN_LORA", "Qwen-Image-2512-Lightning-8steps-V1.0-bf16.safetensors"),
       "steps": int(os.getenv("QWEN_STEPS", "8")), "cfg": 1.0, "shift": 3.1, "job_timeout": 900,
       "budget_min": int(os.getenv("KAGGLE_BUDGET_MIN", "150")), "comfy_args": [],
       "negative": "low resolution, blurry, deformed hands, extra fingers, distorted text, garbled letters, watermark, logo, oversaturated, AI look"}
SIZE = {"post": (1104, 1472), "story": (928, 1664)}
DAY = [("ig_post", "ru"), ("ig_post", "kk"), ("fb", "ru"), ("threads", "ru"), ("threads", "kk"),
       ("ig_story", "ru"), ("ig_story", "kk"), ("ig_story", "ru")]
KIND = {"ig_post": "post", "fb": "post", "threads": "post", "ig_story": "story"}


# ---------------------------------------------------------------- контент: тот же, что у обычных задач
def plan_content(task, lang, hist):
    import content as C, strategy as S, tasks as T
    from ai import generate_json
    if task == "ig_post":
        fmt, hook = S.pick_format(hist), S.pick_hook(hist)
        d, ai = generate_json(C.SYSTEM, S.prompt_post(fmt, hook, lang, False, hist, T.month_ctx()), S.v_post(hist, False))
        meta = {"format": fmt, "hook": hook}
    elif task == "fb":
        fmt, hook = S.pick_format(hist), S.pick_hook(hist)
        d, ai = generate_json(C.SYSTEM, S.prompt_fb(fmt, hook, lang, hist, T.month_ctx()), S.v_fb(hist))
        meta = {"format": fmt, "hook": hook}
    elif task == "ig_story":
        k = S.pick_story_kind(hist)
        d, ai = generate_json(C.SYSTEM, S.prompt_story(k, lang, hist), S.v_story)
        meta = {"story_kind": k}
    else:
        d, ai = generate_json(C.SYSTEM, C.prompt_threads(lang, hist.get("threads", [])), C.v_threads)
        meta = {}
    if d:
        S.remember(hist, d) if task in ("ig_post", "fb") else None
    return d, ai, meta


def plan(hist, test=False):
    import aiposter as AP, hybrid as HY, strategy as S
    from ai import generate_json
    slots = DAY
    styles = list(AP.STYLES)
    if test:
        random.shuffle(styles)
        slots = [(t, l) for t, l in [("ig_post", "ru"), ("ig_story", "ru"), ("ig_post", "kk"), ("ig_story", "kk"), ("fb", "ru")] for _ in range(4)][:20]
    jobs, items = [], []
    for n, (task, lang) in enumerate(slots):
        kind = KIND[task]
        if n:
            time.sleep(int(os.getenv("BANK_PACE", "6")))   # бесплатные ИИ ограничивают запросы в минуту
        d, ai, meta = plan_content(task, lang, hist)
        if not d:
            print(f"[bank] {task}/{lang}: ИИ не написал текст — пропуск")
            continue
        offer = S.offer_of(d, lang)
        style = styles[n % len(styles)] if test else AP.pick_style(hist, kind)
        if kind not in AP.STYLES[style]["fmt"]:
            style = AP.pick_style(hist, kind)
        c, cai = generate_json("Ты — сильный арт-директор и копирайтер. Отвечай только JSON.", AP._concept_prompt(style, d, offer, lang, kind), AP._v_concept)
        if not c:
            continue
        hist.setdefault("log", []).append({"aiposter": style, "at": "plan"})   # чтобы стили чередовались
        pid = f"{datetime.date.today():%m%d}_{n:02d}_{task}_{lang}"
        w, h = SIZE[kind]
        seed = random.randint(1, 2**31 - 1)
        native = AP.build_prompt(style, c, lang, kind)
        body = AP.STYLES[style]["tpl"].format(H="", A="", S="", B="", P="", C="", W=c["hero"], X=c["scene"])
        clean = HY.clean_prompt(body + " Ignore any mention of headlines, captions, labels or text: leave those surfaces empty.", style, kind)
        jobs += [{"id": pid + "_t", "prompt": native, "w": w, "h": h, "seed": seed}, {"id": pid + "_c", "prompt": clean, "w": w, "h": h, "seed": seed + 1}]
        items.append({"id": pid, "task": task, "lang": lang, "kind": kind, "style": style, "d": d, "concept": c, "ai": ai, "meta": meta,
                      "service": offer["slug"]})
        print(f"[bank] план: {pid} · {style} · «{c['headline']}»")
    return jobs, items


# ---------------------------------------------------------------- Kaggle
def kaggle_env():
    env = dict(os.environ)
    if not (env.get("KAGGLE_USERNAME") and (env.get("KAGGLE_KEY") or env.get("KAGGLE_API_TOKEN"))):
        raise SystemExit("[bank] нет секретов KAGGLE_USERNAME и KAGGLE_KEY — банк не заполняется")
    return env


def _ensure_cli():
    try:
        import six  # noqa: F401  (в свежем Kaggle CLI не хватает пакета six)
    except Exception:
        subprocess.run([sys.executable, "-m", "pip", "install", "-q", "six", "kaggle>=1.8"], check=False)


def kaggle(cmd, env, check=True):
    r = subprocess.run(["kaggle"] + cmd, capture_output=True, text=True, env=env)
    out = (r.stdout + r.stderr).strip()
    print(f"[kaggle] {' '.join(cmd[:3])}: {out[-400:]}")
    if check and r.returncode:
        raise RuntimeError(out[-600:])
    return out


def run_kaggle(jobs):
    env = kaggle_env()
    _ensure_cli()
    user = env["KAGGLE_USERNAME"]
    shutil.rmtree(WORK, ignore_errors=True)
    src = os.path.join(WORK, "src")
    os.makedirs(src)
    code = open(os.path.join(HERE, "kaggle_gen.py"), encoding="utf-8").read()
    code = code.replace("__JOBS__", json.dumps(jobs, ensure_ascii=False)).replace("__CFG__", json.dumps(CFG, ensure_ascii=False))
    open(os.path.join(src, "kaggle_gen.py"), "w", encoding="utf-8").write(code)
    meta = {"id": f"{user}/{SLUG}", "title": SLUG, "code_file": "kaggle_gen.py", "language": "python", "kernel_type": "script",
            "is_private": True, "enable_gpu": True, "enable_internet": True, "enable_tpu": False,
            "machine_shape": os.getenv("KAGGLE_MACHINE", "NvidiaTeslaT4"),
            "dataset_sources": [], "competition_sources": [], "kernel_sources": [], "model_sources": []}
    json.dump(meta, open(os.path.join(src, "kernel-metadata.json"), "w"), indent=1)
    try:
        kaggle(["kernels", "push", "-p", src], env)
    except RuntimeError as e:   # старые версии Kaggle не знают поля machine_shape — пробуем без него
        print(f"[bank] повтор без machine_shape: {str(e)[:120]}")
        meta.pop("machine_shape", None)
        json.dump(meta, open(os.path.join(src, "kernel-metadata.json"), "w"), indent=1)
        kaggle(["kernels", "push", "-p", src], env)
    t0 = time.time()
    status = ""
    while time.time() - t0 < int(os.getenv("KAGGLE_WAIT_MIN", "170")) * 60:
        time.sleep(60)
        status = kaggle(["kernels", "status", f"{user}/{SLUG}"], env, check=False).lower()
        if any(s in status for s in ("complete", "error", "cancel")):
            break
    out = os.path.join(WORK, "out")
    os.makedirs(out)
    kaggle(["kernels", "output", f"{user}/{SLUG}", "-p", out], env, check=False)
    rep = {}
    for p in glob.glob(os.path.join(out, "**", "report.json"), recursive=True):
        rep = json.load(open(p))
    imgs = {os.path.basename(p)[:-4]: p for p in glob.glob(os.path.join(out, "**", "*.png"), recursive=True)}
    # Журнал ноутбука Kaggle: при ошибке в нём видно, что именно упало. Кладём в банк (попадёт в отчёт теста).
    for lg in glob.glob(os.path.join(out, "**", "*.log"), recursive=True):
        os.makedirs(BANK, exist_ok=True)
        shutil.copy(lg, os.path.join(BANK, "kaggle.log"))
        try:
            raw = open(lg, encoding="utf-8", errors="ignore").read()
            try:  # Kaggle отдаёт журнал как JSON-список строк
                raw = "".join(x.get("data", "") for x in json.loads(raw))
            except Exception:
                pass
            print("[bank] ---- конец журнала Kaggle ----\n" + raw[-3000:])
        except Exception as e:
            print("[bank] журнал Kaggle не прочитан:", e)
    print(f"[bank] Kaggle: статус «{status[-60:]}», картинок {len(imgs)}, ошибок {len(rep.get('errors', []))}")
    return imgs, rep, status


# ---------------------------------------------------------------- сборка готовых постеров
def finish(items, imgs, renderer):
    import aiposter as AP, hybrid as HY
    os.makedirs(BANK, exist_ok=True)
    done = []
    for it in items:
        kind, c, style = it["kind"], it["concept"], it["style"]
        W, H = (1080, 1920) if kind == "story" else (1080, 1350)
        final = os.path.join(BANK, it["id"] + ".jpg")
        t, cl = imgs.get(it["id"] + "_t"), imgs.get(it["id"] + "_c")
        mode, score, rep = None, 0, ""
        if t:
            ok, score, rep = AP.check(open(t, "rb").read(), c)
            if ok:
                img = Image.open(t).convert("RGB")
                r = max(W / img.width, H / img.height)
                img = img.resize((round(img.width * r), round(img.height * r)), Image.LANCZOS)
                l, tp = (img.width - W) // 2, (img.height - H) // 2
                AP.footer(img.crop((l, tp, l + W, tp + H)), style).save(final, quality=94, subsampling=0)
                mode = "native"
        if not mode and cl:
            HY.compose(renderer, cl, c, style, kind, final)
            img = Image.open(final).convert("RGB")
            AP.footer(img, style).save(final, quality=94, subsampling=0)
            mode = "hybrid"
        if not mode:
            print(f"[bank] {it['id']}: нет картинок от Kaggle — пропуск")
            continue
        it.update(file=os.path.basename(final), mode=mode, text_score=score, ocr=rep[:200], created=datetime.datetime.utcnow().isoformat(timespec="minutes"))
        done.append(it)
        print(f"[bank] {it['id']}: {mode} (OCR {score})")
    return done


def save_index(done):
    p = os.path.join(BANK, "index.json")
    idx = []
    if os.path.exists(p):
        idx = json.load(open(p, encoding="utf-8"))
    cutoff = (datetime.datetime.utcnow() - datetime.timedelta(days=4)).isoformat()
    keep = [x for x in idx if x.get("created", "") >= cutoff and os.path.exists(os.path.join(BANK, x["file"]))]
    for x in idx:
        if x not in keep and os.path.exists(os.path.join(BANK, x.get("file", "-"))):
            os.remove(os.path.join(BANK, x["file"]))
    json.dump(keep + done, open(p, "w", encoding="utf-8"), ensure_ascii=False, indent=1)


def report(done, items, rep, status):
    lines = ["# Тест Qwen-Image-2512 на Kaggle", "", f"Статус Kaggle: {status}", f"Видеокарта: {rep.get('gpu', '?')}",
             f"Установка и загрузка моделей: {rep.get('setup_sec', '?')} с; всё время: {rep.get('total_min', '?')} мин", ""]
    secs = [j["sec"] for j in rep.get("jobs", [])]
    if secs:
        avg = sum(secs) / len(secs)
        lines += [f"Картинок: {len(secs)}, среднее время одной: {avg:.0f} с",
                  f"Оценка дня (8 постов × 2 варианта): ~{(16 * avg + rep.get('setup_sec', 300)) / 60:.0f} мин GPU; "
                  f"в неделю ~{7 * (16 * avg + rep.get('setup_sec', 300)) / 3600:.1f} ч из 30 бесплатных", ""]
    for lang in ("ru", "kk"):
        xs = [x for x in done if x["lang"] == lang]
        nat = sum(1 for x in xs if x["mode"] == "native")
        lines.append(f"{lang.upper()}: готово {len(xs)} из {sum(1 for i in items if i['lang'] == lang)}; надписи нарисовала сама модель без ошибок — {nat}, "
                     f"точный текст набран нами — {len(xs) - nat}")
    lines += ["", "| id | стиль | режим | OCR | заголовок |", "|---|---|---|---|---|"]
    lines += [f"| {x['id']} | {x['style']} | {x['mode']} | {x['text_score']} | {x['concept']['headline']} |" for x in done]
    if rep.get("errors"):
        lines += ["", "Ошибки:"] + [f"- {e}" for e in rep["errors"]]
    lines += ["", "Лицензии: Qwen-Image-2512 — Apache 2.0, Lightning LoRA — Apache 2.0. Стоковые фото не используются."]
    open(os.path.join(BANK, "report.md"), "w", encoding="utf-8").write("\n".join(lines))
    files = [os.path.join(BANK, x["file"]) for x in done]
    if files:
        Hh = 640
        ims = [Image.open(f) for f in files]
        ims = [i.resize((int(i.width * Hh / i.height), Hh)) for i in ims]
        cols = 6
        rows = (len(ims) + cols - 1) // cols
        Wd = max(sum(i.width for i in ims[k * cols:(k + 1) * cols]) + cols * 10 for k in range(rows))
        sh = Image.new("RGB", (Wd, rows * (Hh + 10)), "#111")
        for k in range(rows):
            x = 0
            for im in ims[k * cols:(k + 1) * cols]:
                sh.paste(im, (x, k * (Hh + 10)))
                x += im.width + 10
        sh.save(os.path.join(BANK, "_sheet.jpg"), quality=88)
    print("\n".join(lines))


def fill(test=False):
    import design
    hp = os.path.join(HERE, "history.json")
    hist = json.load(open(hp, encoding="utf-8")) if os.path.exists(hp) else {"log": []}
    jobs, items = plan(hist, test)
    if not jobs:
        raise SystemExit("[bank] нечего рисовать")
    imgs, rep, status = run_kaggle(jobs)
    with design.Renderer() as r:
        done = finish(items, imgs, r)
    if test:
        report(done, items, rep, status)
    save_index(done)
    print(f"[bank] в банк добавлено: {len(done)}")


# ---------------------------------------------------------------- для автопостера
def take(hist, task, lang):
    p = os.path.join(BANK, "index.json")
    if not os.path.exists(p):
        return None
    used = set(hist.setdefault("bank_used", []))
    for x in json.load(open(p, encoding="utf-8")):
        if x["id"] in used or x["lang"] != lang or not os.path.exists(os.path.join(BANK, x["file"])):
            continue
        if x["task"] == task or (x["kind"] == KIND.get(task) and task != "ig_story" and x["task"] != "ig_story"):
            hist["bank_used"] = (hist["bank_used"] + [x["id"]])[-300:]
            x["path"] = os.path.join(BANK, x["file"])
            return x
    return None


if __name__ == "__main__":
    if len(sys.argv) > 1 and sys.argv[1] == "fill":
        fill(test="--test" in sys.argv)
    else:
        print(__doc__)
