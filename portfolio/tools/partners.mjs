// Ownership tag for the Mitgo/Admitad cabinet, only on the root and the language home pages.
import { readFileSync } from 'node:fs';

const P = JSON.parse(readFileSync(new URL('./partners.json', import.meta.url), 'utf8'));
export const mitgoTag = (host) => (P.mitgo[host] ? `<meta name="mitgo-verification" content="${P.mitgo[host]}">` : '');
export const withMitgo = (html, host, path) => (/^\/([a-z-]+\/)?$/i.test(path) && mitgoTag(host) ? html.replace('</head>', `${mitgoTag(host)}</head>`) : html);

// Amazon block "for this topic": English pages only (the links lead to amazon.com), never on a home page or on quiet pages (legal, contact, paid, safety).
// Four goods out of the site's list, chosen by the address, so that neighbouring pages show different ones.
import { QUIET } from './siteads.mjs';
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
const CSS = '.shp{box-sizing:border-box;width:min(1160px,100% - 32px);margin:44px auto 28px;font-size:16px;line-height:1.45;text-align:start}.shp h2{font-size:1.3em;margin:0 0 14px}.shp ul{list-style:none;margin:0;padding:0;display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,230px),1fr));gap:12px}.shp li{margin:0;display:grid}.shp a{display:grid;grid-template-rows:auto 1fr auto;gap:6px;padding:16px 18px;border-radius:14px;border:1px solid color-mix(in srgb,currentColor 20%,transparent);background:color-mix(in srgb,currentColor 5%,transparent);color:inherit;text-decoration:none;transition:transform .2s,background .2s}.shp a:hover{transform:translateY(-3px);background:color-mix(in srgb,currentColor 10%,transparent)}.shp a:focus-visible{outline:2px solid currentColor;outline-offset:3px}.shp b{font-size:1.02em}.shp span{font-size:.92em;opacity:.82}.shp i{font-style:normal;font-weight:700;font-size:.88em;margin-top:4px}.shp p{font-size:.84em;opacity:.78;margin:12px 0 0;max-width:none}@media(prefers-reduced-motion:reduce){.shp a{transition:none}.shp a:hover{transform:none}}';
export const amazonUrl = (query) => `https://www.amazon.com/s?k=${encodeURIComponent(query).replace(/%20/g, '+')}&tag=${P.amazon.tag}`;
export function withShop(html, host, path) {
  const s = P.shop[host]; if (!s || !/^\/en\/./.test(path) || QUIET.test(path)) return html;
  const at = html.lastIndexOf('<footer'); if (at < 0) return html;
  let h = 0; for (const c of path) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  const n = s.items.length, items = [0, 1, 2, 3].map((i) => s.items[(h + i) % n]);
  const block = `<aside class="shp" aria-label="Affiliate links"><style>${CSS}</style><h2>${esc(s.title)}</h2><ul>${items.map(([t, why, q]) => `<li><a href="${esc(amazonUrl(q))}" target="_blank" rel="sponsored nofollow noopener"><b>${esc(t)}</b><span>${esc(why)}</span><i>See on Amazon →</i></a></li>`).join('')}</ul><p>Affiliate links. As an Amazon Associate I earn from qualifying purchases. The price for you is the same.</p></aside>`;
  return html.slice(0, at) + block + html.slice(at);
}
