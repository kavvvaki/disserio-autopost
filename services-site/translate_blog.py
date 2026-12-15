"""Переводит статьи блога (RU) на английский и казахский через ИИ (ai.generate_json) и кэширует в blog_tr.json.
Запускается в GitHub Actions (workflow translate-blog); переводит только статьи, которых ещё нет в кэше."""
import json, os, sys
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), ".."))
from ai import generate_json
import seo_blog

PATH = os.path.join(os.path.dirname(os.path.abspath(__file__)), "blog_tr.json")
LANG = {"en": "на английский язык (естественный академический английский, для студентов из разных стран)",
        "kk": "на казахский язык (литературный казахский, без русских слов, термины — как принято в вузах Казахстана)"}
SYS = "Ты профессиональный переводчик академических текстов. Возвращай только JSON."


def main(limit=60):
    cache = json.load(open(PATH)) if os.path.exists(PATH) else {"en": {}, "kk": {}}
    kk_have = {a["svc"] + a["title"] for a in seo_blog.KK}
    n = 0
    for lang in ("en", "kk"):
        for a in seo_blog.RU:
            if a["slug"] in cache[lang] or n >= limit:
                continue
            src = {"title": a["title"], "desc": a["desc"], "sec": a["sec"]}
            prompt = (f"Переведи статью {LANG[lang]}. Сохрани структуру JSON: title, desc, sec — список из [заголовок, [абзацы], [пункты]]. "
                      "Ничего не добавляй и не убирай. Названия систем (StrikePlagiarism, Scopus, КОМПАС, AutoCAD) оставь как есть.\n"
                      + json.dumps(src, ensure_ascii=False))

            def v(d):
                assert d["title"] and d["desc"] and len(d["sec"]) == len(a["sec"])
            d, ai = generate_json(SYS, prompt, v)
            if not d:
                print(f"[tr] {lang} {a['slug']}: не удалось")
                continue
            cache[lang][a["slug"]] = {"slug": a["slug"], "svc": a["svc"], "title": d["title"], "desc": d["desc"],
                                      "sec": [tuple(x) for x in d["sec"]]}
            n += 1
            print(f"[tr] {lang} {a['slug']} ✓ ({ai})")
            json.dump(cache, open(PATH, "w"), ensure_ascii=False, indent=1)
    print(f"[tr] переведено: {n}")


if __name__ == "__main__":
    main()
