"""Слияние history.json, если параллельный запуск уже записал свою версию (вместо конфликта git)."""
import json, sys


def key(x):
    return json.dumps(x, sort_keys=True, ensure_ascii=False)


def merge(a, b):
    if isinstance(a, dict) and isinstance(b, dict):
        out = dict(a)
        for k, v in b.items():
            out[k] = merge(a[k], v) if k in a else v
        return out
    if isinstance(a, list) and isinstance(b, list):
        seen, out = set(), []
        for x in a + b:
            kx = key(x)
            if kx not in seen:
                seen.add(kx)
                out.append(x)
        if out and all(isinstance(x, dict) and "at" in x for x in out):
            out.sort(key=lambda x: x["at"])
        return out
    return b  # для простых значений берём наше (более новое)


theirs, ours, dst = sys.argv[1:4]
try:
    t = json.load(open(theirs, encoding="utf-8"))
except Exception:
    t = {}
o = json.load(open(ours, encoding="utf-8"))
json.dump(merge(t, o), open(dst, "w", encoding="utf-8"), ensure_ascii=False, indent=1)
