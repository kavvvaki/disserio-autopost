"""Тексты сайтов-инструментов для переводчика (portfolio/tools/translate.mjs): ecosystem/sites/<сайт>/i18n/en.mjs и ru.mjs.
Готовый перевод <язык>.mjs, лежащий рядом, сборка подхватывает сама (kit.languages). Запуск: python3 ecosystem/i18n_export.py"""
import importlib.util, json, os, sys
HERE = os.path.dirname(os.path.abspath(__file__)); SITES = os.path.join(HERE, "sites"); sys.path.insert(0, os.path.join(SITES, "_kit"))
import kit  # noqa: E402
TOOLS = "bots cad convert dev grow passport plant post room seo shop store studio study video visibility write".split()


def save(uid, lang, data):
    d = os.path.join(SITES, uid, "i18n"); os.makedirs(d, exist_ok=True)
    open(os.path.join(d, f"{lang}.mjs"), "w", encoding="utf-8").write("// Собрано ecosystem/i18n_export.py из текстов сайта, руками не править.\nexport default " + json.dumps(data, ensure_ascii=False, indent=1) + ";\n")


def kitpack(lang):
    js = open(os.path.join(SITES, "_kit", "kit.js"), encoding="utf-8").read(); i = js.index("const L = K.t || ") + 17; j = js.index('[K.lang || "ru"]', i)
    import subprocess
    L = json.loads(subprocess.run(["node", "-e", f"console.log(JSON.stringify(({js[i:j]}).{lang}))"], capture_output=True, text=True, check=True).stdout)
    return {"T": {k: v[lang] for k, v in kit.T.items()}, "FORM_T": {k: v[lang] for k, v in kit.FORM_T.items()}, "NF": list(kit.NF[lang]), "GROUPS": {k: v[lang] for k, v in kit.GROUPS.items()}, "SITES": {u: n.get(lang, n["ru"]) for u, _, n in kit.SITES}, "JS": L}


if __name__ == "__main__":
    for lang in ("en", "ru"):
        save("_kit", lang, kitpack(lang))
        for uid in TOOLS:
            sp = importlib.util.spec_from_file_location(f"b_{uid}", os.path.join(SITES, uid, "build.py")); m = importlib.util.module_from_spec(sp); sp.loader.exec_module(m)
            save(uid, lang, {k: v[lang] for k, v in kit.texts(vars(m)).items()})
    print("ok", len(TOOLS) + 1)
