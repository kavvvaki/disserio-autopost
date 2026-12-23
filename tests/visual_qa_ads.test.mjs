// The live-site robot must never load real ads (invalid traffic can cost the ad accounts).
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { isAd } from "../tools/visual_qa/ads.mjs";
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
