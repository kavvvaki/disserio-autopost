// Откат удаления: вернуть объекты из корзины R2. node r2_restore.mjs <ГГГГ-ММ-ДД> [ключ ...]
// Без списка ключей — всё за этот день. После восстановления уберите правило из r2_retire.json, иначе Worker продолжит отдавать 301/410.
import { bucket } from "./r2lib.mjs";
const [day, ...keys] = process.argv.slice(2);
if (!/^\d{4}-\d{2}-\d{2}$/.test(day || "")) { console.error("укажите дату корзины ГГГГ-ММ-ДД"); process.exit(2); }
const B = bucket();
let list = keys;
if (!list.length) {
  const { CLOUDFLARE_API_TOKEN: T, CLOUDFLARE_ACCOUNT_ID: A } = process.env;
  list = []; let cursor = "";
  do {
    const r = await fetch(`https://api.cloudflare.com/client/v4/accounts/${A}/r2/buckets/${process.env.R2_BUCKET || "disserio-pages"}/objects?prefix=${encodeURIComponent(`_trash/${day}/`)}&per_page=1000${cursor ? "&cursor=" + cursor : ""}`, { headers: { Authorization: `Bearer ${T}` } });
    const j = await r.json(); if (!j.success) throw new Error(JSON.stringify(j.errors));
    list.push(...j.result.map((o) => o.key.slice(`_trash/${day}/`.length))); cursor = j.result_info?.cursor || "";
  } while (cursor);
}
let n = 0; for (const k of list) { try { await B.restore(k, day); n++; } catch (e) { console.error(k, e.message); } }
console.log(`восстановлено: ${n} из ${list.length}`); if (n !== list.length) process.exit(1);
