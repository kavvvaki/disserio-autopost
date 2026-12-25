// Copies the scripts and styles that live pages use now into the new export. Page shards are deployed one after another,
// so for some minutes old pages meet the new main Worker: without this they would lose their styles.
// Usage: node tools/static/keep-assets.mjs faunary.disserio.com
import { existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
const host = process.argv[2]; const out = join(dirname(fileURLToPath(import.meta.url)), '../../dist-static', host); const seen = new Set(); let kept = 0;
for (const p of ['/en/', '/ru/', '/en/compare/', '/en/mammals/lion-140/']) {
  const r = await fetch(`https://${host}${p}`, { headers: { 'user-agent': 'disserio-deploy' } }).catch(() => null); if (!r?.ok) continue;
  for (const m of (await r.text()).matchAll(/"(\/assets\/[\w.-]+\.(?:js|css))"/g)) seen.add(m[1]);
}
for (const a of seen) { if (existsSync(join(out, a))) continue; const r = await fetch(`https://${host}${a}`).catch(() => null); if (!r?.ok || /html/.test(r.headers.get('content-type') || '')) continue; mkdirSync(dirname(join(out, a)), { recursive: true }); writeFileSync(join(out, a), Buffer.from(await r.arrayBuffer())); kept++; }
console.log(`keep-assets: ${seen.size} in use, ${kept} kept from the previous version`);
