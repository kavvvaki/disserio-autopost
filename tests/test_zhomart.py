import collections, datetime, os, sys, unittest
sys.path.insert(0, os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "zhomart"))
import plan, publish


class ZhomartYear(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.Y = {s: [plan.item(s, n) for n in range(365 * plan.DAILY[s])] for s in plan.OFF}

    def test_captions_unique(self):
        cap = [x["caption"] for s in ("reel", "post") for x in self.Y[s]]
        self.assertEqual(len(cap), len(set(cap)))
        for c in cap:
            self.assertLess(len(c), 2200)
            self.assertLessEqual(c.count("#"), 5)

    def test_visuals_unique(self):
        for s in plan.OFF:
            v = [str({k: q for k, q in (x.get("spec") or {"c": x["cards"]}).items() if k not in ("seed", "pal")}) for x in self.Y[s]]
            self.assertEqual(len(v), len(set(v)), s)

    def test_language_changes_by_week(self):
        for s in plan.OFF:
            d = plan.DAILY[s]
            c = collections.Counter(x["lang"] for x in self.Y[s])
            self.assertLessEqual(max(c.values()) - min(c.values()), 7 * d, s)
        for day in range(1, 365):  # в один день всё на одном языке
            self.assertEqual(len({plan.lang("reel", day), plan.lang("post", day - 1), plan.lang("story", (day - 1) * 3), plan.lang("story", (day - 1) * 3 + 2)}), 1)
        self.assertEqual([plan.lang("reel", n) for n in (0, 6, 7, 14, 21)], ["ru", "ru", "kk", "en", "ru"])

    def test_two_years_without_repeats(self):
        for s, days in (("reel", 730), ("post", 730)):
            c = [plan.item(s, n)["caption"] for n in range(days)]
            self.assertEqual(len(c), len(set(c)), s)
        v = [str({k: q for k, q in plan.item("story", n)["cards"][0].items() if k not in ("seed", "pal")}) for n in range(365 * 3)]
        self.assertEqual(len(v), len(set(v)))

    def test_every_item_has_a_price(self):
        import re
        js = open(os.path.join(plan.H, "stage", "cine.js"), encoding="utf-8").read(); n = len(re.search(r"const PR=\[([^\]]+)", js).group(1).split(","))
        self.assertGreater(n, max(max(x[0] + x[3] + x[11]) for x in plan.CUT))

    def test_no_end(self):
        for s in plan.OFF:
            self.assertTrue(plan.item(s, 20000)["lang"])

    def test_every_function_in_every_language(self):
        for s in ("reel", "post"):
            seen = {(x["id"], x["lang"]) for x in self.Y[s] if x["kind"] == "tx"}
            self.assertEqual(len(seen), len(plan.FN) * 3, s)

    def test_no_forbidden(self):
        for s in plan.OFF:
            for x in self.Y[s]:
                t = x["caption"].lower()
                for bad in ("100 %", "100%", "гарант", "humaniz", "очеловеч"):
                    self.assertNotIn(bad, t.replace("prepayment 100%", ""))


class ZhomartPublish(unittest.TestCase):
    def at(self, h, m=30, day=2):
        return datetime.datetime(2027, 1, day, h, m, tzinfo=datetime.timezone.utc)

    def test_first_reel_goes_at_once_and_alone(self):
        self.assertEqual(publish.due({}, self.at(0)), ["reel"])
        s = {"start": "2027-01-02", "reel": {"n": 1, "day": "2027-01-02"}}
        self.assertEqual(publish.due(s, self.at(23)), [])

    def test_once_a_day_and_catch_up(self):
        s = {"start": "2027-01-01", "reel": {"n": 1, "day": "2027-01-01"}}
        self.assertEqual(publish.due(s, self.at(3)), [])
        self.assertEqual(publish.due(s, self.at(5)), ["story"])
        self.assertEqual(publish.due(s, self.at(20)), ["story", "post", "reel"])
        s["story"] = {"n": 1, "day": "2027-01-02", "today": 1}
        self.assertEqual(publish.due(s, self.at(5)), [])
        self.assertEqual(publish.due(s, self.at(10)), ["story", "post"])
        s["story"]["today"] = 3
        self.assertNotIn("story", publish.due(s, self.at(20)))
        s["pause"] = True
        self.assertEqual(publish.due(s, self.at(20)), [])

    def test_other_account_is_never_used(self):
        old, publish.meta._req = publish.meta._req, lambda *a, **k: {"data": [{"id": "1", "access_token": "x", "instagram_business_account": {"id": "2", "username": "disserio.pro"}}]}
        os.environ.setdefault("META_TOKEN", "x")
        try:
            self.assertIsNone(publish.account())
        finally:
            publish.meta._req = old

    def test_ai_label(self):
        calls = []
        def fake(method, url, params=None, **k):
            calls.append((url, params))
            return {"id": "9", "uri": "https://x/u", "status_code": "FINISHED"}
        old, publish.meta._req = publish.meta._req, fake
        try:
            f = __file__
            publish.send("reel", [f], "c", .8, {"kind": "topic"}, ("p", "t", "i"))
            self.assertEqual(calls[0][1]["is_ai_generated"], "true")
            calls.clear()
            publish.send("reel", [f], "c", .8, {"kind": "tx"}, ("p", "t", "i"))
            self.assertNotIn("is_ai_generated", calls[0][1])
        finally:
            publish.meta._req = old


if __name__ == "__main__":
    unittest.main()
