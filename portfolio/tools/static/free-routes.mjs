// Before a shard Worker is deployed, frees its route patterns if another Worker of the same site still holds
// them (shards were re-cut: /pt/* moves from site-onomia-s2 to site-onomia-s5). Only routes whose pattern is
// exactly one of the shard's patterns and whose Worker name starts with the same site prefix are deleted.
// Usage: node tools/static/free-routes.mjs dist-static/_shards/site-onomia-s5.jsonc
// Needs CLOUDFLARE_API_TOKEN (GitHub Secret); prints only patterns and Worker names.
import { readFileSync } from 'node:fs';

const cfg = JSON.parse(readFileSync(process.argv[2], 'utf8'));
const token = process.env.CLOUDFLARE_API_TOKEN;
if (!token) { console.log('free-routes: no token, skipped'); process.exit(0); }
const api = async (path, init = {}) => {
  const r = await fetch(`https://api.cloudflare.com/client/v4${path}`, { ...init, headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' } });
  const j = await r.json().catch(() => ({})); if (!j.success) throw new Error(`${path}: ${JSON.stringify(j.errors || r.status)}`); return j.result;
};
const prefix = cfg.name.replace(/-s\d+$/, '');
const byZone = new Map(); for (const r of cfg.routes || []) { if (!byZone.has(r.zone_name)) byZone.set(r.zone_name, new Set()); byZone.get(r.zone_name).add(r.pattern); }
try {
  for (const [zone, pats] of byZone) {
    const [z] = await api(`/zones?name=${encodeURIComponent(zone)}`); if (!z) continue;
    for (const rt of await api(`/zones/${z.id}/workers/routes`)) {
      if (pats.has(rt.pattern) && rt.script && rt.script !== cfg.name && rt.script.startsWith(prefix)) {
        await api(`/zones/${z.id}/workers/routes/${rt.id}`, { method: 'DELETE' });
        console.log(`free-routes: ${rt.pattern} released from ${rt.script} for ${cfg.name}`);
      }
    }
  }
} catch (e) { console.log(`free-routes: ${e.message}`); }
