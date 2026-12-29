"""Лист с жюри: каждый зверь в своей клетке с пустым полем вокруг, чтобы при наклоне край не срезался и к соседу не попадали чужие уши.
Запуск после layers.py: python3 spread.py ../assets/cast. Печатает рамки и сдвиги для puppet.js."""
import sys, json, numpy as np, cv2
from PIL import Image
D = sys.argv[1]; im = np.asarray(Image.open(f'{D}/jury.webp').convert('RGBA')).copy(); H, W = im.shape[:2]; K = W / 1672; assert W == 2090, 'лист уже разложен'
core = dict(redpanda=(60, 330, 480, 790), owl=(400, 660, 480, 790), panda=(740, 1020, 480, 790), goose=(1110, 1290, 420, 790), hog=(1390, 1640, 470, 790)); a = im[..., 3]
mark = np.zeros((H, W), np.int32); solid = cv2.erode((a > 200).astype(np.uint8), np.ones((9, 9)))
for i, (x0, x1, y0, y1) in enumerate(core.values(), 1): m = np.zeros((H, W), bool); m[int(y0 * K):int(y1 * K), int(x0 * K):int(x1 * K)] = True; mark[m & (solid > 0)] = i
mark[a < 6] = 9; mark = cv2.watershed(im[..., :3].copy(), mark); near = [cv2.distanceTransform((mark != i).astype(np.uint8), cv2.DIST_L2, 5) for i in range(1, 6)]; lab = np.argmin(near, 0) + 1
G = 90; out = []; x = G; info = {}
for i, n in enumerate(core, 1):
    m = np.where(lab == i, a, 0); xs = np.where(m.max(0) > 5)[0]; x0, x1 = xs[0], xs[-1] + 1; c = im[:, x0:x1].copy(); c[..., 3] = m[:, x0:x1]; out += [np.zeros((H, G, 4), np.uint8), c]
    info[n] = dict(box=[round((x0 - 40) / K), round((x1 + 40) / K)], off=round((x - x0) / K, 2)); x += x1 - x0 + G
S = np.hstack(out + [np.zeros((H, G, 4), np.uint8)]); Image.fromarray(S, 'RGBA').save(f'{D}/jury.webp', quality=86, method=6, alpha_quality=90); print(S.shape, round(S.shape[1] / K, 2)); print(json.dumps(info))
