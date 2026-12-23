"""Исключение GHSA-rr9w-vmjp-9cg9 в security.yml допустимо, только пока проект не вызывает PIL.ImageMath."""
import pathlib
import unittest

ROOT = pathlib.Path(__file__).resolve().parent.parent
SKIP = {"node_modules", ".git", "dist", "dist-static"}


class PillowException(unittest.TestCase):
    def test_imagemath_not_used(self):
        me = pathlib.Path(__file__).resolve()
        hits = [str(p.relative_to(ROOT)) for p in ROOT.rglob("*.py")
                if p.resolve() != me and not SKIP & set(p.relative_to(ROOT).parts) and "ImageMath" in p.read_text("utf-8", "ignore")]
        self.assertEqual(hits, [])


if __name__ == "__main__":
    unittest.main()
