"""Своя музыка под ролик: python3 music.py <номер> <секунд> '<метки>' out.wav. Номер задаёт темп, лад, рисунок и тембр."""
import sys, json, wave, numpy as np
seed, T, cues, out = int(sys.argv[1]), float(sys.argv[2]), json.loads(sys.argv[3]), sys.argv[4]
R = 44100; N = int(R * T); M = N + R * 4; L = np.zeros(M); Rr = np.zeros(M); rng = np.random.RandomState(100 + seed)
STY = seed % 4; BPM = [118, 100, 126, 92][STY] + (seed // 4 % 4) * 2; b = 60 / BPM; bar = 4 * b; key = (seed * 5) % 12 - 6
PR = [[[0, 3, 7, 10, 14], [-4, 0, 3, 7, 10], [3, 7, 10, 14, 15], [-2, 2, 5, 8, 12]], [[0, 4, 7, 11, 14], [-3, 0, 4, 7, 11], [5, 9, 12, 16, 19], [-5, -1, 2, 5, 9]], [[0, 3, 7, 10, 12], [5, 8, 12, 15, 17], [-4, 0, 3, 8, 10], [-5, -1, 2, 7, 10]], [[0, 4, 7, 9, 14], [-5, 2, 7, 11, 14], [-3, 0, 4, 7, 12], [5, 9, 12, 14, 19]]][(seed // 3) % 4]
F = lambda n: 440 * 2 ** ((n - 69) / 12); tt = lambda d: np.arange(int(R * d)) / R
def put(x, t, g=1, p=0):
    i = int(t * R)
    if i < 0 or i >= M - len(x): return
    L[i:i+len(x)] += x * g * np.cos((p + 1) * np.pi / 4) * 1.2; Rr[i:i+len(x)] += x * g * np.sin((p + 1) * np.pi / 4) * 1.2
def hp(x, a=.9): y = np.zeros_like(x); y[1:] = x[1:] - a * x[:-1]; return y
def lp(x, fc): f = np.fft.rfft(x); k = np.fft.rfftfreq(len(x), 1 / R); return np.fft.irfft(f / (1 + (k / fc) ** 4), len(x))
def kick(): t = tt(.34); f = 46 + 110 * np.exp(-t * 34); return np.sin(2 * np.pi * np.cumsum(f) / R) * np.exp(-t * 9) + hp(rng.randn(len(t))) * np.exp(-t * 420) * .25
def clap(): t = tt(.24); n = lp(hp(rng.randn(len(t)), .97), 6500); return n * (np.exp(-t * 24) + sum(np.exp(-np.abs(t - d) * 600) * .6 for d in (0., .011, .022))) * .5
def hat(d=.05): t = tt(d); return hp(hp(rng.randn(len(t)))) * np.exp(-t * (3.2 / d)) * .16
def saw(f, t, n=13): return sum(np.sin(2 * np.pi * f * k * t + rng.rand() * 6) / k for k in range(1, n))
def pad(ch, d, fc): t = tt(d); x = sum(saw(F(n) * (1 + c), t) for n in ch for c in (-.0035, .0035)); return lp(x, fc) * np.minimum(1, t / .02) * np.minimum(1, (d - t) / .05)
end = next((c[0] for c in cues[::-1] if c[1] == 'hit'), T - 3); drop = b * 4
kp = [[0, 1, 2, 3], [0, 1.5, 2.75], [0, 1, 2, 3], [0, 2.5]][STY]; cp = [[1, 3], [1, 3], [1, 3], [2]][STY]; hs = [.5, .25, .5, .5][STY]
side = np.ones(M); P = np.zeros(M); Bs = np.zeros(M); nb = int(T / bar) + 2
for k in range(nb):
    t0 = k * bar; ch = [57 + key + x for x in PR[k % 4]]; bn = 33 + key + PR[k % 4][0]; bn += 12 if bn < 28 else 0; on = t0 >= drop - .01; last = t0 >= end - .3 * bar
    if on:
        for q in kp:
            if t0 + q * b < end + .1: put(kick(), t0 + q * b, .95); i = int((t0 + q * b) * R); m = int(R * .26); side[i:i+m] = np.minimum(side[i:i+m], .22 + .78 * np.linspace(0, 1, m) ** 1.4)
        for q in cp:
            if t0 + q * b < end: put(clap(), t0 + q * b, .6)
        for q in np.arange(0, 4, hs):
            if t0 + q * b < end and rng.rand() < .9: put(hat(.09 if q % 1 == .5 else .035), t0 + q * b, 1. if q % 1 == .5 else .6, (-1) ** int(q * 4) * .25)
    fc = 700 if not on else 1500 if last else 2300
    if not on or last or STY == 3:
        x = pad(ch, bar * 1.04, fc) * (.5 if STY != 3 else .42); i = int(t0 * R); P[i:i+len(x)] += x[:max(0, M - i)]
    if on and not last:
        for s in [(0, 1.5, 3, 5, 6.5), (0, 3, 6), (1, 3, 5, 7), (0, 4)][STY]: x = pad(ch, .28 if STY != 1 else .45, fc + rng.rand() * 500); i = int((t0 + s * b / 2) * R); P[i:i+len(x)] += x[:max(0, M - i)]
        for s in [(0, 1, 3, 4, 5.5, 7), (0, 3, 5.5), (0, 1, 2, 3, 4, 5, 6, 7), (0, 5)][STY]:
            t = tt(.23 if STY != 3 else .6); f = F(bn + (12 if s in (3, 7) and STY != 3 else 0)); x = (np.sin(2 * np.pi * f * t) + .35 * np.sign(np.sin(2 * np.pi * f * t))) * np.exp(-t * (5 if STY != 3 else 2.4)) * np.minimum(1, t / .004); i = int((t0 + s * b / 2) * R); Bs[i:i+len(x)] += lp(x, 700)
        for s in range(8):  # мелодия
            if rng.rand() < [.5, .42, .6, .36][STY]:
                n = ch[int(rng.randint(5))] + 12; t = tt(.7); f = F(n); h = [2.76, 2, 3, 4][STY]; x = (np.sin(2 * np.pi * f * t) + .4 * np.sin(2 * np.pi * f * h * t) * np.exp(-t * 12)) * np.exp(-t * 5.5) * np.minimum(1, t / .003)
                for e, g in ((0, .15), (.75 * b, .06), (1.5 * b, .03)): put(x, t0 + s * b / 2 + e, g, (-1) ** s * .45)
L += (P * .034 * side) + (Bs * .30 * side); Rr += (np.roll(P, int(.011 * R)) * .034 * side) + (Bs * .30 * side)
def whoosh(d=.42): t = tt(d); n = rng.randn(len(t)); return (lp(n, 1600) * (1 - t / d) + hp(lp(n, 7000)) * (t / d)) * np.sin(np.pi * t / d) ** 2
for i, (t, k) in enumerate(cues):
    p = (-1) ** i * .3
    if k in ('whoosh', 'cut'): put(whoosh(), t - .16, .34, p)
    if k == 'hit': q = tt(1.6); put(np.sin(2 * np.pi * (36 + 30 * np.exp(-q * 6)) * q) * np.exp(-q * 2.6), t, .62); put(whoosh(.5), max(0, t - .3), .36)
    if k == 'scan': q = tt(1.); put(np.sin(2 * np.pi * (500 * q + 450 * q * q)) * np.sin(np.pi * q) ** 2, t, .05)
    if k == 'mark':
        for j, f in enumerate((1318, 1760)): q = tt(.3); put(np.sin(2 * np.pi * f * q) * np.exp(-q * 16) * np.minimum(1, q / .002), t + j * .07, .13, p)
    if k == 'type':
        for j in range(9): q = tt(.03); put(hp(rng.randn(len(q))) * np.exp(-q * 160), t + j * .055 + rng.rand() * .02, .16, p)
    if k == 'drop': q = tt(.16); put(np.sin(2 * np.pi * (190 - 500 * q) * q) * np.exp(-q * 26) + hp(rng.randn(len(q))) * np.exp(-q * 60) * .25, t, .6)
X = np.stack([L, Rr])[:, :N]; f = int(R * .9); X[:, -f:] *= np.linspace(1, 0, f) ** 1.3; X = np.tanh(X * 1.05); X *= .84 / np.abs(X).max()
w = wave.open(out, 'wb'); w.setnchannels(2); w.setsampwidth(2); w.setframerate(R); w.writeframes((X.T * 32767).astype('<i2').tobytes()); w.close()
