// Owner's rule of 24.12.2026: a site that sells something never carries the pop-up banner (Adsterra Social Bar).
import test from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, existsSync } from 'node:fs';

const sites = new URL('../sites/', import.meta.url);
for (const id of readdirSync(sites).filter((d) => existsSync(new URL(`${d}/pay/`, sites)))) {
  test(`${id}: no pop-up banner on a paid site`, async () => {
    const cfg = (await import(new URL(`${id}/site.config.mjs`, sites))).default;
    assert.equal(cfg.ads?.adsterra?.social || null, null);
  });
}
