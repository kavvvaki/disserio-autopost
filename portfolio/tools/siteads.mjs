// Adsterra on a site in one line of its page shell. Owner, 25.12.2026: every site except disserio.com carries the pop-up, Adsterra's own Social Bar (key social).
// The keys live in site.config.mjs: ads: { adsterra: { native, b300, b728, b320, social } }; without keys nothing is rendered.
// Kept free of ads: legal and contact pages, payment, paid reports, and the safety advice page.
import { adxBlock, adTop, consentLink, gateGoogle } from './adx.mjs';
import { account } from './acct.mjs';
import { adEntry } from './adentry.mjs';
export const QUIET = /\/(privacy|terms|contact|report|full-report|pro|pricing|pay|safety|quake)(\/|$)/;
export const siteAds = (cfg, loc, path) => (cfg.ads?.adsterra && !QUIET.test(path) ? adxBlock(cfg.ads.adsterra, loc) : '');
// Only the pop-up, no blocks in the page: for screens with a tool or a game.
export const popOnly = (a, loc, path) => (a?.social && !QUIET.test(path) ? adxBlock({ social: a.social }, loc) : '');
// Last gate of the static export: whatever a site's shell does, its quiet pages leave the build with no ad code of either network.
export const noAds = (html) => html.replace(/<aside class="adx"[\s\S]*?<\/aside>\s*<script>\(function\(\)\{var a=document\.querySelector\('\[data-adx\]'\)[\s\S]*?<\/script>/g, '').replace(/<script async src="https:\/\/pagead2\.googlesyndication\.com[^>]*><\/script>/g, '');
/** One pass over every page of the static export: Google waits for consent in Europe, the privacy page can change the answer, and sites with ads.top get the line under the header. */
export function finishAds(html, cfg, path, loc) {
  let h = gateGoogle(html);
  if (cfg.ads?.adsterra && /\/privacy\/$/.test(path) && !h.includes('adx-choice')) { const m = h.lastIndexOf('</main>'), i = h.lastIndexOf('</p>', m); if (i > 0) h = h.slice(0, i + 4) + consentLink(loc) + h.slice(i + 4); }
  if (cfg.ads?.top && !h.includes('id="adx-top"') && /data-adx='[^']*"b":"[0-9a-f]{32}"/.test(h)) h = h.replace(/<main[ >]/, (m) => adTop(loc) + m);
  if (cfg.ads?.entry && !QUIET.test(path) && h.includes('data-adx=')) { const i = h.lastIndexOf('</body>'); if (i > 0) h = h.slice(0, i) + adEntry(cfg.ads.adsterra, loc) + h.slice(i); }
  return account(h, cfg.host, loc, path);
}
