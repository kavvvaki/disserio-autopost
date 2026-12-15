"""Фоновая музыка для Reels — генерируется кодом (lo-fi), поэтому без авторских прав.
Каждый раз немного другая: тональность, темп, аккорды."""
import random, wave
import numpy as np

SR = 44100
PROGS = [  # ступени (полутона от тоники) для 4 аккордов, минор/мажор-7
    [(0, "m7"), (8, "maj7"), (3, "maj7"), (10, "7")],     # i  VI  III VII
    [(0, "maj7"), (9, "m7"), (5, "maj7"), (7, "7")],      # I  vi  IV  V
    [(0, "m7"), (5, "m7"), (10, "7"), (3, "maj7")],       # i  iv  VII III
    [(5, "maj7"), (7, "7"), (4, "m7"), (9, "m7")],        # IV V  iii vi
]
CH = {"m7": [0, 3, 7, 10], "maj7": [0, 4, 7, 11], "7": [0, 4, 7, 10]}


def _hz(midi):
    return 440.0 * 2 ** ((midi - 69) / 12)


def _env(n, a=0.01, d=1.2):
    t = np.arange(n) / SR
    e = np.minimum(t / a, 1.0) * np.exp(-t / d)
    return e


def _keys(freq, n, rng):
    t = np.arange(n) / SR
    det = 1 + rng.uniform(-0.002, 0.002)
    s = (np.sin(2 * np.pi * freq * det * t) + 0.35 * np.sin(2 * np.pi * 2 * freq * t) * np.exp(-t * 3)
         + 0.12 * np.sin(2 * np.pi * 3 * freq * t) * np.exp(-t * 6))
    trem = 1 + 0.08 * np.sin(2 * np.pi * 4.5 * t)
    return s * trem * _env(n, 0.006, 1.6)


def _kick(n):
    t = np.arange(n) / SR
    f = 45 + 80 * np.exp(-t * 30)
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 9)


def _noise_hit(n, rng, decay, hp=True):
    x = rng.standard_normal(n)
    if hp:
        x = np.diff(np.concatenate([[0], x]))
    return x * np.exp(-np.arange(n) / SR * decay)




def generate(path, seconds, seed=None):
    rng = np.random.default_rng(seed)
    bpm = int(rng.integers(76, 92))
    beat = 60 / bpm
    bar = 4 * beat
    root = int(rng.integers(55, 62))  # тоника в районе G3–C#4
    prog = PROGS[int(rng.integers(len(PROGS)))]
    total = int(seconds * SR) + SR
    L = np.zeros(total)
    R = np.zeros(total)
    nbars = int(seconds / bar) + 2
    for b in range(nbars):
        deg, kind = prog[b % 4]
        start = int(b * bar * SR)
        if start >= total:
            break
        n = min(int(bar * SR * 1.1), total - start)
        for k, iv in enumerate(CH[kind]):
            note = root + deg + iv - (12 if deg > 6 else 0)
            v = _keys(_hz(note), n, rng) * (0.16 if k else 0.2)
            off = int(k * 0.012 * SR)  # лёгкое «арпеджио»
            m = n - off
            L[start + off:start + off + m] += v[:m] * (1 - 0.15 * (k % 2))
            R[start + off:start + off + m] += v[:m] * (0.85 + 0.15 * (k % 2))
        # бас
        for beat_i in (0, 2):
            s = start + int(beat_i * beat * SR)
            m = min(int(beat * 1.6 * SR), total - s)
            if m > 0:
                t = np.arange(m) / SR
                bass = np.sin(2 * np.pi * _hz(root + deg - 24 + (12 if deg > 6 else 0)) * t) * _env(m, 0.01, 0.6) * 0.35
                L[s:s + m] += bass
                R[s:s + m] += bass
        # ударные
        for i in range(8):
            s = start + int((i * beat / 2 + (0.03 if i % 2 else 0)) * SR)  # свинг
            if s >= total:
                break
            if i in (0, 5):
                m = min(int(0.4 * SR), total - s)
                k = _kick(m) * 0.55
                L[s:s + m] += k
                R[s:s + m] += k
            if i in (2, 6):
                m = min(int(0.25 * SR), total - s)
                sn = _noise_hit(m, rng, 18) * 0.12
                L[s:s + m] += sn
                R[s:s + m] += sn * 0.9
            m = min(int(0.06 * SR), total - s)
            hh = _noise_hit(m, rng, 90) * (0.03 if i % 2 else 0.02)
            L[s:s + m] += hh * 0.8
            R[s:s + m] += hh
    crackle = (rng.random(total) > 0.99985) * rng.uniform(-0.12, 0.12, total)
    L += crackle
    R += crackle
    # мягкий «тёплый» звук: срезаем верха (векторно, через свёртку экспоненты)
    k = np.exp(-np.arange(32) / 3.0)
    k /= k.sum()
    L = np.convolve(L, k, mode="same")
    R = np.convolve(R, k, mode="same")
    st = np.stack([L, R], axis=1)[: int(seconds * SR)]
    st /= max(1e-6, np.abs(st).max()) / 0.8
    fade = int(1.5 * SR)
    st[:int(0.8 * SR)] *= np.linspace(0, 1, int(0.8 * SR))[:, None]
    st[-fade:] *= np.linspace(1, 0, fade)[:, None]
    pcm = (st * 32767).astype("<i2")
    with wave.open(path, "wb") as w:
        w.setnchannels(2)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes(pcm.tobytes())
    return path


if __name__ == "__main__":
    import sys
    generate(sys.argv[1] if len(sys.argv) > 1 else "music.wav", 20, seed=1)
