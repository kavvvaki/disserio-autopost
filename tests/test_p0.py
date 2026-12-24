"""Регрессионные тесты P0 (аудит 19.12.2026). Запуск: python3 -m unittest discover -s tests -v"""
import glob, json, os, re, shutil, subprocess, sys, tempfile, unittest

REPO = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
WF = os.path.join(REPO, ".github", "workflows")
sys.path.insert(0, os.path.join(REPO, "ecosystem"))


def read(*p):
    return open(os.path.join(REPO, *p), encoding="utf-8").read()


class Workflows(unittest.TestCase):
    def test_no_workflow_dispatches_legacy_deploy(self):
        """P0-1: контентные workflow не должны запускать старый деплой без R2."""
        for f in glob.glob(os.path.join(WF, "*.yml")):
            s = open(f, encoding="utf-8").read()
            self.assertNotRegex(s, r"workflow run deploy-site\.yml", os.path.basename(f))

    def test_content_workflows_use_r2_deploy(self):
        for name in ("daily-article.yml", "translate-blog.yml"):
            self.assertIn("gh workflow run deploy-site-r2.yml", read(".github", "workflows", name), name)

    def test_legacy_deploy_is_locked(self):
        s = read(".github", "workflows", "deploy-site.yml")
        self.assertNotIn("schedule:", s); self.assertNotIn("push:", s)
        self.assertIn("LEGACY-NO-R2", s, "старый деплой требует ручного подтверждения")

    def test_wrangler_version_pinned(self):
        """Wrangler закреплён на проверенной версии, а не на плавающем major."""
        for f in glob.glob(os.path.join(WF, "*.yml")):
            s = open(f, encoding="utf-8").read()
            self.assertNotRegex(s, r"wrangler@4(\s|$)", os.path.basename(f))

    def test_actions_pinned_by_sha(self):
        """P1-11: сторонние actions закреплены по commit SHA (Dependabot обновляет SHA)."""
        for f in glob.glob(os.path.join(WF, "*.yml")):
            for u in re.findall(r"uses:\s*([^\s#]+)", open(f, encoding="utf-8").read()):
                self.assertRegex(u, r"@[0-9a-f]{40}$", f"{os.path.basename(f)}: {u}")

    def test_python_installs_use_lockfile(self):
        for f in glob.glob(os.path.join(WF, "*.yml")):
            s = open(f, encoding="utf-8").read()
            self.assertNotIn("-r requirements.txt", s, os.path.basename(f))
        self.assertIn("--hash=sha256:", read("requirements.lock"))

    def test_pr_gate_covers_everything(self):
        """Один обязательный PR-gate без фильтра путей: сборка обоих сайтов, тесты, R2, Worker, реестры."""
        s = read(".github", "workflows", "pr-gate.yml")
        self.assertIn("pull_request:", s); self.assertNotIn("paths:", s)
        for must in ("check.py", "check_units.py", "split_site.py", "DRY_RUN=1 node upload_r2.mjs", "unittest", "node --test",
                     "sync_registries.py --check", "wrangler-r2.jsonc", "split_workers.py", "actionlint"):
            self.assertIn(must, s, must)

    def test_deploys_use_production_environment(self):
        for name in ("deploy-site-r2.yml", "deploy-units.yml", "deploy-units-split.yml"):
            self.assertIn("environment: production", read(".github", "workflows", name), name)
        self.assertIn("python smoke.py", read(".github", "workflows", "deploy-site-r2.yml"))
        self.assertIn("status_check.py", read(".github", "workflows", "deploy-units.yml"))

    def test_units_deploy_runs_tests_first(self):
        s = read(".github", "workflows", "deploy-units.yml")
        self.assertLess(s.index("node --test"), s.index("wrangler"))


class R2Config(unittest.TestCase):
    def test_r2_prefixes_consistent(self):
        """P0-7: Worker запускается ровно на разделах, которые лежат в R2 (единый список r2_prefixes.json)."""
        pre = json.loads(read("services-site", "r2_prefixes.json"))
        self.assertIn('from "../r2_prefixes.json"', read("services-site", "worker", "index.js"))
        self.assertIn("r2_prefixes.json", read("services-site", "split_site.py"))
        self.assertIn("r2_prefixes.json", read("services-site", "upload_r2.mjs"))
        cfg = json.loads(re.sub(r"^\s*//.*$", "", read("services-site", "wrangler-r2.jsonc"), flags=re.M))
        rwf = cfg["assets"]["run_worker_first"]
        self.assertIsInstance(rwf, list, "run_worker_first должен быть списком маршрутов, а не true")
        self.assertEqual(sorted(rwf), sorted([f"/{p}" for p in pre] + [f"/{p}/*" for p in pre]))

    def test_units_split_workers_are_static_only(self):
        """P0-7 (ecosystem): отдельные Worker сайтов — без кода, только статика, маршрут на свой host."""
        sys.path.insert(0, os.path.join(REPO, "ecosystem"))
        import split_workers
        cfgs = dict(split_workers.configs())
        self.assertEqual(len(cfgs), 26)
        for host, c in cfgs.items():
            self.assertNotIn("main", c); self.assertNotIn("run_worker_first", c["assets"])
            self.assertEqual(c["routes"], [{"pattern": f"{host}/*", "zone_name": "disserio.com"}])

    def test_retire_rules_valid_json(self):
        r = json.loads(read("services-site", "r2_retire.json"))
        self.assertIsInstance(r.get("redirects"), dict); self.assertIsInstance(r.get("retired"), list)


class IndexGate(unittest.TestCase):
    def test_launch_flag_rejected(self):
        r = subprocess.run([sys.executable, os.path.join(REPO, "ecosystem", "build_units.py")], env={**os.environ, "LAUNCH": "1"}, capture_output=True, text=True)
        self.assertNotEqual(r.returncode, 0); self.assertIn("LAUNCH", r.stdout + r.stderr)

    def test_page_needs_site_and_page_indexable(self):
        import build_units as b
        self.assertFalse(b.page_indexable({"host": "x", "index_status": "noindex"}, {"index_status": "indexable"}))
        self.assertFalse(b.page_indexable({"host": "x", "index_status": "indexable"}, None))
        self.assertTrue(b.page_indexable({"host": "x", "index_status": "indexable"}, {"index_status": "indexable"}))
        with self.assertRaises(SystemExit): b.unit_indexable({"host": "x", "index_status": "yes"})

    def test_index_matches_state(self):
        """Для поиска открыты только запущенные сайты (26 сайтов открыты по решению владельца 24.12.2026)."""
        units = json.loads(read("ecosystem", "units.json"))
        self.assertFalse([u["host"] for u in units if u.get("index_status") == "indexable" and u["state"] != "live"])
        self.assertEqual(len([u for u in units if u.get("index_status") == "indexable"]), 26)


class StudyWords(unittest.TestCase):
    def test_script_words_reach_the_page(self):
        """study: каждое слово, которое просит скрипт (T.xxx), есть на странице — иначе посетитель видит undefined."""
        sys.path.insert(0, os.path.join(REPO, "ecosystem")); import build_units as b
        page = os.path.join(b.OUT, "study.disserio.com", "flashcards", "index.html")
        if not os.path.exists(page): self.skipTest("сначала build_units.py")
        words = set(json.loads(re.search(r"window\.__S=(\{.*?\})</script>", open(page, encoding="utf-8").read()).group(1))["s"])
        self.assertEqual(set(re.findall(r"\bT\.(\w+)", read("ecosystem", "sites", "study", "assets", "study.js"))) - words, set())


class Registries(unittest.TestCase):
    def test_registries_follow_traceability(self):
        """P1-9: статусы реестров выводятся из TRACEABILITY.csv и не расходятся."""
        r = subprocess.run([sys.executable, os.path.join(REPO, "DISSERIO", "DEVELOPMENT", "sync_registries.py"), "--check"], capture_output=True, text=True)
        self.assertEqual(r.returncode, 0, r.stdout[-2000:])


class Status(unittest.TestCase):
    def test_all_deployed_subdomains_monitored(self):
        """P0-5: мониторятся все staging/live, а не только портал."""
        import status_check as sc
        units = json.loads(read("ecosystem", "units.json"))
        hosts = {u["host"] for u, _ in sc.targets(units)}
        self.assertEqual(len([u for u in units if u["state"] in ("staging", "live") and u["id"] != "portal"]), 26)
        for u in units:
            if u["state"] in ("staging", "live", "external"): self.assertIn(u["host"], hosts)

    def test_staging_must_be_noindex(self):
        import status_check as sc
        self.assertEqual(sc.evaluate({"state": "staging"}, 200, '<meta name="robots" content="noindex,nofollow">'), "")
        self.assertIn("noindex", sc.evaluate({"state": "staging"}, 200, "<html>open</html>"))
        self.assertEqual(sc.evaluate({"state": "live"}, 503, ""), "не отвечает")


class SiteCheck(unittest.TestCase):
    """P0-2: проверка сайта не принимает пустую сборку за успех."""
    def _run(self, make_site):
        d = tempfile.mkdtemp()
        try:
            shutil.copy(os.path.join(REPO, "services-site", "check.py"), d)
            os.makedirs(os.path.join(d, "assets")); shutil.copy(os.path.join(REPO, "services-site", "assets", "geo.js"), os.path.join(d, "assets"))
            if make_site: os.makedirs(os.path.join(d, "site"))
            return subprocess.run([sys.executable, os.path.join(d, "check.py")], capture_output=True, text=True, cwd=d)
        finally:
            shutil.rmtree(d)

    def test_missing_site_fails(self):
        self.assertNotEqual(self._run(False).returncode, 0)

    def test_empty_site_fails(self):
        r = self._run(True)
        self.assertNotEqual(r.returncode, 0, r.stdout)
        self.assertIn("минимума", r.stdout)


if __name__ == "__main__":
    unittest.main()
