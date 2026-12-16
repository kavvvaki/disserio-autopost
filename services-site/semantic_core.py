"""Семантическое ядро: услуги × намерения × города → CSV (RU/KK/EN). Нужно для ключей в статьях и для ручного анализа в Search Console / Вебмастере."""
import csv, sys
import data, seo_geo, seo_ru

INT_RU = ["заказать {s}", "купить {s}", "{s} на заказ", "{s} цена", "{s} недорого", "{s} срочно", "{s} помощь", "{s} заказать онлайн"]
INT_KK = ["{s} тапсырыс беру", "{s} сатып алу", "{s} тапсырыс бойынша", "{s} баға", "{s} арзан", "{s} жедел", "{s} көмек"]
INT_EN = ["order {s}", "buy {s}", "{s} custom", "{s} price", "{s} cheap", "{s} urgent", "{s} help online"]
EXTRA_RU = ["чертежи", "чертежи на заказ", "3D модель", "3D модель на заказ", "10D модель", "моделирование в MATLAB", "модель в Simulink", "чертёж КОМПАС-3D", "чертёж AutoCAD", "3D визуализация"]
EXTRA_KK = ["сызбалар", "3D модель", "10D модель", "MATLAB модельдеу", "Simulink модель", "AutoCAD сызба", "КОМПАС-3D сызба"]
EXTRA_EN = ["engineering drawings", "3D model", "10D model", "MATLAB modeling", "Simulink model", "AutoCAD drawing", "3D rendering"]
CITY_EN = {c[0]: "-".join(p.capitalize() for p in c[0].split("-")).replace("-", " ") for c in seo_geo.CITIES}

def rows():
    ru = [s["ru"]["name"].lower() for s in data.SERVICES] + EXTRA_RU
    kk = [s["kk"]["name"].lower() for s in data.SERVICES if "kk" in s] + EXTRA_KK
    en = [s["en"]["name"].lower() for s in data.SERVICES if "en" in s] + EXTRA_EN
    kzc = [(c[1], c[3], CITY_EN[c[0]]) for c in seo_geo.CITIES]
    ruc = [c[1] for c in seo_ru.RCITIES]
    seen = set()
    def add(q, lang):
        q = " ".join(q.split())
        if q not in seen:
            seen.add(q); yield (q, lang)
    for s in ru:
        for i in INT_RU:
            yield from add(i.format(s=s), "ru")
            for c in [x[0] for x in kzc] + ruc:
                yield from add(i.format(s=s) + " " + c, "ru")
    for s in kk:
        for i in INT_KK:
            yield from add(i.format(s=s), "kk")
            for c in kzc:
                yield from add(i.format(s=s) + " " + c[1], "kk")
    for s in en:
        for i in INT_EN:
            yield from add(i.format(s=s), "en")
            for c in kzc[:12]:
                yield from add(i.format(s=s) + " " + c[2], "en")

if __name__ == "__main__":
    out = sys.argv[1] if len(sys.argv) > 1 else "semantic_core.csv"
    n = 0
    with open(out, "w", newline="", encoding="utf-8-sig") as f:
        w = csv.writer(f); w.writerow(["query", "lang"])
        for r in rows():
            w.writerow(r); n += 1
    print(n, "запросов ->", out)
