# Meadow without its white sky for the first stop: python3 tools/nadiroc/land.py <picture>   (drawn with FLUX.2 klein, Apache 2.0, tools/imagegen)
import sys, numpy as np
from PIL import Image, ImageFilter
from collections import deque
i = Image.open(sys.argv[1]).convert('RGB').crop((0, 52, 1536, 552)); a = np.asarray(i).astype(int); H, W, _ = a.shape; w = a.min(2) > 236; seen = np.zeros((H, W), bool); q = deque((0, x) for x in range(W) if w[0, x])
for y, x in q: seen[y, x] = True
while q:
    y, x = q.popleft()
    for dy, dx in ((1, 0), (-1, 0), (0, 1), (0, -1)):
        v, u = y + dy, x + dx
        if 0 <= v < H and 0 <= u < W and w[v, u] and not seen[v, u]: seen[v, u] = True; q.append((v, u))
# small white holes between the needles of the trees
al = Image.fromarray(np.where(seen, 0, 255).astype('uint8')).filter(ImageFilter.MinFilter(3)).filter(ImageFilter.GaussianBlur(.8)); A = np.asarray(al).astype(float)
hole = (a.min(2) > 228) & (np.arange(H)[:, None] < 268) & (np.asarray(Image.fromarray((a.max(2)).astype('uint8')).filter(ImageFilter.MinFilter(9))) < 90); A[hole] = 0
rng = np.random.default_rng(4); e = np.interp(np.arange(W), np.arange(0, W + 6, 6), rng.uniform(1, 13, W // 6 + 1)); yy = np.arange(H)[:, None]; A *= np.clip((H - e - yy) / 4, 0, 1)
g = a @ [.3, .59, .11]; a = g[..., None] + (a - g[..., None]) * .72; o = np.dstack([np.clip(a * [.97, .93, .86], 0, 255), A]).astype('uint8'); Image.fromarray(o, 'RGBA').save('sites/nadiroc/data/land.webp', quality=82, method=6); print(o.shape)
