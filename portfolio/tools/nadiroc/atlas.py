# Packs the rock scans into one grey atlas (light on the left, height on the right, one stone per row): python3 tools/nadiroc/atlas.py <folder with scans> <folder with photos>
import sys, numpy as np
from PIL import Image, ImageFilter
T, P = sys.argv[1:3]; N = 512
def flat(a, r):  # remove slow changes of light so that the tile does not show
    b = np.tile(a, (3, 3)); m = np.asarray(Image.fromarray(b.astype('uint8')).filter(ImageFilter.GaussianBlur(r)), float)[a.shape[0]:2 * a.shape[0], a.shape[1]:2 * a.shape[1]]; return a - m
def norm(a, s): a = a - a.mean(); a = a / (a.std() + 1e-6) * s + 128; return np.clip(a, 0, 255).astype('uint8')
def grey(p): return np.asarray(Image.open(p).convert('L').resize((N, N), Image.LANCZOS), float)
rows = []
for n in ['Rock022', 'rock_face', 'Rock059', 'Rock035']: rows.append((norm(flat(grey(f'{T}/{n}-Color.jpg'), 90) + flat(grey(f'{T}/{n}-Displacement.jpg'), 60) * .25, 44), norm(flat(grey(f'{T}/{n}-Displacement.jpg'), 70), 46)))
i = Image.open(f'{P}/2572757.jpg').convert('L').resize((N + 128, N + 128), Image.LANCZOS); a = np.asarray(i, float); w = np.linspace(0, 1, 128)
a[:, :128] = a[:, :128] * w + a[:, N:] * (1 - w); a = a[:, :N]; a[:128] = a[:128] * w[:, None] + a[N:] * (1 - w[:, None]); a = a[:N]; f = flat(a, 60); rows.append((norm(f, 46), norm(f, 24)))
rows.append((norm(flat(grey(f'{T}/rock_06-Color.jpg'), 80), 42), norm(flat(grey(f'{T}/rock_06-Displacement.jpg'), 70), 44)))
Image.fromarray(np.vstack([np.hstack(r) for r in rows])).save('sites/nadiroc/data/rock.webp', quality=74, method=6)
