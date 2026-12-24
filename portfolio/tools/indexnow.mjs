// Submits every sitemap URL of each portfolio host to IndexNow (Bing, Yandex, Seznam, Naver).
// node tools/indexnow.mjs            → every Worker host in wrangler.jsonc
// node tools/indexnow.mjs host ...   → only the hosts given (static sites deploy step)
import { readFileSync } from 'node:fs';
const cfg = readFileSync(new URL('../wrangler.jsonc', import.meta.url), 'utf8');
const key = /"INDEXNOW_KEY":\s*"([a-f0-9]+)"/.exec(cfg)?.[1];
const args = process.argv.slice(2).filter((h) => /^[a-z0-9-]+\.disserio\.com$/.test(h));
const hosts = args.length ? args : [...new Set([...cfg.matchAll(/"pattern":\s*"([a-z0-9-]+\.disserio\.com)/g)].map((m) => m[1]))];
for (const host of hosts) {
  const index = await (await fetch(`https://${host}/sitemap.xml`)).text();
  const maps = [...index.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
  let urls = index.includes('<urlset') ? maps.splice(0) : []; // a small site: one sitemap with the pages themselves
  // Per-locale core sitemaps always; static entity sitemaps (xx-N.xml) only with INDEXNOW_ALL=1.
  for (const m of maps.filter((x) => process.env.INDEXNOW_ALL || !/\/sitemaps\/[a-z]{2}-\d+\.xml$/.test(x))) urls.push(...[...(await (await fetch(m)).text()).matchAll(/<loc>([^<]+)<\/loc>/g)].map((x) => x[1]));
  for (let i = 0; i < urls.length; i += 10000) {
    const r = await fetch('https://api.indexnow.org/indexnow', { method: 'POST', headers: { 'content-type': 'application/json; charset=utf-8' }, body: JSON.stringify({ host, key, keyLocation: `https://${host}/${key}.txt`, urlList: urls.slice(i, i + 10000) }) });
    console.log(`${host}: ${Math.min(i + 10000, urls.length)}/${urls.length} → HTTP ${r.status}`);
  }
}
