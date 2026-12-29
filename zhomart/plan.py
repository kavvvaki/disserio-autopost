"""План на год: по номеру дня n отдаёт рилс, карусель и историю. Ничего случайного: один и тот же n всегда даёт одно и то же.

Чередование: чётный день — рилс про сайты будущего и карусель про Textavera, нечётный — наоборот.
Язык дня: рилс ru→kk→en, карусель на шаг вперёд, история ещё на шаг. Каждый язык идёт по своему списку,
поэтому каждая функция Textavera, тема и ниша выходит на всех трёх языках.
"""
import json, os, random
H = os.path.dirname(os.path.abspath(__file__)); J = lambda f: json.load(open(f"{H}/{f}", encoding="utf-8")); LG = ["ru", "kk", "en"]
W, TX, DOC, PAL = J("words.json"), J("tx.json"), J("docs.json"), J("palettes.json")
rd = lambda f: [l.rstrip("\n") for l in open(f"{H}/{f}", encoding="utf-8") if l.strip()]
HK = {l.split("|")[0]: l.split("|")[1:] for l in rd("tx_hooks.txt")}; NI = {l.split("|")[0]: l.split("|")[1:] for l in rd("niche_ideas.txt")}
TP = {g: [l.split("|")[1:] for l in rd("topics.txt") if l.startswith(g + "|")] for g in LG}; TC = [l.split(",") for l in rd("topic_clips.txt")]
_o = random.Random(11); FN = sorted(TX); _o.shuffle(FN); FN.remove("merge-pdf"); FN.insert(0, "merge-pdf"); NN = sorted(NI); _o.shuffle(NN); NN.remove("coffee"); NN.insert(0, "coffee")
MIX = ["topic", "niche", "topic", "niche", "niche"]
SVC = {"realty", "dental", "fitness", "travel", "yacht", "cars", "restaurant"}  # здесь выбирают и записываются, пакет не нужен
OFF = {"reel": 0, "post": 1, "story": 2}

def kind(slot, n):
    store = n % 2 == (0 if slot == "reel" else 1)
    if not store: return "tx"
    j = n // 2
    return ("niche", "topic")[j % 2] if slot == "story" else MIX[(j + (2 if slot == "post" else 0)) % 5]
lang = lambda slot, n: LG[(n + OFF[slot]) % 3]
def count(slot, n): k, g = kind(slot, n), lang(slot, n); return sum(kind(slot, m) == k and lang(slot, m) == g for m in range(n))
def pick(lst, c, g, shift): m = len(lst); return (c + shift + LG.index(g) * (m // 3)) % m
low = lambda s: s[:1].lower() + s[1:]
dot = lambda s: s if s[-1] in ".?!…" else s + "."
def tags(k, g, n, extra=None):
    t = W["tags"][k][g]; r = [t[(n + i * 3) % len(t)] for i in range(4)]; r = list(dict.fromkeys(r))
    if extra: r = [extra] + r[:4]
    return " ".join("#" + x.replace(" ", "").replace("-", "").lower() for x in r)

def item(slot, n):
    k, g, c = kind(slot, n), lang(slot, n), count(slot, n); L = LG.index(g); sd = n * 3 + OFF[slot]; out = dict(slot=slot, n=n, kind=k, lang=g)
    if k == "tx":
        i = pick(FN, c, g, {"reel": 0, "post": 21, "story": 10}[slot]); f = FN[i]; t = TX[f][g]; rep = c // len(FN); v = {"reel": rep % 2, "post": (rep + 1) % 2, "story": 0}[slot]; hook = HK[f][L * 2 + v]
        out.update(id=f); base = dict(src="tx", id=f, lang=g, seed=sd, pal=sd * 7 % 10, doc=DOC.get(f, {}).get(g))
        if slot == "reel": out["spec"] = dict(base, kind="tx", hook=hook, title=t["t"], lead=t["lead"])
        elif slot == "post":
            nm = len([1 for x in (base["doc"] or {}).get("t", "").split("[") if "|" in x]) if base["doc"] else 1
            S = [dict(t="hook", text=hook), dict(t="mark", k=0, text=t["t"])]
            if nm > 1 and base["doc"]["m"] != "count": S.append(dict(t="mark", k=nm - 1 if nm < 4 else 2, text=t["t"]))
            elif not base["doc"]: S.append(dict(t="mark", k=1, text=t["t"]))
            fc = t["p"][:4] or [["", t["lead"]]]; S.append(dict(t="facts", text=t["t"], facts=fc)); S.append(dict(t="end", text=t["t"], sub=W["save"][g]))
            out["cards"] = [dict(base, kind="card", h=1350, i=i, n=len(S), **s) for i, s in enumerate(S)]
        else:
            p = t["p"]; r = c // len(FN); fc = [p[(r + q) % len(p)] for q in range(min(2, len(p)))] if p else [["", t["lead"]]]
            out["cards"] = [dict(base, kind="card", h=1920, i=0, n=1, t="facts", text=t["t"] if p else hook, facts=fc)]
        fl = t["p"][(c // len(FN)) % max(1, len(t["p"])):][:3] if t["p"] else []
        out["caption"] = "\n\n".join(x for x in [dot(hook), t["lead"], "\n".join(f"{a}: {low(b) if b[0].isalpha() and not b[:2].isupper() else b}" for a, b in fl), W["tx_cta"][g][(sd + c) % 6], W["tx_soft"][g] if sd % 3 == 0 else "", tags("tx", g, sd)] if x)
        return out
    e = W["end"][g][(c + n) % 5]; cta = W["cta"][g][(c * 3 + sd) % 10]
    if k == "topic":
        i = pick(TP[g], c if slot != "story" else c, g, {"reel": 0, "post": 12, "story": 6}[slot]); T = TP[g][i]; cl = [f"{g}-{x}" for x in TC[i]]; w = W["word"][g][sd % 3]; out.update(id=f"t{i}")
        if slot == "reel": out["spec"] = dict(kind="clip", lang=g, seed=sd, pal=sd * 3 % 10, style=c % 3, hook=T[0], points=T[1:], clips=cl, end=e, word=w)
        elif slot == "post":
            S = [dict(t="full" if (q + c) % 2 == 0 else "phone", text=x, img=f"/fr/{cl[q]}/{[60, 120, 40, 150, 90][q]:03d}.jpg") for q, x in enumerate(T)] + [dict(t="end", end=e, img=f"/fr/{cl[4]}/160.jpg")]
            out["cards"] = [dict(kind="card", src="topic", h=1350, lang=g, seed=sd, pal=sd * 3 % 10, word=w, i=q, n=len(S), clips=cl, **s) for q, s in enumerate(S)]
        else:
            q = 1 + (c // 25 + c) % 4; out["cards"] = [dict(kind="card", src="topic", h=1920, lang=g, seed=sd, pal=sd * 3 % 10, word=w, i=0, n=1, clips=[cl[q]], t=["full", "phone"][c % 2], text=T[0], sub=T[q], img=f"/fr/{cl[q]}/{[60, 100, 130][c % 3]:03d}.jpg")]
        body = " ".join(dot(x) for x in T[1:]) if slot == "reel" else "\n".join(dot(x) for x in T[1:])
        out["caption"] = "\n\n".join([dot(T[0]), body, cta, W["wa"][g], W["demo"][g], tags("shop", g, sd)])
        return out
    i = pick(NN, c, g, {"reel": 0, "post": 18, "story": 9}[slot]); z = NN[i]; nm, idea = NI[z][L * 2], NI[z][L * 2 + 1]; hook = W["niche_hook"][g][(c * 5 + {"reel": 0, "post": 3, "story": 7}[slot]) % 12].format(n=nm); out.update(id=z); P = PAL[z]; obj = [f"/cut/{z}{q}.webp" for q in range(3)]
    if slot == "reel": out["spec"] = dict(kind="niche", lang=g, seed=sd, name=nm, idea=idea, hook=hook, obj=obj, end=e, svc=z in SVC, **P)
    elif slot == "post":
        S = [dict(t="hook", text=hook, img=obj[c % 3]), dict(t="phone", text=idea, img=obj[(c + 1) % 3]), dict(t="steps", text=W["steps_t"][g][c % 3], steps=W["steps"][g], img=obj[(c + 2) % 3]), dict(t="end", end=e, img=obj[c % 3])]
        out["cards"] = [dict(kind="card", src="niche", h=1350, lang=g, seed=sd, name=nm, i=q, n=len(S), **P, **s) for q, s in enumerate(S)]
    else: out["cards"] = [dict(kind="card", src="niche", h=1920, lang=g, seed=sd, name=nm, i=0, n=1, t="hook", text=idea, sub=W["story_sub"][g][c % 4], img=obj[c % 3], **P)]
    out["caption"] = "\n\n".join([hook, dot(idea) + " " + W["niche_body"][g][(c * 3 + sd) % 8], cta, W["wa"][g], W["concept"][g], tags("shop", g, sd, nm if " " not in nm else None)])
    return out

if __name__ == "__main__":
    import sys
    if sys.argv[1] == "table":
        for n in range(int(sys.argv[2])):
            print(n, *[f"{s}:{x['lang']}/{x['kind']}/{x['id']}" for s in OFF for x in [item(s, n)]], sep="\t")
    else: x = item(sys.argv[1], int(sys.argv[2])); print(json.dumps(x, ensure_ascii=False, indent=1))
