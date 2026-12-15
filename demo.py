"""Демо нового дизайна с НАСТОЯЩИМИ ИИ-текстами, ИИ-картинками, стоковым видео и озвучкой — ничего не публикует.
Запуск на GitHub: Actions → autopost → Run workflow → task = demo. Результат: Actions → запуск → Artifacts → disserio-demo.
Внутри: 3 карусели (RU, KK, RU), 2 сторис, 1 пост Facebook, 1 Reels и общий лист _sheet.jpg."""
import copy, glob, json, os, shutil
from PIL import Image
import design, tasks

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, "out", "demo")


def run():
    shutil.rmtree(OUT, ignore_errors=True)
    os.makedirs(OUT)
    try:
        hist = json.load(open(os.path.join(HERE, "history.json"), encoding="utf-8"))
    except Exception:
        hist = {"log": []}
    hist = copy.deepcopy(hist)          # историю не меняем — это только демо
    plan = [("ig_post", "ru"), ("ig_post", "kk"), ("ig_post", "ru"), ("ig_story", "ru"), ("ig_story", "kk"), ("fb", "ru"), ("ig_reel", "ru")]
    with design.Renderer() as r:
        ctx = tasks.Ctx(hist, r, dry=True)
        for task, lang in plan:
            before = set(glob.glob(os.path.join(tasks.OUT, "*.jpg")))
            try:
                tasks.TASKS[task](ctx, lang)
            except Exception as e:
                print(f"[demo] {task}/{lang}: {type(e).__name__}: {e}")
                continue
            for f in sorted(set(glob.glob(os.path.join(tasks.OUT, "*.jpg"))) - before):
                shutil.copy(f, OUT)
            for f in glob.glob(os.path.join(tasks.OUT, "reel_*.mp4")):
                shutil.copy(f, OUT)
    files = sorted(glob.glob(os.path.join(OUT, "*.jpg")))
    if files:
        H = 600
        ims = [Image.open(f) for f in files]
        ims = [i.resize((int(i.width * H / i.height), H)) for i in ims]
        cols = 7
        rows = (len(ims) + cols - 1) // cols
        W = max(sum(i.width for i in ims[k * cols:(k + 1) * cols]) + cols * 10 for k in range(rows))
        sheet = Image.new("RGB", (W, rows * (H + 10)), "#111")
        for k in range(rows):
            x = 0
            for im in ims[k * cols:(k + 1) * cols]:
                sheet.paste(im, (x, k * (H + 10)))
                x += im.width + 10
        sheet.save(os.path.join(OUT, "_sheet.jpg"), quality=88)
    print(f"[demo] готово: {len(files)} картинок → out/demo")


if __name__ == "__main__":
    run()
