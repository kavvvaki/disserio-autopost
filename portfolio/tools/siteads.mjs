// Adsterra on a site in one line of its page shell. Owner, 25.12.2026: every site except disserio.com carries the pop-up, Adsterra's own Social Bar (key social).
// The keys live in site.config.mjs: ads: { adsterra: { native, b300, b728, b320, social } }; without keys nothing is rendered.
// Kept free of ads: legal and contact pages, payment, paid reports, and the safety advice page.
import { adxBlock } from './adx.mjs';
const QUIET = /\/(privacy|terms|contact|report|full-report|pro|pricing|pay|safety)(\/|$)/;
export const siteAds = (cfg, loc, path) => (cfg.ads?.adsterra && !QUIET.test(path) ? adxBlock(cfg.ads.adsterra, loc) : '');
// Only the pop-up, no blocks in the page: for screens with a tool or a game.
export const popOnly = (a, loc, path) => (a?.social && !QUIET.test(path) ? adxBlock({ social: a.social }, loc) : '');
