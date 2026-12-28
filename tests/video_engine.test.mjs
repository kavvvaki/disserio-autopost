import test from "node:test";
import assert from "node:assert/strict";
import { createRequire } from "node:module";
const V = createRequire(import.meta.url)("../ecosystem/sites/video/assets/video-engine.js");

test("время: формат и разбор", () => {
  assert.equal(V.fmt(3723.456), "01:02:03,456"); assert.equal(V.short(62.5), "01:02.500"); assert.equal(V.short(3723.4), "01:02:03.400"); assert.equal(V.fmt(1.9995, "."), "00:00:02.000");
  assert.equal(V.parseTime("01:02:03,456"), 3723.456); assert.equal(V.parseTime("02:03.5"), 123.5); assert.ok(isNaN(V.parseTime("abc")));
});
test("SRT ↔ VTT", () => {
  const srt = "\ufeff1\r\n00:00:01,000 --> 00:00:02,500\r\nПривет\r\nмир\r\n\r\n2\r\n00:00:03,000 --> 00:00:04,000\r\nВторая\r\n";
  const c = V.parse(srt); assert.equal(c.length, 2); assert.equal(c[0].text, "Привет\nмир");
  assert.match(V.toVtt(c), /^WEBVTT\n\n00:00:01\.000 --> 00:00:02\.500\nПривет\nмир/);
  const vtt = "WEBVTT\n\nNOTE x\n\nid1\n00:01.000 --> 00:02.000 align:start\nТекст\n"; assert.deepEqual(V.parse(vtt), [{ start: 1, end: 2, text: "Текст" }]);
  assert.equal(V.parse(V.toSrt(c)).length, 2);
});
test("сдвиг, растяжение, проверка", () => {
  const c = [{ start: 1, end: 2, text: "a" }, { start: 1.5, end: 3, text: "x".repeat(60) }];
  assert.equal(V.shift(c, -2)[0].start, 0); assert.equal(V.scale(c, 2)[1].end, 6);
  const k = V.lint(c).map((x) => x.k).sort(); assert.deepEqual(k, ["fast", "long", "overlap"]);
});
test("разделить и объединить", () => {
  const c = [{ start: 0, end: 4, text: "раз два три четыре" }];
  const s = V.split(c, 0, 2); assert.equal(s.length, 2); assert.equal(s[0].text, "раз два"); assert.equal(s[1].start, 2);
  assert.deepEqual(V.merge(s, 0), [{ start: 0, end: 4, text: "раз два три четыре" }]);
});
test("из фрагментов распознавания", () => {
  const out = V.fromChunks([{ timestamp: [0, 10], text: " " + "слово ".repeat(40) }]);
  assert.ok(out.length >= 3); assert.equal(out[0].start, 0); assert.ok(Math.abs(out.at(-1).end - 10) < 1e-9);
  assert.ok(out.every((c) => c.text.split("\n").every((l) => l.length <= 50)));
});
test("звук: обрезка, нормализация, WAV", () => {
  const ch = new Float32Array(1000).map((_, i) => Math.sin(i / 5) * 0.25);
  const out = V.process([ch, ch], 100, { a: 2, b: 7, normDb: 0, mono: true });
  assert.equal(out.length, 1); assert.equal(out[0].length, 500); assert.ok(Math.abs(V.peak(out) - 1) < 1e-6);
  const w = new DataView(V.wav(out, 100)); assert.equal(w.byteLength, 44 + 1000); assert.equal(w.getUint16(22, true), 1);
  assert.equal(V.resample(new Float32Array(48000), 48000).length, 16000); assert.equal(V.peaks(ch, 10).length, 20);
});

test('every tool page of the video site has its own words in every language', async () => {
  const { execFileSync } = await import('node:child_process'), dir = new URL('../ecosystem/sites/video/', import.meta.url).pathname;
  const d = JSON.parse(execFileSync('python3', ['-c', 'import json,t_tools as t;print(json.dumps([t.TOOLS,t.P,t.U]))'], { cwd: dir, encoding: 'utf8' })), [T, P, U] = d;
  assert.equal(T.length, 7); assert.deepEqual(Object.keys(P).sort(), Object.keys(U).sort()); const seen = new Set();
  for (const [l, L] of Object.entries(P)) for (const p of L) { assert.equal(p.length, 7, l); for (const x of p) assert.ok(x, l); assert.ok(p[1].length <= 70 && p[2].length <= 200, `${l} ${p[1]}`); assert.ok(!seen.has(p[1]), p[1]); seen.add(p[1]); }
});
