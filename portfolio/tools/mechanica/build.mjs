// Builds Mechanica: the shared static export, then the root page gets Mechanica's own language order.
// Usage: node tools/mechanica/build.mjs
import { execFileSync } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';
import cfg from '../../sites/mechanica/site.config.mjs';
import { rootScript as shared } from '../locale.mjs';
import { rootScript } from './locale-country.mjs';
execFileSync(process.execPath, ['tools/static/export.mjs', 'mechanica'], { stdio: 'inherit' });
const f = `dist-static/${cfg.host}/index.html`, s = readFileSync(f, 'utf8'), old = shared(cfg.locales, cfg.defaultLocale);
if (!s.includes(old)) throw new Error('root script not found in index.html');
writeFileSync(f, s.replace(old, () => rootScript(cfg.locales, cfg.defaultLocale)));
