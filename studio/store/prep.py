"""Снимки → вырезанные вещи, рельеф и улицы для страницы."""
import os, sys, json, numpy as np, cv2
from PIL import Image, ImageFilter
from rembg import remove, new_session
R, O = sys.argv[1], "store/a"; ses = new_session("isnet-general-use"); info = json.load(open(O + "/info.json")) if os.path.exists(O + "/info.json") else {}
def cut(src, name, H, pad=.02, q=84, person=False):
    im = Image.open(f"{R}/{src}.webp").convert("RGB"); a = np.asarray(remove(im, session=ses, only_mask=True)).astype(np.float32) / 255; I = np.asarray(im).astype(np.float32)
    # фон ровный: уточняем край по отличию от него, чтобы крючок и бретели не пропали
    bg = np.median(np.concatenate([I[:12].reshape(-1, 3), I[:, :12].reshape(-1, 3), I[:, -12:].reshape(-1, 3)]), 0); d = np.abs(I - cv2.GaussianBlur(I, (0, 0), 60) * 0 - bg).max(2)
    if not person: top = a.copy(); ys = np.where(a.max(1) > .5)[0][0]; zone = np.zeros_like(a); cx = I.shape[1] // 2; zone[: ys + 90, cx - 90: cx + 90] = 1; a = np.maximum(a, zone * np.clip((d - 70) / 40, 0, 1))
    if name in ('coat', 'coat-back'):
        m = np.zeros(a.shape, np.uint8); hx = 415; a[:86] = 0; cv2.ellipse(m, (hx, 46), (19, 19), 0, -200, 62, 255, 5, cv2.LINE_AA); cv2.line(m, (hx + 9, 62), (hx, 74), 255, 5, cv2.LINE_AA); cv2.line(m, (hx, 74), (hx, 118), 255, 5, cv2.LINE_AA); k = m.astype(np.float32) / 255; a = np.maximum(a, k); I = np.where((k > 0)[..., None], np.float32([22, 22, 24]), I)
    if name.startswith('tank'):
        r0 = np.where((a > .5).sum(1) > 14)[0]; y1 = r0[0] + int((r0[-1] - r0[0]) * .2); s = (a > .5).astype(np.uint8); s[:y1] = 0; s = cv2.morphologyEx(cv2.copyMakeBorder(s, 60, 60, 60, 60, cv2.BORDER_CONSTANT), cv2.MORPH_CLOSE, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (3, 61)))[60:-60, 60:-60]; a = np.maximum(a, cv2.GaussianBlur(s.astype(np.float32), (0, 0), .8))
    if name.split('-')[0] in ('dress',): a *= np.clip((d - 12) / 18, 0, 1)
    a = np.clip((a - .12) / .76, 0, 1); q2, lab, st, _ = cv2.connectedComponentsWithStats((a > .3).astype(np.uint8)); keep = np.isin(lab, [i for i in range(1, q2) if st[i, 4] > 250]); a *= cv2.dilate(keep.astype(np.uint8), np.ones((3, 3)))
    rows = np.where((a > .35).sum(1) >= (1 if person else 14))[0]; a[: max(0, rows[0] - 3)] = 0; ys, xs = np.where(a > .2); y0, y1, x0, x1 = max(0, ys.min() - 6), min(a.shape[0], ys.max() + 7), max(0, xs.min() - 6), min(a.shape[1], xs.max() + 7); a = a[y0:y1, x0:x1]; C = I[y0:y1, x0:x1]
    solid = cv2.erode((a > .96).astype(np.uint8), np.ones((3, 3))); _, lb = cv2.distanceTransformWithLabels(1 - solid, cv2.DIST_L2, 5, labelType=cv2.DIST_LABEL_PIXEL); lut = np.zeros((lb.max() + 1, 3), np.float32); lut[lb[solid > 0]] = C[solid > 0]; C = np.where((a > .96)[..., None], C, lut[lb])
    h = H; w = round(a.shape[1] * H / a.shape[0]); rgba = Image.fromarray(np.dstack([C, a * 255]).astype(np.uint8), "RGBA").resize((w, h), Image.LANCZOS); rgba.save(f"{O}/{name}.webp", quality=q, method=6, alpha_quality=90, exact=True)
    m = (cv2.resize(a, (96, 144)) > .5).astype(np.uint8); m = cv2.copyMakeBorder(m, 1, 1, 1, 1, cv2.BORDER_CONSTANT); dt = cv2.distanceTransform(m, cv2.DIST_L2, 5)[1:-1, 1:-1]; dt = np.sqrt(np.clip(dt / (13 if not person else 9), 0, 1)); L = cv2.resize(cv2.cvtColor(C.astype(np.uint8), cv2.COLOR_RGB2GRAY).astype(np.float32), (96, 144), interpolation=cv2.INTER_AREA); hp = cv2.GaussianBlur(L, (0, 0), 1.4) - cv2.GaussianBlur(L, (0, 0), 7); z = cv2.GaussianBlur(np.clip(dt * .8 + hp / 255 * .35 * dt, 0, 1), (0, 0), 1.6); Image.fromarray((z * 255).astype(np.uint8)).save(f"{O}/{name}-z.png")
    info[name] = round(w / h, 4); print(name, w, h)
NEW = lambda n: n.replace('coatz', 'coat')
for f in sorted(os.listdir(f"{R}/g")) if os.path.isdir(f"{R}/g") else []:
    n = f[:-5]
    if n in ('coat', 'coat-back') and os.path.exists(f"{R}/g/coatz.webp"): continue
    os.path.exists(f"{O}/{NEW(n)}.webp") or cut("g/" + n, NEW(n), 1100)
for f in sorted(os.listdir(f"{R}/m")) if os.path.isdir(f"{R}/m") else []: n = f[:-5]; n[-1].isdigit() or os.path.exists(f"{O}/m-{n}.webp") or cut("m/" + n, "m-" + n, 1300, person=True)
for f in sorted(os.listdir(f"{R}/s")) if os.path.isdir(f"{R}/s") else []: Image.open(f"{R}/s/{f}").convert("RGB").resize((1536, 1024), Image.LANCZOS).save(f"{O}/s-{f}", quality=76, method=6)
for f in sorted(os.listdir(f"{R}/o")) if os.path.isdir(f"{R}/o") else []:
    if f == "bag.webp": cut("o/bag", "bag", 700)
    else: Image.open(f"{R}/o/{f}").convert("RGB").resize((640, 640)).save(f"{O}/o-{f}", quality=78)
json.dump(info, open(O + "/info.json", "w"))
