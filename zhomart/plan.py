"""Бесконечный план: по номеру n отдаёт рилс, карусель или историю. Один и тот же n всегда даёт одно и то же, конца у списка нет.

Язык меняется по неделям: неделя русская, неделя казахская, неделя английская. Внутри недели рилс, карусель и истории на одном языке.
Рилс и карусель каждый день на разные темы: если рилс про сайты будущего, карусель про Textavera, и наоборот.
У каждого языка своя очередь, поэтому каждая функция Textavera, тема и ниша выходит на всех трёх языках.
Когда список пройден, он идёт по новому кругу с другим крючком, призывом, цветом и порядком кадров.
"""
import json, os, random
H = os.path.dirname(os.path.abspath(__file__)); J = lambda f: json.load(open(f"{H}/{f}", encoding="utf-8")); LG = ["ru", "kk", "en"]
W, TX, DOC, PAL = J("words.json"), J("tx.json"), J("docs.json"), J("palettes.json")
rd = lambda f: [l.rstrip("\n") for l in open(f"{H}/{f}", encoding="utf-8") if l.strip()]
HK = {l.split("|")[0]: l.split("|")[1:] for l in rd("tx_hooks.txt")}; NI = {l.split("|")[0]: l.split("|")[1:] for l in rd("niche_ideas.txt")}
TP = {g: [l.split("|")[1:] for l in rd("topics.txt") if l.startswith(g + "|")] for g in LG}; TC = [l.split(",") for l in rd("topic_clips.txt")]
CN = {g: [l.split("|")[1:] for l in rd("cine.txt") if l.startswith(g + "|")] for g in LG}
# рекламный монтаж: образ, место, погода на каждый удар; слово занимает 1, 1, 2, 1 и 3 доли
CUT = [([20, 36, 2, 24, 3, 18, 41, 21, 12, 17], "hot frost cool blossom cold sea frost plaza cool plaza", "- snow leaf petal rain - snow - leaf -", [7, 8, 41], "blossom hot frost", "petal - snow", "#ff3d16", "#e4ff3a", [11, 5, 4, 10, 25, 26, 6, 9, 14, 16, 28, 1]),
       ([41, 3, 27, 24, 7, 18, 10, 21, 15, 22], "frost cold cool cool blossom sea sea sea villa villa", "snow rain leaf leaf petal - - - - -", [36, 12, 20], "snowpark park hot", "snow leaf -", "#1b2cff", "#ffd400", [4, 26, 5, 7, 11, 31, 34, 14, 1, 10, 6, 28]),
       ([5, 20, 8, 28, 17, 19, 31, 43, 24, 25], "night villa hotel night plaza cool park hot blossom night", "- - - - - leaf leaf - petal -", [24, 5, 39], "blossom night snowpark", "petal - snow", "#7a3cff", "#c8ff3d", [36, 18, 28, 19, 11, 40, 25, 7, 4, 10, 16, 5]),
       ([21, 36, 23, 13, 26, 41, 15, 12, 38, 20], "sea snowpark sea plaza night frost villa park frost hot", "- snow - - - snow - leaf snow -", [21, 2, 37], "sea park snowpark", "- leaf snow", "#e0115f", "#7dfcff", [14, 26, 16, 6, 5, 38, 11, 9, 4, 1, 25, 10]),
       ([11, 27, 6, 22, 40, 24, 3, 18, 35, 28], "plaza park blossom villa plaza blossom cold sea snowpark hotel", "- leaf petal - - petal rain - snow -", [16, 41, 8], "villa frost hot", "- snow -", "#00875a", "#ffb3ec", [3, 24, 10, 7, 26, 5, 22, 9, 11, 4, 1, 40])]
def cine(g, k):
    h, mo, l1, l2, l3, l4, l5, key = CN[g][k]; G, sc, fx, sg, ss, sf, c1, c2, it = CUT[k]; sc, fx, ss, sf = sc.split(), fx.split(), ss.split(), sf.split(); w = mo.split(); at = [0, 1, 2, 3, 4, 5, 5.5, 6, 6.5, 7]; wd = [w[0], w[1], w[2], w[2], w[3]] + [w[4]] * 5; f = lambda x: None if x == "-" else x
    return dict(kind="cine", lang=g, seed=k * 3 + LG.index(g) + 5, music=k, hook=h, cuts=[[G[i], sc[i], f(fx[i]), at[i], wd[i]] for i in range(10)], swipes=[[sg[i], ss[i], f(sf[i])] for i in range(3)], night=[[3, "cold", "rain"], [5, "night", None], [28, "hotel", None], [3, "cold", "rain"], [25, "night", None]][k], items=it, l1=l1, l2=l2, l3=l3, l4=l4, l5=l5, orders=[126000, 73000, 199000, 150500, 87000], key=key, c1=c1, c2=c2)
_o = random.Random(11); FN = sorted(TX); _o.shuffle(FN); FN.remove("merge-pdf"); FN.insert(0, "merge-pdf"); NN = sorted(z for z in NI if z in PAL); _o.shuffle(NN)
for _z in ("phones", "construction", "appliances", "flowers", "coffee"):  # с этого начинаем
    if _z in NN: NN.remove(_z); NN.insert(0, _z)
MIX = ["topic", "niche", "topic", "niche", "niche"]
SVC = {"realty", "dental", "fitness", "travel", "yacht", "cars", "restaurant", "construction", "barber", "beauty", "wedding", "hotel", "school", "logistics"}  # здесь выбирают и записываются, пакет не нужен
OFF = {"reel": 0, "post": 1, "story": 2}; DAILY = {"reel": 1, "post": 1, "story": 3}  # историй три в день

def kind(slot, n):
    store = n % 2 == (0 if slot == "reel" else 1)
    if not store: return "tx"
    j = n // 2
    return ("niche", "topic", "niche")[j % 3] if slot == "story" else MIX[(j + (2 if slot == "post" else 0)) % 5]
# первый рилс выходит один, карусель и истории начинаются на следующий день, отсюда +1
lang = lambda slot, n: LG[(n // DAILY[slot] + (slot != "reel")) // 7 % 3]
_run = {}
def count(slot, n):
    """Сколько раз до n уже выходил этот вид на этом языке, и какой вид у n на самом деле."""
    st = _run.setdefault(slot, ([], {}))
    while len(st[0]) <= n:
        m = len(st[0]); k, g = kind(slot, m), lang(slot, m)
        if slot == "reel" and k == "topic" and st[1].get((k, g), 0) >= len(CN[g]): k = "niche"
        st[0].append((k, st[1].get((k, g), 0))); st[1][(k, g)] = st[0][-1][1] + 1
    return st[0][n]
def pick(lst, c, g, shift): m = len(lst); return (c + shift + LG.index(g) * (m // 3)) % m
low = lambda s: s[:1].lower() + s[1:]
dot = lambda s: s if s[-1] in ".?!…" else s + "."
def tags(k, g, n, extra=None):
    t = W["tags"][k][g]; r = [t[(n + i * 3) % len(t)] for i in range(4)]; r = list(dict.fromkeys(r))
    if k == "shop": r[2:] = [W["app_tag"][g][n % 2]] + r[2:3]  # сайты и приложения всегда вместе
    if extra: r = [extra] + r[:4]
    return " ".join("#" + x.replace(" ", "").replace("-", "").lower() for x in r)

def item(slot, n, force=None):
    (k, c), g = count(slot, n), lang(slot, n); k, c = (force, c + 24) if force else (k, c); L = LG.index(g); sd = n * 3 + OFF[slot]; out = dict(slot=slot, n=n, kind=k, lang=g)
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
            # каждый новый круг по функциям показывает её иначе: факты по два, оба крючка, работа на листе
            p = t["p"]; hk = [HK[f][L * 2], HK[f][L * 2 + 1]]; forms = [dict(t="facts", text=t["t"], facts=p[q:q + 2] or [["", t["lead"]]]) for q in range(0, max(1, len(p)), 2)]
            forms[1:1] = [dict(t="hook", text=hk[0]), dict(t="hook", text=hk[1])]; forms.append(dict(t="mark", k=0, text=t["t"])); forms.append(dict(t="facts", text=hk[0], facts=[["", t["lead"]]])); forms.append(dict(t="facts", text=hk[1], facts=p[:1] or [["", t["lead"]]]))
            out["cards"] = [dict(base, kind="card", h=1920, i=0, n=1, **forms[c // len(FN) % len(forms)])]
        fl = t["p"][(c // len(FN)) % max(1, len(t["p"])):][:3] if t["p"] else []
        out["caption"] = "\n\n".join(x for x in [dot(hook), t["lead"], "\n".join(f"{a}: {low(b) if b[0].isalpha() and not b[:2].isupper() else b}" for a, b in fl), W["tx_cta"][g][(sd + c) % 6], W["tx_soft"][g] if sd % 3 == 0 else "", tags("tx", g, sd)] if x)
        return out
    e = W["end"][g][(c + n) % 5]; cta = W["cta"][g][(c * 3 + sd) % 10]
    if k == "topic":
        i = pick(TP[g], c if slot != "story" else c, g, {"reel": 0, "post": 12, "story": 6}[slot]); T = TP[g][i]; cl = [f"{g}-{x}" for x in TC[i]]; w = W["word"][g][sd % 3]; out.update(id=f"t{i}")
        if slot == "reel" and c < len(CN[g]):  # ролик собран заранее: исходные фото магазина в открытый репозиторий не кладём
            C = CN[g][c]; out.update(id=f"cine{c}", spec=cine(g, c), file=f"reels/cine-{g}-{c}.mp4")
            out["caption"] = "\n\n".join([dot(C[0]) + " " + W["cine_cap"][g][c], W["wa2"][g], W["demo"][g], tags("shop", g, sd)]); return out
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
    if slot == "reel":
        out["spec"] = dict(kind="niche", lang=g, seed=sd, name=nm, idea=idea, hook=hook, obj=obj, end=e, svc=z in SVC, **P); q = [0, 2, 3, 4][(c + n) % 4]; q = 2 + c % 2 if z in SVC else q; _, mo, _, l2, l3, l4, l5, key = CN[g][q]; w = mo.split(); at = [0, 1, 2, 3, 4, 5, 5.5, 6, 6.5, 7]; wd = [w[0], w[1], w[2], w[2], w[3]] + [w[4]] * 5; o = c % 3
        out["spec"].update(kind="cine", music=n, cuts=[[(j + o) % 3, (j + o) % 3, ["petal", None, "leaf", None][(j + c) % 4] if P["ink"] != "#fff8ee" else ["snow", None][j % 2], at[j], wd[j]] for j in range(10)], swipes=[[(j + o) % 3, (j + o) % 3, None] for j in range(3)], night=[o, o, "snow"], items=[(j + o) % 3 for j in range(12)], l1=idea, l2=W["pick" if z in SVC else "bag2"][g][c % 3], l3=l3, l4=l4, l5=l5, orders=[1, 2, 3, 4, 5], key=key, c1=P["ac"], c2=["#e4ff3a", "#ffd400", "#7dfcff"][n % 3], concept=W["concept1"][g])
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
