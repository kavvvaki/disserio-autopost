"""Недельный отчёт ikikoma.com: честно говорит о неполной неделе и сравнивает только полные."""
import os
import sys
import unittest

sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
import ikikoma_report as r


def data(**k):
    v = {"from": 20821, "to": 20828, "pv": {}, "v": {}, "own": {}, "u": {}, "week": 0, "prev": 0, "c": [], "r": [], "p": [], "m": [], "l": [],
         "first": None, "reads": 0, "users": 0, "paid": 0, "posts": 0}
    return {**v, **k}


class Report(unittest.TestCase):
    def test_first_week_is_marked_partial(self):
        t = r.text(data(first=20828, u={"20828": 3}, v={"20828": 4}, pv={"20828": 9}))
        self.assertIn("неделя неполная", t); self.assertIn("посетителей 3", t); self.assertNotIn("По дням", t); self.assertNotIn("к прошлой неделе", t)

    def test_full_weeks_are_compared(self):
        t = r.text(data(first=20800, week=30, prev=20, pv={"20822": 90, "20815": 45}, v={"20822": 40, "20815": 40}, c=[{"s": "RU", "n": 7}], own={"20823": 5}))
        self.assertIn("Посетителей: 30 (+50 % к прошлой неделе)", t); self.assertIn("Просмотров страниц: 90 (+100 %", t)
        self.assertIn("Россия: 7", t); self.assertNotIn("неполная", t); self.assertIn("(5) в счёт не вошли", t)

    def test_empty_counter(self):
        self.assertIn("людей ещё не было", r.text(data()))


if __name__ == "__main__":
    unittest.main()
