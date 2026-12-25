// Owner cabinet for admin.disserio.com: one private page (Cloudflare Access lets in only the owner's two Google
// accounts) built from DISSERIO/OWNER/cabinet.json and the list of portfolio sites. No passwords or secret values
// ever go into it; the registry only names them. Output: dist-static/owner/index.html.
import { readFileSync, writeFileSync, mkdirSync, readdirSync, existsSync } from 'node:fs';

const ROOT = new URL('../../', import.meta.url);
const C = JSON.parse(readFileSync(new URL('DISSERIO/OWNER/cabinet.json', ROOT), 'utf8'));
const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const sitesDir = new URL('portfolio/sites/', ROOT);
const sites = readdirSync(sitesDir).flatMap((d) => {
  const f = new URL(`${d}/site.config.mjs`, sitesDir); if (!existsSync(f)) return [];
  const m = readFileSync(f, 'utf8').match(/host:\s*'([^']+)'/); return m ? [[d, m[1]]] : [];
}).sort((a, b) => a[1].localeCompare(b[1]));
const tone = (s) => (/^Работает/.test(s) ? 'ok' : /проверке|Код стоит/.test(s) ? 'wait' : /Не актив|Отклон/.test(s) ? 'bad' : 'wait');
const link = (u, t) => `<a href="${esc(u)}" target="_blank" rel="noopener">${esc(t)}</a>`;

const html = `<!doctype html><html lang="ru"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="robots" content="noindex,nofollow"><title>Кабинет владельца — Disserio</title>
<style>
:root{--bg:#0E1014;--card:#171A21;--line:#262B36;--ink:#EDEFF5;--ink2:#A3AABB;--ok:#3BD68B;--wait:#F2B84B;--bad:#FF6B6B;--acc:#7FA7FF}
*{box-sizing:border-box}body{margin:0;background:var(--bg);color:var(--ink);font:15px/1.55 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif}
main{max-width:1100px;margin:0 auto;padding:28px 18px 60px}h1{font-size:1.7rem;margin:0 0 4px}h2{font-size:1.15rem;margin:34px 0 12px}
.sub{color:var(--ink2);margin:0 0 20px}a{color:var(--acc)}
.grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(240px,1fr));gap:10px}
.tile{display:block;padding:14px 16px;background:var(--card);border:1px solid var(--line);border-radius:12px;text-decoration:none;color:var(--ink);font-weight:600}.tile:hover{border-color:var(--acc)}
.todo{list-style:none;margin:0;padding:0;display:grid;gap:8px}.todo li{padding:12px 14px;background:var(--card);border:1px solid var(--line);border-left:3px solid var(--wait);border-radius:10px}
.todo small{color:var(--ink2);margin-left:6px}
.tbl{width:100%;border-collapse:collapse;background:var(--card);border:1px solid var(--line);border-radius:12px;overflow:hidden}
.tbl th,.tbl td{text-align:left;padding:10px 12px;border-bottom:1px solid var(--line);vertical-align:top}.tbl th{color:var(--ink2);font-weight:600;font-size:.85rem}
.tbl tr:last-child td{border-bottom:0}.st{display:inline-block;padding:2px 9px;border-radius:999px;font-size:.82rem;font-weight:700;white-space:nowrap}
.st.ok{background:rgba(59,214,139,.15);color:var(--ok)}.st.wait{background:rgba(242,184,75,.15);color:var(--wait)}.st.bad{background:rgba(255,107,107,.15);color:var(--bad)}
.muted{color:var(--ink2);font-size:.88rem}code{font-size:.85rem;color:#CFD6E6}
.wrap{overflow-x:auto}
@media (max-width:700px){.tbl.acc thead{display:none}.tbl.acc tr{display:block;border-bottom:1px solid var(--line);padding:8px 0}.tbl.acc td{display:block;border:0;padding:4px 12px}}
</style></head><body><main>
<h1>Кабинет владельца</h1><p class="sub">Всё по деньгам, доступам и сайтам Disserio в одном месте. Обновлено ${esc(C.updated)}. Пароли здесь не хранятся: они в Менеджере паролей Google.</p>
<h2>Нужно от вас</h2><ul class="todo">${C.todo.map(([t, s]) => `<li>${esc(t)}<small>${esc(s)}</small></li>`).join('')}</ul>
<h2>Быстрые ссылки</h2><div class="grid">${C.links.map(([t, u]) => `<a class="tile" href="${esc(u)}" target="_blank" rel="noopener">${esc(t)}</a>`).join('')}</div>
<h2>Деньги, реклама и партнёрки</h2><div class="wrap"><table class="tbl acc"><thead><tr><th>Сервис</th><th>Статус</th><th>Сайты</th><th>Вход</th><th>Код / ID</th><th>Как платит</th></tr></thead><tbody>
${C.accounts.map((a) => `<tr><td>${link(a.url, a.name)}<div class="muted">${esc(a.what)}</div></td><td><span class="st ${tone(a.status)}">${esc(a.status)}</span></td><td>${esc(a.sites)}</td><td>${esc(a.login)}</td><td>${a.code ? `<code>${esc(a.code)}</code>` : '—'}</td><td>${esc(a.pays)}</td></tr>`).join('\n')}
</tbody></table></div>
<h2>Админки сайтов</h2><div class="grid">${C.admins.map(([t, u]) => `<a class="tile" href="${esc(u)}" target="_blank" rel="noopener">${esc(t)}</a>`).join('')}</div>
<h2>Ключи в GitHub Secrets</h2><p class="muted">Только названия. Значения видит один GitHub.</p><div class="wrap"><table class="tbl"><thead><tr><th>Название</th><th>Для чего</th><th>Есть</th></tr></thead><tbody>
${C.secrets.map(([n, w, ok]) => `<tr><td><code>${esc(n)}</code></td><td>${esc(w)}</td><td><span class="st ${ok ? 'ok' : 'wait'}">${ok ? 'есть' : 'нет'}</span></td></tr>`).join('\n')}
</tbody></table></div>
<h2>Сайты (${sites.length})</h2><div class="grid">${sites.map(([d, h]) => `<a class="tile" href="https://${esc(h)}/" target="_blank" rel="noopener">${esc(h.replace('.disserio.com', ''))}<div class="muted">${esc(d)}</div></a>`).join('')}</div>
</main></body></html>`;

const out = new URL('dist-static/owner/', new URL('portfolio/', ROOT)); mkdirSync(out, { recursive: true });
writeFileSync(new URL('index.html', out), html);
writeFileSync(new URL('_headers', out), '/*\n  X-Robots-Tag: noindex, nofollow\n  Cache-Control: no-store\n  X-Frame-Options: DENY\n  Referrer-Policy: no-referrer\n');
writeFileSync(new URL('404.html', out), '<!doctype html><meta charset="utf-8"><title>404</title><p>Нет такой страницы. <a href="/">Кабинет</a></p>');
console.log(`owner cabinet: ${C.accounts.length} accounts, ${sites.length} sites`);
