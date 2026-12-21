// Worker/publisher index (small); per-plant data goes to static shards via data/build.mjs.
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import cfg from './site.config.mjs';
import { buildPlantData } from './data/build.mjs';
const ROOT = join(dirname(fileURLToPath(import.meta.url)), '../..');
export const buildData = (log) => buildPlantData({ out: join(ROOT, 'dist', cfg.host), locales: cfg.locales, log });
