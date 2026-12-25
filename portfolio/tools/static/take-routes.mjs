// Moves a host from one Worker to another without a gap.
//   start:  if the host's "/*" route still belongs to <from>, the new Worker is deployed without routes and gets only
//           /assets/* and /c/*, so the page shards that are deployed next find their files. Prints "moving" as the last line.
//   finish: hands "/*" over in place and drops the temporary routes.
// When there is nothing to move, both do nothing. Usage: node tools/static/take-routes.mjs start|finish deploy/faunary/wrangler.jsonc disserio-portfolio
import { readFileSync, writeFileSync, rmSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
const [step, file, from] = process.argv.slice(2); const token = process.env.CLOUDFLARE_API_TOKEN;
if (!token) { console.log('take-routes: no token, skipped'); process.exit(0); }
const cfg = JSON.parse(readFileSync(file, 'utf8').split('\n').filter((l) => !/^\s*\/\//.test(l)).join('\n'));
const api = async (path, init = {}) => { const r = await fetch(`https://api.cloudflare.com/client/v4${path}`, { ...init, headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' } }); const j = await r.json(); if (!j.success) throw new Error(`${path}: ${JSON.stringify(j.errors)}`); return j.result; };
const main = cfg.routes.find((r) => r.zone_name); const host = main.pattern.replace('/*', ''); const temp = [`${host}/assets/*`, `${host}/c/*`];
const [z] = await api(`/zones?name=${main.zone_name}`); const R = `/zones/${z.id}/workers/routes`;
const routes = await api(R); const held = routes.find((r) => r.pattern === main.pattern && r.script === from);
if (!held) { console.log('take-routes: nothing to move'); process.exit(0); }
if (step === 'start') {
  const tmp = file.replace(/[^/]+$/, '_noroutes.json'); writeFileSync(tmp, JSON.stringify({ ...cfg, routes: undefined }));
  try { execFileSync('npx', ['wrangler', 'deploy', '--config', tmp], { stdio: 'inherit' }); } finally { rmSync(tmp, { force: true }); }
  for (const pattern of temp) if (!routes.some((r) => r.pattern === pattern)) await api(R, { method: 'POST', body: JSON.stringify({ pattern, script: cfg.name }) });
  console.log('moving');
} else {
  await api(`${R}/${held.id}`, { method: 'PUT', body: JSON.stringify({ pattern: main.pattern, script: cfg.name }) }); console.log(`take-routes: ${main.pattern}: ${from} → ${cfg.name}`);
  for (const r of routes) if (temp.includes(r.pattern) && r.script === cfg.name) await api(`${R}/${r.id}`, { method: 'DELETE' });
}
