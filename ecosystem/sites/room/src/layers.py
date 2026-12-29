"""Студия владельца → три слоя: фон без зверей, пять зверей на прозрачном, стол с кружками и микрофонами. Вырезка: rembg (isnet, Apache 2.0)."""
import numpy as np, cv2, sys, os
from PIL import Image, ImageFilter
from rembg import remove, new_session
SRC, O = sys.argv[1], sys.argv[2]; im = Image.open(SRC).convert('RGB'); W, H = im.size; assert (W, H) == (1672, 941); I = np.asarray(im)
B = dict(redpanda=(5, 370, 385, 800), owl=(355, 390, 705, 800), panda=(675, 355, 1065, 800), goose=(1050, 360, 1345, 800), hog=(1325, 395, 1672, 800)); ses = new_session('isnet-general-use')
X = 4
def aa(f):
    m = np.zeros((H * X, W * X), np.uint8); f(m); return cv2.resize(m, (W, H), interpolation=cv2.INTER_AREA).astype(np.float32) / 255
P = lambda x, y: (int(x * X), int(y * X))
def props(m):
    for x0, x1, y1, cx, rx, ry in [(81, 150.5, 789, 81, 26.5, 27), (497, 562, 788, 561, 21.5, 26), (849, 915, 788, 850, 14, 24), (1164, 1230, 789, 1229, 21, 26), (1546, 1613, 789, 1612, 28, 26)]:
        cv2.rectangle(m, P(x0, 711), P(x1, y1), 255, -1); cv2.ellipse(m, P((x0 + x1) / 2, 711), P((x1 - x0) / 2, 4), 0, 0, 360, 255, -1); cv2.ellipse(m, P(cx, 748), P(rx - 3.5, ry - 3.5), 0, 0, 360, 255, 8 * X)
    for hx0, hy0, hx1, hy1, neck, bx0, bx1, sx0, sx1 in [(273, 651, 303, 693, [(296, 683), (303, 700), (308, 716), (309, 733)], 300.5, 314.5, 263, 350), (577, 663, 611, 701, [(601, 691), (612, 708), (618, 722), (619, 735)], 609, 625, 575, 656), (925.5, 655, 959, 692, [(951, 684), (961, 703), (966, 718), (967, 734)], 957.5, 973, 925, 1006), (1217, 661, 1249, 697, [(1239, 690), (1248, 708), (1252, 722), (1253, 735)], 1243.5, 1258, 1229, 1290), (1495.5, 653.5, 1526, 690, [(1517, 684), (1525, 702), (1529, 718), (1530, 734)], 1523, 1538, 1489, 1573)]:
        a, b = (hx0 + 14, hy0 + 14), (hx1 - 10, hy1 - 10); cv2.circle(m, P(*a), 14 * X, 255, -1); cv2.circle(m, P(*b), 10 * X, 255, -1); d = np.array([b[1] - a[1], a[0] - b[0]], float); d /= np.hypot(*d); cv2.fillConvexPoly(m, np.array([P(a[0] + d[0] * 14, a[1] + d[1] * 14), P(b[0] + d[0] * 10, b[1] + d[1] * 10), P(b[0] - d[0] * 10, b[1] - d[1] * 10), P(a[0] - d[0] * 14, a[1] - d[1] * 14)]), 255)
        cv2.polylines(m, [np.array([P(*q) for q in neck])], False, 255, 7 * X); cv2.rectangle(m, P(bx0, 731), P(bx1, 779), 255, -1); cv2.rectangle(m, P(sx0, 775), P(sx1, 790), 255, -1)
front = aa(props); yy = np.arange(H)[:, None]; front = np.maximum(front, np.clip((yy - 777.5) / 2, 0, 1)); hard = cv2.dilate((front > .02).astype(np.uint8), np.ones((5, 5)))
cast = np.zeros((H, W, 4), np.float32); union = np.zeros((H, W), np.uint8)
for n, (x0, y0, x1, y1) in B.items():
    m = np.asarray(remove(im.crop((x0, y0, x1, y1)), session=ses, only_mask=True)).astype(np.float32) / 255; h, w = m.shape
    if n == 'hog': m = np.where(np.arange(w)[None] < 95, np.clip(m * 2.6 - .12, 0, 1), m)
    ys = np.arange(h)[:, None] + y0; hd = hard[y0:y1, x0:x1] > 0
    s = (m > .5).astype(np.uint8)
    if n == 'redpanda': # правый бок в тени нейросеть сочла фоном: обводим сами
        cv2.fillPoly(s, [np.array([(250, 560), (285, 590), (312, 632), (325, 660), (338, 690), (352, 715), (366, 778), (60, 778), (75, 700), (120, 620)]) - (x0, y0)], 1)
    s = cv2.morphologyEx(s, cv2.MORPH_CLOSE, np.ones((9, 9))); q, lab, st, _ = cv2.connectedComponentsWithStats(s); s = (lab == 1 + np.argmax(st[1:, 4])).astype(np.uint8)
    inv = cv2.copyMakeBorder(1 - s, 1, 1, 1, 1, cv2.BORDER_CONSTANT, value=1); q, lab = cv2.connectedComponents(inv); s = 1 - (lab == lab[0, 0]).astype(np.uint8)[1:-1, 1:-1]
    core = cv2.erode(s, np.ones((7, 7))); a = np.clip((m - .3) / .5, 0, 1) * cv2.dilate(s, np.ones((7, 7))); a = np.where(core > 0, 1, a)
    if n == 'redpanda': a = np.maximum(a, cv2.GaussianBlur(s.astype(np.float32), (0, 0), 1.2) * (ys > 560))
    a = np.where(ys > 774, a[774 - y0][None], a); a = np.where(hd & (ys < 775), cv2.GaussianBlur(cv2.morphologyEx(s, cv2.MORPH_CLOSE, np.ones((25, 25))).astype(np.float32), (0, 0), 1), a)
    C = I[y0:y1, x0:x1].copy(); t = 775 - y0; C[:t] = cv2.inpaint(C[:t, :, ::-1].copy(), hd[:t].astype(np.uint8), 5, cv2.INPAINT_TELEA)[..., ::-1]
    # край шерсти без цвета фона: берём цвет из глубины
    solid = cv2.erode((a > .97).astype(np.uint8), np.ones((3, 3))); _, lb = cv2.distanceTransformWithLabels(1 - solid, cv2.DIST_L2, 5, labelType=cv2.DIST_LABEL_PIXEL); lut = np.zeros((lb.max() + 1, 3), np.uint8); lut[lb[solid > 0]] = C[solid > 0]; C = np.where((a > .97)[..., None], C, (C * .35 + lut[lb] * .65)).astype(np.float32)
    r = 773 - y0; end = min(h, 845 - y0)
    full = np.zeros((845 - y0, w, 4), np.float32); full[:h, :, :3] = C; full[:h, :, 3] = a
    for y in range(r, 845 - y0): full[y] = full[max(0, 2 * r - y)]; full[y, :, 3] = full[r - 1, :, 3]
    T = cast[y0:845, x0:x1]; al = full[..., 3:]; own = al > T[..., 3:]; T[:] = np.where(own, full, T); union[y0:845, x0:x1] |= (full[..., 3] > .02)
hole = cv2.dilate(union | (hard & (np.arange(H)[:, None] < 778).astype(np.uint8)), np.ones((19, 19))); hole[782:] = 0
half = cv2.resize(I, (W // 2, H // 2), interpolation=cv2.INTER_AREA)[..., ::-1].copy(); hb = cv2.inpaint(half, cv2.resize(hole, (W // 2, H // 2), interpolation=cv2.INTER_NEAREST), 4, cv2.INPAINT_TELEA)[..., ::-1]; hb = cv2.GaussianBlur(cv2.resize(hb.copy(), (W, H), interpolation=cv2.INTER_CUBIC), (0, 0), 3); f = cv2.GaussianBlur(hole.astype(np.float32), (0, 0), 2)[..., None]; back = I * (1 - f) + hb * f
big = lambda A, mode: Image.fromarray(np.clip(A, 0, 255).astype(np.uint8), mode).resize((2090, 1176), Image.LANCZOS)
big(back, 'RGB').filter(ImageFilter.UnsharpMask(1.4, 40, 2)).save(f'{O}/back.webp', quality=78, method=6)
c = np.dstack([cast[..., :3], cast[..., 3] * 255]); big(c, 'RGBA').filter(ImageFilter.UnsharpMask(1.4, 40, 2)).save(f'{O}/jury.webp', quality=82, method=6, alpha_quality=85)
big(np.dstack([I, front * 255]), 'RGBA').save(f'{O}/desk.webp', quality=80, method=6, alpha_quality=85)
print({k: os.path.getsize(f'{O}/{k}.webp') // 1024 for k in ('back', 'jury', 'desk')})
