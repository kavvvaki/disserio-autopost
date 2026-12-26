"""Всплывающая реклама сайтов услуг: у каждого сайта свой ключ, код родной, лишнего нет."""
import json, os, re, sys, tempfile, unittest

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, os.path.join(ROOT, "ecosystem"))
import ads  # noqa: E402


class UnitAds(unittest.TestCase):
    def test_every_site_has_its_own_key(self):
        sites = {d for d in os.listdir(os.path.join(ROOT, "ecosystem", "sites")) if not d.startswith("_")}
        self.assertEqual(set(ads.KEYS), sites)
        self.assertEqual(len(set(ads.KEYS.values())), len(sites))
        for k in ads.KEYS.values(): self.assertRegex(k, r"^[0-9a-f]{32}$")
        cfg = os.path.join(ROOT, "portfolio", "sites")
        other = "".join(open(os.path.join(cfg, d, "site.config.mjs"), encoding="utf-8").read() for d in os.listdir(cfg) if os.path.exists(os.path.join(cfg, d, "site.config.mjs")))
        for k in ads.KEYS.values(): self.assertNotIn(k, other)

    def test_inject(self):
        with tempfile.TemporaryDirectory() as d:
            for f in ("index.html", "404.html"):
                open(os.path.join(d, f), "w", encoding="utf-8").write('<html lang="ru"><body><footer><div>x</div></footer></body></html>')
            self.assertEqual(ads.inject(d, "science"), 1)
            s = open(os.path.join(d, "index.html"), encoding="utf-8").read()
            self.assertEqual(s.count("/14/"), 1); self.assertIn("<script>navigator.webdriver||(function(t,go)", s); self.assertIn(ads.KEYS["science"], s); self.assertIn("adx-consent", s); self.assertIn("Разрешить", s); self.assertIn("Adsterra", re.search(r"<footer>.*</footer>", s).group(0))
            self.assertNotIn("/14/", open(os.path.join(d, "404.html"), encoding="utf-8").read())


if __name__ == "__main__": unittest.main()
