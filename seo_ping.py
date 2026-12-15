"""Сообщает поисковикам (Яндекс, Bing и др. через IndexNow) обо всех страницах сайта disserio.com.
Запускается автоматически раз в неделю (.github/workflows/seo.yml) и вручную: Actions → seo-ping → Run workflow."""
import json, urllib.request

HOST = "disserio.com"
KEY = "5d2c8e1f7a9b4c3e8f1a2b6d4e9c7a31"
UA = "Mozilla/5.0 (compatible; DisserioSEO/1.0; +https://disserio.com)"


def main():
    urls = urllib.request.urlopen(urllib.request.Request(f"https://{HOST}/indexnow-urls.txt", headers={"User-Agent": UA}), timeout=60).read().decode().split()
    urls = [u for u in urls if u.startswith("https://")]
    print(f"[seo] страниц: {len(urls)}")
    body = {"host": HOST, "key": KEY, "keyLocation": f"https://{HOST}/{KEY}.txt"}
    for ep in ("https://yandex.com/indexnow", "https://api.indexnow.org/indexnow", "https://www.bing.com/indexnow"):
        for i in range(0, len(urls), 9000):
            data = json.dumps(dict(body, urlList=urls[i:i + 9000])).encode()
            req = urllib.request.Request(ep, data=data, headers={"Content-Type": "application/json; charset=utf-8", "User-Agent": UA})
            try:
                with urllib.request.urlopen(req, timeout=60) as r:
                    print(f"[seo] {ep}: HTTP {r.status}")
            except urllib.error.HTTPError as e:
                print(f"[seo] {ep}: HTTP {e.code} {e.read().decode(errors='ignore')[:150]}")
            except Exception as e:
                print(f"[seo] {ep}: {type(e).__name__} {e}")


if __name__ == "__main__":
    main()
