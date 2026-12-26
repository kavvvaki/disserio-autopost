// Ad hosts that automated checks must never contact: a robot's ad views count as invalid traffic.
// The Adsterra host must match HOST in portfolio/tools/adx.mjs (tests/visual_qa_ads.test.mjs checks it).
const AD_HOSTS = ['bauval.org', 'googlesyndication.com', 'doubleclick.net', 'googleadservices.com', 'adtrafficquality.google'];
export function isAd(url) {
  let host; try { host = new URL(url).hostname; } catch { return false; }
  return AD_HOSTS.some((d) => host === d || host.endsWith(`.${d}`));
}
// Visitor counters. Until 26.12.2026 this check ran around the clock and showed up in Web Analytics as 22 000 "visitors" a day.
export function isStats(url) {
  let u; try { u = new URL(url); } catch { return false; }
  return u.hostname === 'static.cloudflareinsights.com' || u.pathname.startsWith('/cdn-cgi/rum');
}
