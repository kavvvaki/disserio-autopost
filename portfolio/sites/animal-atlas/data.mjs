// Worker-embedded index (small); per-entity data goes to static shards via data/build.mjs.
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import cfg from './site.config.mjs';
import { buildAnimalData } from './data/build.mjs';
const ROOT = join(dirname(fileURLToPath(import.meta.url)), '../..');
export const buildData = (log) => buildAnimalData({ out: join(ROOT, 'dist', cfg.host), locales: cfg.locales, log });
