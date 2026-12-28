"""Снимки вещей на вешалке → вырезанная вещь с одинаковым крючком и рельеф."""
import sys, os, json, numpy as np, cv2
from PIL import Image
sys.path.insert(0, '/home/claude'); import bi, torch
from pymatting import estimate_foreground_ml
R, O = sys.argv[1], "/home/claude/studio/store/a"; net = bi.load(dt=torch.bfloat16); info = json.load(open(O + "/info.json")); HT = 1100
TOP = {"ivory": .1, "jeans": .212}; BOT = {"beanie": .766}  # штанга, стена между плечиками и тень на стене
mk = lambda im: bi.run(net, np.asarray(im), (1024, 1536), torch.bfloat16)
for f in sorted(os.listdir(R)):
    n = f[:-5]
    if n in ('walnut', 'weave', 'hide', 'kraft'): continue
    if len(sys.argv) > 2 and n not in sys.argv[2:]: continue
    im = Image.open(f"{R}/{f}").convert("RGB"); im = im.resize((im.width * 3 // 2, im.height * 3 // 2), Image.LANCZOS); a = mk(im); I = np.asarray(im)
    C = I; a = np.clip((a - .03) / .94, 0, 1)
    q, l, st, _ = cv2.connectedComponentsWithStats((a > .4).astype(np.uint8)); keep = np.isin(l, [i for i in range(1, q) if st[i, 4] > .04 * st[1:, 4].max()]); a = a * cv2.dilate(keep.astype(np.uint8), np.ones((5, 5)))
    # штанга и крючок с фото убираются: узкие строки сверху не вещь
    wd = (a > .4).sum(1); body = np.where(wd > .05 * wd.max())[0]; a[: body[0]] = 0
    C = (np.clip(estimate_foreground_ml(C / 255., a.astype(np.float64)), 0, 1) * 255).astype(np.uint8)
    ys, xs = np.where(a > .3); a = a[ys.min():ys.max() + 1, xs.min():xs.max() + 1]; C = C[ys.min():ys.max() + 1, xs.min():xs.max() + 1]; h, w = a.shape
    hook = 104; k = (HT - hook - 6) / h; k = min(k, 940 / w); nw, nh = round(w * k), round(h * k); W = nw + 12; H = nh + hook + 6
    A = np.zeros((H, W), np.float32); X = np.zeros((H, W, 3), np.uint8); X[:] = (22, 22, 24); A[hook:hook + nh, 6:6 + nw] = cv2.resize(a, (nw, nh), interpolation=cv2.INTER_AREA); X[hook:hook + nh, 6:6 + nw] = cv2.resize(C, (nw, nh), interpolation=cv2.INTER_AREA)
    m = np.zeros((H, W), np.uint8); top = A[hook:hook + 60] > .4; cx = W // 2
    if n in ("sneakers", "boots", "loafers", "runners"):
        for sx in (.3, .7): c = int(W * sx); yy = np.where(A[:, c] > .4)[0]; cv2.line(m, (cx, 74), (c, int(yy[0]) + 8), 255, 3, cv2.LINE_AA)
    else:
        xs2 = np.where(top.any(0))[0]; cx = int((xs2.min() + xs2.max()) / 2); col = np.where(A[:, cx] > .4)[0]; y2 = int(col[0]) + 6 if len(col) else hook + 20
        if y2 > hook + 14: # открытый ворот: плечики видны внутри
            L = np.where(A[hook + 26] > .4)[0]; cv2.line(m, (cx, 74), (cx, hook + 4), 255, 5, cv2.LINE_AA); g = [x for x in range(cx, 0, -1) if A[min(H - 1, hook + 30), x] > .4][:1]; r = [x for x in range(cx, W) if A[min(H - 1, hook + 30), x] > .4][:1]
            for e in g + r: cv2.line(m, (cx, hook + 2), (e, hook + 34), 255, 7, cv2.LINE_AA)
        else: cv2.line(m, (cx, 74), (cx, y2), 255, 5, cv2.LINE_AA)
    cv2.ellipse(m, (cx - 8, 34), (21, 21), 0, -200, 66, 255, 5, cv2.LINE_AA); cv2.line(m, (cx + 1, 53), (cx, 76), 255, 5, cv2.LINE_AA)
    B = np.maximum(A, m / 255.); B[m > 0] = np.maximum(B[m > 0], 0)
    Image.fromarray(np.dstack([X, B * 255]).astype(np.uint8)).save(f"{O}/{n}.webp", quality=86, method=6, alpha_quality=90, exact=True)
    s = cv2.copyMakeBorder((cv2.resize(A, (96, 144)) > .5).astype(np.uint8), 1, 1, 1, 1, cv2.BORDER_CONSTANT); d = np.sqrt(np.clip(cv2.distanceTransform(s, cv2.DIST_L2, 5)[1:-1, 1:-1] / 13, 0, 1)); L = cv2.resize(cv2.cvtColor(X, cv2.COLOR_RGB2GRAY).astype(np.float32), (96, 144), interpolation=cv2.INTER_AREA); hp = cv2.GaussianBlur(L, (0, 0), 1.4) - cv2.GaussianBlur(L, (0, 0), 7); z = cv2.GaussianBlur(np.clip(d * .8 + hp / 255 * .35 * d, 0, 1), (0, 0), 1.6); Image.fromarray((z * 255).astype(np.uint8)).save(f"{O}/{n}-z.png")
    info[n] = round(W / H, 4); info.pop(n + "-back", None); print(n, W, H, flush=True)
info = {os.path.basename(p)[:-5]: round(Image.open(p).width / Image.open(p).height, 4) for p in sorted(__import__("glob").glob(O + "/*.webp")) if not os.path.basename(p).startswith("r-")}
json.dump(info, open(O + "/info.json", "w")); print(len(info))
