// Чистая логика сверки манифестов R2 (без сети) — чтобы её можно было проверить тестами.
// old, fresh: { ключ: sha1 }. protect: ключи, которые никогда не удаляются автоматически.
export const PROTECT = new Set(["_manifest.json", "_stale.json"]);

/** Что загрузить, что пропустить, что устарело (есть в бакете по прошлому манифесту, но нет в новой сборке). */
export function plan(old, fresh) {
  const upload = [], same = [], stale = [];
  for (const [k, h] of Object.entries(fresh)) (old[k] === h ? same : upload).push(k);
  for (const k of Object.keys(old)) if (!(k in fresh) && !PROTECT.has(k)) stale.push(k);
  return { upload: upload.sort(), same: same.sort(), stale: stale.sort() };
}

/** Какие устаревшие ключи можно убрать (в корзину _trash/), если удаление явно включено.
 *  HTML-страницу убираем, только если для её адреса есть проверенный редирект или она явно снята (retired),
 *  иначе адрес из поиска превратится в 404. Остальные файлы (картинки, xml) — по тем же правилам. */
export function deletable(stale, { redirects = {}, retired = [] } = {}) {
  const ret = new Set(retired), ok = [], keep = [];
  for (const k of stale) {
    const url = "/" + k.replace(/index\.html$/, "");
    (redirects[url] || ret.has(url) || ret.has(k) ? ok : keep).push(k);
  }
  return { ok, keep };
}

/** Новый манифест: загруженное сейчас + устаревшие, которые ещё лежат в бакете (чтобы не потерять их из отчётов). */
export function nextManifest(old, fresh, removed) {
  const out = { ...fresh }, gone = new Set(removed);
  for (const [k, h] of Object.entries(old)) if (!(k in fresh) && !gone.has(k) && !PROTECT.has(k)) out[k] = h;
  return out;
}
