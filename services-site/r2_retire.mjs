// Шаг 4 политики D-P0-8: убрать устаревшие объекты R2 в корзину — только по правилу и только после проверки на живом сайте.
// Запуск (после публикации Worker): node r2_retire.mjs   [SITE_ORIGIN=https://disserio.com]
// Для каждого устаревшего ключа с правилом из _stale.json: живой адрес должен отвечать 301 на нужную цель (redirect)
// или 410 (retired). Если нет — объект не трогаем. Перенос: _trash/<дата>/<ключ>; откат: node r2_restore.mjs <дата>.
import { bucket } from "./r2lib.mjs";
import { urlOf } from "./r2plan.mjs";
const ORIGIN = process.env.SITE_ORIGIN || "https://disserio.com";
const B = bucket();
const stale = (await B.getJSON("_stale.json")) || { with_rule: [] };
const rules = (await B.getJSON("_routes.json")) || { redirects: {}, retired: [] };
const retired = new Set(rules.retired || []);
const day = new Date().toISOString().slice(0, 10);
let moved = 0, skipped = 0; const left = [];
for (const key of stale.with_rule || []) {
  const u = urlOf(key), want = rules.redirects[u];
  const r = await fetch(ORIGIN + u, { redirect: "manual", headers: { "user-agent": "disserio-r2-retire/1.0" } });
  const ok = want ? r.status === 301 && new URL(r.headers.get("location"), ORIGIN).pathname === new URL(want, ORIGIN).pathname
                  : retired.has(u) && r.status === 410;
  if (!ok) { console.log(`::warning::${u}: живой ответ ${r.status}, ожидалось ${want ? "301 → " + want : "410"} — не трогаю`); skipped++; left.push(key); continue; }
  try { await B.trash(key, day); moved++; } catch (e) { console.error(`${key}: ${e.message}`); left.push(key); }
}
await B.putJSON("_stale.json", { ...stale, with_rule: left, trashed: [...(stale.trashed || []), { day, count: moved }] });
console.log(`в корзину _trash/${day}/: ${moved}; оставлено: ${left.length} (не подтвердилось: ${skipped})`);
if (moved) { const m = (await B.getJSON("_manifest.json")) || {}; for (const k of Object.keys(m)) if (!left.includes(k) && (stale.with_rule || []).includes(k)) delete m[k]; await B.putJSON("_manifest.json", m); }
