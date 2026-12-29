"""Музыка и звуки рекламного ролика под его метки. Сэмплы snd/ из Sonic Pi, лицензия CC0.
python3 cinemusic.py <номер> <секунд> '<метки>' out.wav"""
import sys, json, wave, subprocess, os, numpy as np
seed, T, cues, out = int(sys.argv[1]), float(sys.argv[2]), json.loads(sys.argv[3]), sys.argv[4]
R = 44100; N = int(R * T); M = N + R * 6; H = os.path.dirname(os.path.abspath(__file__)); rng = np.random.RandomState(seed); C = {}
def smp(n, rate=1.):
    if n not in C: C[n] = np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-i", f"{H}/snd/{n}.flac", "-f", "f32le", "-ac", "2", "-ar", str(R), "-"], capture_output=True, check=True).stdout, np.float32).reshape(-1, 2).astype(float)
    x = C[n]
    if rate != 1: i = np.arange(0, len(x) - 1, rate); x = np.stack([np.interp(i, np.arange(len(x)), x[:, c]) for c in (0, 1)], 1)
    return x
drums, fx, mus = (np.zeros((M, 2)) for _ in range(3))
def put(bus, x, t, g=1., p=0.):
    i = int(t * R)
    if i < 0: x = x[-i:]; i = 0
    if i >= M: return
    x = x[:M - i]
    if x.ndim == 1: x = np.stack([x, x], 1)
    bus[i:i+len(x)] += x * g * np.array([min(1, 1 - p), min(1, 1 + p)])
def flt(x, lo=None, hi=None):
    f = np.fft.rfft(x, axis=0); k = np.fft.rfftfreq(len(x), 1 / R); m = np.ones(len(k))
    if hi: m /= 1 + (k / hi) ** 4
    if lo: m *= 1 - 1 / (1 + (k / max(lo, 1)) ** 4)
    return np.fft.irfft(f * (m[:, None] if x.ndim > 1 else m), len(x), axis=0)
tt = lambda d: np.arange(int(R * d)) / R; F = lambda n: 440 * 2 ** ((n - 69) / 12)
def env(x, a=.005, r=.05): n = len(x); e = np.minimum(1, np.arange(n) / (a * R)) * np.minimum(1, (n - np.arange(n)) / (r * R)); return x * (e if x.ndim == 1 else e[:, None])
at = lambda k: [c[0] for c in cues if c[1] == k]; B = .5; t1 = at("drop")[0]; t4 = at("down")[0]; t5 = at("drop2")[0]; t6 = at("rewind")[0]; key = [0, -2, 3, 1][seed % 4]
KICK, SN = [("bd_haus", "sn_dub"), ("bd_tek", "sn_dolf")][seed // 2 % 2]
side = np.ones(M)
def kick(t, g=1.): put(drums, smp(KICK), t, .95 * g); i = int(t * R); m = int(R * .3); side[i:i+m] = np.minimum(side[i:i+m], .12 + .88 * np.linspace(0, 1, m) ** 1.6)
def groove(a, b, full=True):
    k = 0
    while a + k * B < b - .01:
        t = a + k * B; kick(t)
        if k % 2: put(drums, smp(SN), t, .75); put(drums, smp("perc_snap"), t, .5)
        put(drums, smp("hat_zild"), t + B / 2, .5, .2)
        for q in (.25, .75): put(drums, smp("hat_cab"), t + q * B, .28 + .1 * rng.rand(), -.3)
        if full and k % 4 == 3: put(drums, smp(KICK), t + .75 * B, .6)
        k += 1
def voice(f, d, cut, det=.006, n=22):
    t = tt(d); x = sum(np.sin(2 * np.pi * f * (1 + dd) * h * t + rng.rand() * 6) / h for h in range(1, n) if f * h < 12000 for dd in (-det, 0, det)); return flt(x, hi=cut) / 3
ROOT = [29, 29, 32, 27]; CH = [[53, 56, 60, 63], [53, 56, 60, 65], [56, 60, 63, 68], [51, 55, 58, 63]]; RH = [[0, .75, 1.5, 2.5, 3, 3.5], [0, .5, 1.5, 2, 2.75, 3.5]][seed % 2]
def music(a, b, cut=2600, bass=1.):
    k = 0
    while a + k * 2 < b - .01:
        t0 = a + k * 2; r = ROOT[k % 4] + key; ch = [c + key for c in CH[k % 4]]
        for s in RH:
            t = t0 + s * B
            if t < b - .05:
                x = env(sum(voice(F(c), .2, cut + 900 * (s % 1), n=16) for c in ch), .003, .06) * np.exp(-tt(.2) * 6); put(mus, np.stack([x, np.roll(x, 420)], 1), t, .13)
        for s in np.arange(0, 4, .5):
            t = t0 + s * B
            if t < b - .05:
                q = tt(.24); f = F(r + (12 if s in (1.5, 3.5) else 0)); x = np.tanh(2.2 * (np.sin(2 * np.pi * f * q) + .5 * voice(f, .24, 700, n=12))) * np.exp(-q * 4) * np.minimum(1, q / .004); put(mus, env(x), t, .42 * bass)
        k += 1
def noise(d, f0, f1, shape):  # шум с бегущим фильтром
    n = int(R * d); o = np.zeros(n); x = rng.randn(n + 4096); w = 2048; h = np.hanning(w * 2)
    for i in range(0, n - w, w):
        u = i / n; s = np.fft.rfft(x[i:i+2*w] * h); k = np.fft.rfftfreq(2 * w, 1 / R); c = f0 * (f1 / f0) ** u; y = np.fft.irfft(s / (1 + ((k - c) / (c * .55)) ** 2)); m = min(2 * w, n - i); o[i:i+m] += y[:m]
    return o / (np.abs(o).max() + 1e-9) * shape(np.linspace(0, 1, n))
# вступление: глухо и пусто
hum = flt(np.sin(2 * np.pi * 100 * tt(t1)) * .4 + rng.randn(len(tt(t1))) * .1, hi=500); put(fx, env(hum, .02, .02), 0, .06)
groove(t1, t4); music(t1, t4); groove(t5, t6, False); music(t5, t6, 3200)
# ночь: барабаны уходят, остаётся бас и пульс
k = 0
while t4 + k * B < t5 - .3: put(mus, env(np.sin(2 * np.pi * F(29 + key) * tt(.4)) * np.exp(-tt(.4) * 5)), t4 + k * B, .5); put(drums, smp("hat_cab"), t4 + (k + .5) * B, .2); k += 1
x = env(sum(voice(F(c + key), t5 - t4, 900, .008) for c in CH[0]), .1, .1); put(mus, np.stack([x, np.roll(x, 700)], 1), t4, .08)
put(fx, noise(1., 500, 9000, lambda u: u ** 3), t5 - 1., .5)
for j in range(8): put(drums, smp(SN, 1 + j * .04), t5 - .5 + j * .0625, .12 + j * .05)
for i, (t, k) in enumerate(cues):
    p = (-1) ** i * .3
    if k == "thud": put(fx, smp("perc_impact2", .9), t, .5); kick(t, .7)
    if k == "riser": put(fx, noise(1.1, 300, 8000, lambda u: u ** 2.5), t, .55)
    if k == "crack":
        for j in range(7): put(fx, smp("glitch_perc2", 1.2 + rng.rand()) if j % 2 else smp("elec_tick", .8 + rng.rand()), t + [0, .03, .07, .13, .2, .29, .36][j], .6 * (1 - j * .08), (-1) ** j * .5)
    if k == "mark":
        for j, f in enumerate((1318, 1760)): q = tt(.3); put(fx, np.sin(2 * np.pi * f * q) * np.exp(-q * 16) * np.minimum(1, q / .002), t + j * .07, .22, p)
    if k == "scan": q = tt(.9); put(fx, np.sin(2 * np.pi * (400 * q + 500 * q * q)) * np.sin(np.pi * q / .9) ** 2, t, .09); put(fx, noise(.9, 900, 6000, lambda u: np.sin(np.pi * u) ** 2), t, .25)
    if k == "type":
        for j in range(8): put(fx, smp("elec_tick", 1 + rng.rand() * .3), t + j * .06, .45, p)
    if k == "glass":  # стекло: звон десятков осколков
        for j in range(70): f = 2200 + rng.rand() * 7500; d = .08 + rng.rand() * .5; q = tt(d); a = rng.rand() ** 2 * .7; put(fx, np.sin(2 * np.pi * f * q) * np.exp(-q * (9 / d)) * (.6 + .4 * np.sin(2 * np.pi * f * 1.51 * q)), t + a, .10 * (1 - a), rng.rand() * 1.6 - .8)
        put(fx, noise(.7, 9000, 3000, lambda u: np.exp(-u * 7)), t, .5); put(fx, smp("drum_splash_hard"), t, .6)
    if k in ("drop", "drop2"): put(fx, smp("misc_cineboom"), t, .7 if k == "drop" else .45); put(fx, smp("drum_cymbal_hard"), t, .5); q = tt(1.1); put(fx, np.sin(2 * np.pi * (38 * q + 9 * (1 - np.exp(-q * 7)))) * np.exp(-q * 2.6), t, .7)
    if k == "snap": put(fx, smp("perc_swoosh", 1.5 + .15 * (i % 3)), t - .1, .5, p); put(fx, smp("elec_pop"), t, .25)
    if k == "whoosh": put(fx, smp("ambi_swoosh", 1.4), t - .12, .8); put(fx, noise(.7, 5000, 400, lambda u: np.sin(np.pi * u) ** 1.5), t - .1, .5)
    if k == "swish": put(fx, noise(.34, 1200, 6500, lambda u: np.sin(np.pi * u) ** 2), t - .17, .5, p)
    if k == "burst": put(fx, noise(.6, 700, 7000, lambda u: np.exp(-u * 4) * np.minimum(1, u * 20)), t, .6); put(fx, smp("perc_impact1"), t, .5); put(fx, smp("drum_cymbal_open"), t, .3)
    if k == "suck": 
        put(fx, noise(.6, 1000, 9000, lambda u: u ** 2), t - .1, .5)
        for j in range(12): put(fx, smp("elec_blip2", .9 + j * .06), t + .1 + j * .045, .18, (-1) ** j * .4)
    if k == "bag": put(fx, smp("perc_till"), t, .8); put(fx, smp("bd_boom"), t, .7)
    if k == "down": put(fx, smp("misc_cineboom", .8), t, .5); put(fx, smp("ambi_dark_woosh", 1.5), t, .4)
    if k == "order":
        n = sum(1 for c in cues[:i] if c[1] == "order"); put(fx, smp("perc_till", 1 + n * .06), t, .4)
        for j, z in enumerate((0, 7)): q = tt(.5); f = F(77 + key + [0, 3, 7, 10, 12][n % 5] + z); put(fx, (np.sin(2 * np.pi * f * q) + .3 * np.sin(4 * np.pi * f * q)) * np.exp(-q * 9) * np.minimum(1, q / .002), t + j * .06, .2, p)
    if k == "key": put(fx, smp("elec_tick", 1 + rng.rand() * .3), t, .7)
    if k == "send": put(fx, noise(.25, 700, 5000, lambda u: np.sin(np.pi * u)), t - .05, .4); put(fx, smp("elec_pop", 1.2), t + .05, .8); q = tt(.3); put(fx, np.sin(2 * np.pi * (600 + 900 * q) * q) * np.exp(-q * 12), t + .04, .25)
    if k == "rewind": put(fx, smp("vinyl_backspin", 1.2), t, .8)
g0 = np.ones(M); g0[int(t6 * R):] = 0; mus *= (side * g0)[:, None]; drums *= g0[:, None]
X = (drums * .8 + mus * .9 + fx * .75)[:N]; X = np.tanh(X * 1.25); X[-int(.03 * R):] *= np.linspace(1, 0, int(.03 * R))[:, None]; X *= .89 / np.abs(X).max()
w = wave.open(out, "wb"); w.setnchannels(2); w.setsampwidth(2); w.setframerate(R); w.writeframes((X * 32767).astype("<i2").tobytes()); w.close()
