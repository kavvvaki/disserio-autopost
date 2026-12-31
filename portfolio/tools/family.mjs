// Plain links from the big catalogues to related Disserio sites, in the footer of every exported page.
// Why: on 31.12.2026 only disserio.com linked to the other sites. Googlebot fetched 4,935 live pages of Faunary in a day and 2 of Mechanica.
// Five related sites per host, not the whole list. The link text is the target's own home page title in the same language (family.json),
// so nothing is translated here. A site without that language is linked in English.
import { readFileSync } from 'node:fs';
export const TITLES = JSON.parse(readFileSync(new URL('./family.json', import.meta.url), 'utf8'));
export const RELATED = {
  faunary: ['mycora', 'evolunda', 'vallisea', 'biosphere', 'meridoa'],
  onomia: ['amoria', 'personascope', 'textavera', 'brickyear', 'mindaltis'],
  mycora: ['faunary', 'biosphere', 'atomerra', 'evolunda', 'meridoa'],
  tintory: ['planner', 'atomerra', 'brickyear', 'textavera', 'pastimo'],
  stellary: ['nadiroc', 'pulsaterra', 'mechanica', 'meridoa', 'atomerra'],
  planner: ['tintory', 'strutvia', 'brickyear', 'stowaria', 'mechanica'],
  amoria: ['personascope', 'onomia', 'mindaltis', 'gamenexus', 'meridoa'],
  normallife: ['corporatebs', 'spenditall', 'personascope', 'pastimo', 'orbiddle'],
  corporatebs: ['textavera', 'normallife', 'personascope', 'orbiddle', 'mindaltis'],
  spenditall: ['stowaria', 'gamenexus', 'normallife', 'orbiddle', 'stellary'],
};
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
export function familyLinks(host, loc) {
  const list = RELATED[host.split('.')[0]]; if (!list) return '';
  const a = list.map((s) => { const l = TITLES[s][loc] ? loc : 'en'; return `<a href="https://${s}.disserio.com/${l}/"${l === loc ? '' : ' lang="en" dir="ltr"'} style="color:inherit;text-decoration:underline;text-underline-offset:3px;padding:6px 0">${esc(TITLES[s][l])}</a>`; }).join('');
  return `<nav class="dsr-family" aria-label="Disserio" style="display:flex;flex-direction:column;align-items:flex-start;box-sizing:border-box;width:100%;max-width:1200px;margin:0 auto;padding:16px 20px;font-size:14px;line-height:1.4"><b>Disserio</b>${a}</nav>`;
}
/** Adds the block once, at the end of the last footer; a page without a footer stays as it is. */
export function withFamily(html, host, loc) {
  const at = html.lastIndexOf('</footer>'); if (at < 0 || html.includes('class="dsr-family"')) return html;
  return html.slice(0, at) + familyLinks(host, loc) + html.slice(at);
}
