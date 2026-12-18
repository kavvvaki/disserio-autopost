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
    const url = urlOf(k);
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

/** Адрес страницы для ключа R2: en/x/index.html → /en/x/ ; прочие файлы — /путь. */
export const urlOf = (key) => "/" + key.replace(/index\.html$/, "");

/** Проверка правил r2_retire.json до заливки. keys — ключи новой сборки R2, assetPaths — адреса из site/ (assets).
 *  Ошибки: источник не в разделах R2, источник всё ещё собирается, цель не существует, цепочки/петли, конфликт redirect+retired. */
export function validateRules(rules, keys, assetPaths, prefixes) {
  const errs = [], built = new Set(keys.map(urlOf)), assets = new Set(assetPaths);
  const red = rules.redirects || {}, ret = new Set(rules.retired || []);
  const inR2 = (u) => prefixes.includes(u.split("/")[1]);
  for (const [from, to] of Object.entries(red)) {
    if (!from.startsWith("/") || !from.endsWith("/")) errs.push(`${from}: адрес должен начинаться и заканчиваться на /`);
    if (!inR2(from)) errs.push(`${from}: не раздел R2 — редиректы assets задаются в site/_redirects`);
    if (built.has(from)) errs.push(`${from}: страница всё ещё собирается, редирект её скроет`);
    if (!(built.has(to) || assets.has(to) || /^https:\/\//.test(to))) errs.push(`${from} → ${to}: цели нет в сборке`);
    if (red[to]) errs.push(`${from} → ${to}: цепочка редиректов`);
    if (ret.has(from)) errs.push(`${from}: одновременно redirect и retired`);
  }
  for (const u of ret) {
    if (!inR2(u)) errs.push(`${u}: retired вне разделов R2`);
    if (built.has(u)) errs.push(`${u}: retired, но страница всё ещё собирается`);
  }
  return errs;
}
