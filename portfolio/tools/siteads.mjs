// Adsterra on a site in one line of its page shell. Owner, 25.12.2026: every site except disserio.com carries the large pop-up window.
// The keys live in site.config.mjs: ads: { adsterra: { native, b300, b728, b320, pop, social } }; without keys nothing is rendered.
// Kept free of ads: legal and contact pages, payment, paid reports, and the safety advice page.
import { adxBlock } from './adx.mjs';
const QUIET = /\/(privacy|terms|contact|report|pay|safety)(\/|$)/;
export const siteAds = (cfg, loc, path) => (cfg.ads?.adsterra && !QUIET.test(path) ? adxBlock(cfg.ads.adsterra, loc) : '');
// Only the window, no blocks in the page: for screens with a tool or a game.
export const popOnly = (a, loc, path) => { const pop = a?.pop || (a?.social && a.b300); return pop && !QUIET.test(path) ? adxBlock({ pop, social: a.social }, loc) : ''; };
