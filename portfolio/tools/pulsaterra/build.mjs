// Builds Pulsaterra: the shared static export, then the root page gets the language order "saved choice, country, browser, English".
// Usage: node tools/pulsaterra/build.mjs
import { execFileSync } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';
import cfg from '../../sites/pulsaterra/site.config.mjs';
import { rootScript as shared } from '../locale.mjs';
import { rootScript } from '../mechanica/locale-country.mjs';
execFileSync(process.execPath, ['tools/static/export.mjs', 'pulsaterra'], { stdio: 'inherit' });
const locales = process.env.LOCALES ? process.env.LOCALES.split(',') : cfg.locales, f = `dist-static/${cfg.host}/index.html`, s = readFileSync(f, 'utf8'), old = shared(locales, cfg.defaultLocale);
if (!s.includes(old)) throw new Error('root script not found in index.html');
writeFileSync(f, s.replace(old, () => rootScript(locales, cfg.defaultLocale, true)).replace('<meta charset="utf-8">', '<meta charset="utf-8"><meta name="yandex-verification" content="455663ab5b0a2ae9">'));
