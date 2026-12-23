// Fills data.mjs, extra.mjs and i18n/x.mjs with every translated language found in i18n/src/<loc>.json (build time only).
import { readdirSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { apply } from './i18n/tool.mjs';
import en from './i18n/en.mjs';
import * as D from './data.mjs';
import * as E from './extra.mjs';
import X from './i18n/x.mjs';
const SRC = join(dirname(fileURLToPath(import.meta.url)), 'i18n', 'src');
let files = []; try { files = readdirSync(SRC).filter((f) => /^[a-z]{2,3}\.json$/.test(f) && !['en.json', 'ru.json'].includes(f)); } catch {}
for (const f of files) apply(f.slice(0, -5), JSON.parse(readFileSync(join(SRC, f), 'utf8')), { en, D, E, X });
export const EXTRA_LOCALES = files.map((f) => f.slice(0, -5));
