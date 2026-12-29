"""python3 make.py reel|post|story N папка — собрать файлы дня. Возвращает (файлы, подпись, секунда обложки)."""
import json, os, subprocess, sys
import plan
H = os.path.dirname(os.path.abspath(__file__))

def make(slot, n, out):
    os.makedirs(out, exist_ok=True); x = plan.item(slot, n); run = lambda spec, dst: subprocess.run(["node", H + "/render.mjs", spec, dst], check=True)
    def sp(d, name): f = f"{out}/{name}.json"; json.dump(d, open(f, "w"), ensure_ascii=False); return f
    if x.get("file"):
        f = f"{os.getenv('ZH_MEDIA', H + '/media')}/{x['file']}"
        if os.path.exists(f): return [f], x["caption"], 2.7, x
        print("нет готового ролика", x["file"], "беру нишу"); x = plan.item(slot, n, "niche")
    if slot == "reel":
        dst = f"{out}/reel-{n:03d}.mp4"; run(sp(x["spec"], f"reel-{n:03d}"), dst); m = json.load(open(dst + ".json")); return [dst], x["caption"], m["cover"], x
    fs = []
    for i, c in enumerate(x["cards"]): dst = f"{out}/{slot}-{n:03d}-{i+1}.jpg"; run(sp(c, f"{slot}-{n:03d}-{i+1}"), dst); fs.append(dst)
    return fs, x.get("caption", ""), 0, x

if __name__ == "__main__": r = make(sys.argv[1], int(sys.argv[2]), sys.argv[3]); print(r[0], r[1], sep="\n\n")
