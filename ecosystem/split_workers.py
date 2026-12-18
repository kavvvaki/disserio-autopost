"""Конфигурации отдельных Worker «только статика» для каждого из 26 сайтов (решение D-P0-7, этап миграции).

Зачем: сейчас все поддомены обслуживает один Worker disserio-units с run_worker_first: true — каждый запрос
запускает код (лимит Workers Free — 100 000 запросов/сутки на аккаунт) и сбой одного Worker роняет все 26 сайтов.
У Worker без кода (только assets) запросы к статике бесплатны и не считаются запросами Worker, а сайты изолированы.

Маршрут каждого — `<host>/*` (точнее, чем общий `*.disserio.com/*`, поэтому выигрывает его; DNS не меняется).
Откат: удалить маршрут `<host>/*` (или Worker du-<id>) — запросы снова пойдут в disserio-units.
Запуск: python3 ecosystem/split_workers.py → ecosystem/dist-workers/<host>/wrangler.jsonc (+ проверка).
Публикация — только workflow deploy-units-split.yml вручную, после согласия владельца (OWNER_ACTIONS)."""
import json, os, sys
ROOT = os.path.dirname(os.path.abspath(__file__))
DIST = os.path.join(ROOT, "dist"); OUT = os.path.join(ROOT, "dist-workers")
SKIP = {"portal", "soavtor", "id", "pay", "admin", "status"}


def configs():
    units = json.load(open(os.path.join(ROOT, "units.json"), encoding="utf-8"))
    for u in units:
        if u["id"] in SKIP or u["state"] not in ("staging", "live"): continue
        yield u["host"], {
            "name": "du-" + u["id"].replace("tools-", ""),
            "compatibility_date": "2026-12-01",
            "assets": {"directory": f"../../dist/{u['host']}", "html_handling": "auto-trailing-slash", "not_found_handling": "404-page"},
            "routes": [{"pattern": f"{u['host']}/*", "zone_name": "disserio.com"}],
            "workers_dev": False,
        }


def main():
    errs = []; n = 0
    for host, cfg in configs():
        d = os.path.join(DIST, host)
        for f in ("index.html", "404.html", "_headers", "favicon.svg"):
            if not os.path.exists(os.path.join(d, f)): errs.append(f"{host}: нет {f} (сначала build_units.py)")
        if "main" in cfg or cfg["assets"].get("run_worker_first"): errs.append(f"{host}: у Worker не должно быть кода")
        files = sum(len(fs) for _, _, fs in os.walk(d)) if os.path.isdir(d) else 0
        if files >= 20000: errs.append(f"{host}: {files} файлов — больше лимита Workers")
        os.makedirs(os.path.join(OUT, host), exist_ok=True)
        json.dump(cfg, open(os.path.join(OUT, host, "wrangler.jsonc"), "w"), indent=1); n += 1
    names = [c["name"] for _, c in configs()]
    if len(set(names)) != len(names): errs.append("повторяются имена Worker")
    for e in errs: print("FAIL", e)
    print(f"конфигураций: {n}; ошибок: {len(errs)}"); sys.exit(1 if errs else 0)


if __name__ == "__main__":
    main()
