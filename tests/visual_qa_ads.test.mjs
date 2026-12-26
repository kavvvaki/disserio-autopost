// The live-site robot must never load real ads (invalid traffic can cost the ad accounts).
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { isAd, isStats } from "../tools/visual_qa/ads.mjs";
import { SITES } from "../tools/visual_qa/sites.mjs";
import { adxBlock } from "../portfolio/tools/adx.mjs";

const qa = readFileSync(new URL("../tools/visual_qa/prod_check.mjs", import.meta.url), "utf8");

test("рекламные адреса распознаются, свои — нет", () => {
  const cfg = JSON.parse(/data-adx='([^']+)'/.exec(adxBlock({ native: "n", b728: "a", b300: "b", b320: "c" }, "en"))[1]);
  assert.ok(isAd(`${cfg.h}/22/x`), "адрес Adsterra из adx.mjs должен блокироваться");
  assert.ok(isAd("https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js"));
  assert.ok(isAd("https://googleads.g.doubleclick.net/x"));
  for (const u of ["https://tintory.disserio.com/en/", "https://notbauval.org/", "about:blank", ""]) assert.ok(!isAd(u), u);
});
test("проверка не маскируется под человека и блокирует рекламу", () => {
  assert.ok(!/defineProperty\(navigator/.test(qa));
  assert.match(qa, /ctx\.route\(\(u\) => isAd\(u\.href\), \(r\) => r\.abort\(\)\)/);
});
test("проверка не попадает в счётчик посетителей", () => {
  assert.ok(isStats("https://static.cloudflareinsights.com/beacon.min.js/vce70182"));
  assert.ok(isStats("https://nadiroc.disserio.com/cdn-cgi/rum?"));
  for (const u of ["https://nadiroc.disserio.com/ru/", "https://nadiroc.disserio.com/app.js", ""]) assert.ok(!isStats(u), u);
  assert.match(qa, /ctx\.route\(\(u\) => isStats\(u\.href\)/);
});
test("после выкладки проверяется только свой сайт, и он есть в списке", () => {
  const wf = readFileSync(new URL("../.github/workflows/site-qa.yml", import.meta.url), "utf8");
  const names = /workflows: \[([^\]]+)\]/.exec(wf)[1].split(",").map((x) => x.trim().replace("deploy-", "")).filter((x) => !["static-sites", "portfolio"].includes(x));
  for (const n of names) assert.ok(SITES.some((s) => s.dir === n), n);
});
