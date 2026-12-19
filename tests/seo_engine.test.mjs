import test from "node:test";
import assert from "node:assert/strict";
import { createRequire } from "node:module";
const S = createRequire(import.meta.url)("../ecosystem/sites/seo/assets/seo-engine.js");

const ROBOTS = `User-agent: *
Disallow: /admin/
Allow: /admin/public/
Disallow: /*.pdf$
Sitemap: https://a.kz/sitemap.xml

User-agent: GPTBot
User-agent: CCBot
Disallow: /`;
test("robots.txt: группы, длиннейшее правило, Allow при равенстве, * и $", () => {
  const r = S.parseRobots(ROBOTS);
  assert.equal(r.sitemaps[0], "https://a.kz/sitemap.xml");
  assert.equal(S.robotsAllows(r, "Googlebot", "/").allowed, true);
  assert.equal(S.robotsAllows(r, "Googlebot", "/admin/x").allowed, false);
  assert.equal(S.robotsAllows(r, "Googlebot", "/admin/public/a").allowed, true);
  assert.equal(S.robotsAllows(r, "Googlebot", "/doc.pdf").allowed, false);
  assert.equal(S.robotsAllows(r, "Googlebot", "/doc.pdf?x").allowed, true);
  assert.equal(S.robotsAllows(r, "GPTBot", "/").allowed, false);
  assert.equal(S.robotsAllows(r, "CCBot", "/blog").allowed, false);
  assert.equal(S.robotsAllows(S.parseRobots("User-agent: *\nDisallow:"), "x", "/a").allowed, true);
});
test("оценки по проверкам", () => {
  const C = [{ cat: "meta", st: "ok", w: 2 }, { cat: "meta", st: "warn", w: 2 }, { cat: "meta", st: "info", w: 1 }, { cat: "index", st: "bad", w: 1 }];
  const s = S.scores(C); assert.equal(s.meta, 75); assert.equal(s.index, 0); assert.equal(s.schema, null); assert.equal(s.total, 38);
});
test("генераторы: метатеги, robots.txt, llms.txt", () => {
  const m = S.metaTags({ title: 'A & "B"', desc: "d", url: "https://a.kz/", image: "https://a.kz/i.png" });
  assert.match(m, /<title>A &amp; &quot;B&quot;<\/title>/); assert.match(m, /twitter:card" content="summary_large_image/);
  assert.equal(S.robotsTxt({ disallow: ["admin"], bots: { GPTBot: "block" }, site: "https://a.kz/" }), "User-agent: *\nDisallow: /admin\n\nUser-agent: GPTBot\nDisallow: /\n\nSitemap: https://a.kz/sitemap.xml\n");
  assert.equal(S.llmsTxt({ name: "A", summary: "x\ny", links: [{ title: "T", url: "https://a.kz/t", note: "n" }] }), "# A\n\n> x y\n\n## Docs\n\n- [T](https://a.kz/t): n\n");
});
