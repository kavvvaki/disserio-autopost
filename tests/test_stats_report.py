"""Отчёт не выдаёт headless-роботов за людей."""
import os
import sys
import unittest
from unittest import mock

sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
import stats_report as s


class Report(unittest.TestCase):
    def run_with(self, fn, rows):
        seen = []

        def cf(path, body=None, *a, **k):
            seen.append(body["query"])
            return {"data": {"viewer": {"accounts": [{"rumPageloadEventsAdaptiveGroups": rows(body["query"])}]}}}
        with mock.patch.object(s, "cf", cf), mock.patch.object(s, "ACC", "a"):
            return fn(), seen

    def test_daily_people_skip_headless(self):
        out, q = self.run_with(s.fetch_rum, lambda _: [{"count": 9, "sum": {"visits": 4}, "dimensions": {"date": "2026-12-25"}}])
        self.assertEqual(out, {"2026-12-25": [4, 9]})
        self.assertTrue(all('userAgentBrowser_neq:"ChromeHeadless"' in x for x in q))

    def test_top_counts_visits_and_skips_owner_country(self):
        def rows(query):
            dim = next(d for d in ("requestHost", "refererHost", "countryName}") if "dimensions{" + d in query).rstrip("}")
            return [{"sum": {"visits": 5}, "dimensions": {dim: ""}}, {"sum": {"visits": 0}, "dimensions": {dim: "x"}}]
        out, q = self.run_with(s.fetch_top, rows)
        self.assertEqual(set(out), {"Сайты", "Источники", "Страны"})
        self.assertEqual(out["Сайты"], [("прямой заход", 5)])
        for x in q:
            self.assertIn("ChromeHeadless", x); self.assertIn('countryName_neq:"VN"', x)
            self.assertEqual(x.count("{"), x.count("}"))


if __name__ == "__main__":
    unittest.main()
