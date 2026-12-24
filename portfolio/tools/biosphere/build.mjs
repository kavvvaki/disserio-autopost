// Builds BioSphere: the shared static export, then the root page gets the language order "saved choice, country, browser, English".
// Usage: node tools/biosphere/build.mjs
import { execFileSync } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';
import cfg from '../../sites/biosphere/site.config.mjs';
import { rootScript as shared } from '../locale.mjs';
import { rootScript } from '../mechanica/locale-country.mjs';
execFileSync(process.execPath, ['tools/static/export.mjs', 'biosphere'], { stdio: 'inherit' });
const locales = process.env.LOCALES ? process.env.LOCALES.split(',') : cfg.locales, f = `dist-static/${cfg.host}/index.html`, s = readFileSync(f, 'utf8'), old = shared(locales, cfg.defaultLocale);
if (!s.includes(old)) throw new Error('root script not found in index.html');
const out = s.replace(old, () => rootScript(locales, cfg.defaultLocale)).replace('<head><meta charset="utf-8">', (m) => `${m}<meta name="yandex-verification" content="${cfg.yandex}">`);
if (!out.includes('yandex-verification')) throw new Error('no place for the Yandex code in index.html');
writeFileSync(f, out);
