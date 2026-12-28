"""Единый источник правды по статусам — TRACEABILITY.csv (аудит P1-9).

TOOLS_REGISTRY.csv и SERVICES_REGISTRY.csv не правятся вручную: колонка status в них выводится из TRACEABILITY.
  python3 DISSERIO/DEVELOPMENT/sync_registries.py          — переписать status в реестрах
  python3 DISSERIO/DEVELOPMENT/sync_registries.py --check  — только проверить (CI), код 1 при расхождении

Статусы: NOT STARTED | PARTIAL | WORKING (работает, но без e2e-теста) | READY (только с тестом в колонке «тест») | BLOCKED | EXTERNAL | CLOSED (сайт убран владельцем).
Строки: 60 услуг (SVC), 107 инструментов (T), 29 логических единиц (U01–U29; единица ≠ адрес: ядро — одна единица на 4 адресах).
Для всего, что не NOT STARTED, в «проверено где» должен быть адрес host/путь/, и если ecosystem/dist собран — такая страница должна существовать."""
import csv, os, re, sys

DEV = os.path.dirname(os.path.abspath(__file__))
REPO = os.path.dirname(os.path.dirname(DEV))
DIST = os.path.join(REPO, "ecosystem", "dist")
MAP = {"НЕ НАЧАТО": "NOT STARTED", "ЧАСТИЧНО": "PARTIAL", "РАБОТАЕТ": "WORKING", "ГОТОВО": "READY", "БЛОК": "BLOCKED", "ВНЕШНИЙ": "EXTERNAL", "ЗАКРЫТО": "CLOSED"}


def status_of(row):
    head = re.split(r"[:.(]", row["статус"], maxsplit=1)[0].strip().upper()
    if head not in MAP: raise ValueError(f"{row['id']}: неизвестный статус «{row['статус'][:40]}»")
    return MAP[head]


def load(name):
    with open(os.path.join(DEV, name), encoding="utf-8", newline="") as f:
        r = csv.DictReader(f); return r.fieldnames, list(r)


def save(name, fields, rows):
    with open(os.path.join(DEV, name), "w", encoding="utf-8", newline="") as f:
        w = csv.DictWriter(f, fieldnames=fields, lineterminator="\r\n"); w.writeheader(); w.writerows(rows)


def main(check):
    _, trace = load("TRACEABILITY.csv")
    errs, st = [], {}
    for row in trace:
        try: s = status_of(row)
        except ValueError as e: errs.append(str(e)); continue
        st[row["id"]] = s
        where = re.sub(r"^https?://", "", re.split(r"[;,\s]", row.get("проверено где", "").strip() + " ", maxsplit=1)[0])
        if s == "READY" and not row.get("тест", "").strip():
            errs.append(f"{row['id']}: READY без ссылки на тест (колонка «тест»)")
        if row["тип"] == "единица":
            if s not in ("NOT STARTED", "EXTERNAL", "CLOSED") and not where: errs.append(f"{row['id']}: статус {s} без адреса")
            continue
        if s not in ("NOT STARTED", "CLOSED"):
            if not re.match(r"^[a-z0-9-]+\.disserio\.com/", where):
                errs.append(f"{row['id']}: статус {s}, но нет адреса в «проверено где»")
            elif os.path.isdir(DIST):
                host, _, path = where.partition("/")
                if not os.path.exists(os.path.join(DIST, host, path, "index.html")):
                    errs.append(f"{row['id']}: страница {where} не собирается в ecosystem/dist")
    changed = 0
    for name, key in (("TOOLS_REGISTRY.csv", lambda r: r["tool_id"]), ("SERVICES_REGISTRY.csv", lambda r: f"SVC{int(r['n']):02d}")):
        fields, rows = load(name)
        for r in rows:
            want = st.get(key(r))
            if want is None: errs.append(f"{name}: {key(r)} нет в TRACEABILITY.csv"); continue
            if r["status"] != want:
                changed += 1
                if check: errs.append(f"{name}: {key(r)} status={r['status']}, а по TRACEABILITY {want}")
                r["status"] = want
        if not check: save(name, fields, rows)
    for e in errs[:60]: print("FAIL", e)
    print(f"записей: {len(trace)}; расхождений статусов: {changed}; ошибок: {len(errs)}" + ("" if check else " (реестры обновлены)"))
    return 1 if errs else 0


if __name__ == "__main__":
    sys.exit(main("--check" in sys.argv))
