"""Сборщик данных для панели владельца: статус единиц, последние запуски GitHub Actions, число страниц сайта.
Пишет ecosystem/admin/data.json. Деньги, оплаты и посетители подключатся позже (S6: платежи, Cloudflare Analytics, PostHog)."""
import json, os, subprocess, datetime
ROOT = os.path.dirname(os.path.abspath(__file__)); EC = os.path.dirname(ROOT)
def sh(*a):
    try: return subprocess.run(a, capture_output=True, text=True, timeout=60).stdout
    except Exception: return ""
runs = []
raw = sh("gh", "run", "list", "--limit", "20", "--json", "name,status,conclusion,createdAt")
try: runs = json.loads(raw)
except Exception: pass
units = json.load(open(os.path.join(EC, "units.json"), encoding="utf-8"))
out = dict(updated=datetime.datetime.utcnow().isoformat() + "Z", units=[{k: u[k] for k in ("host", "name", "state")} for u in units], runs=runs,
           autopost_paused=os.path.exists(os.path.join(os.path.dirname(EC), "AUTOPOST_PAUSED")),
           money=None, visitors=None, note="Оплаты, посетители и расходы появятся после подключения источников (null = нет данных, не ноль).")
json.dump(out, open(os.path.join(ROOT, "data.json"), "w", encoding="utf-8"), ensure_ascii=False, indent=1)
print("units", len(units), "runs", len(runs))
