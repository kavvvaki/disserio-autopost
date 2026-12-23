// Bundles the observatory prototype into dist/ (self-contained folder: html, css, js, textures, fonts, thumbnails).
import { build } from '../../../../portfolio/node_modules/esbuild/lib/main.js';
import { mkdirSync, copyFileSync, readdirSync, rmSync, existsSync } from 'node:fs';
import { dirname, join } from 'node:path'; import { fileURLToPath } from 'node:url';
const H = dirname(fileURLToPath(import.meta.url)); const D = join(H, 'dist'); const SITE = join(H, '../../../../portfolio/sites/space-atlas');
rmSync(D, { recursive: true, force: true }); for (const d of ['tex', 'img', 'fonts']) mkdirSync(join(D, d), { recursive: true });
await build({ entryPoints: [join(H, 'app.js')], bundle: true, minify: true, format: 'esm', outfile: join(D, 'app.js'), nodePaths: [join(H, '../../../../portfolio/node_modules')], loader: { '.json': 'json' }, logLevel: 'warning' });
for (const f of ['index.html', 'style.css']) copyFileSync(join(H, f), join(D, f));
for (const f of readdirSync(join(SITE, 'brand/tex'))) if (f.endsWith('.webp')) copyFileSync(join(SITE, 'brand/tex', f), join(D, 'tex', f));
for (const f of readdirSync(join(SITE, 'brand/planets'))) if (f.endsWith('-200.webp')) copyFileSync(join(SITE, 'brand/planets', f), join(D, 'img', f));
const F = '/tmp/fnt/node_modules';
const fonts = { 'spectral-200-cyr': '@fontsource/spectral/files/spectral-cyrillic-200-normal.woff2', 'spectral-200-lat': '@fontsource/spectral/files/spectral-latin-200-normal.woff2', 'spectral-300-cyr': '@fontsource/spectral/files/spectral-cyrillic-300-normal.woff2', 'spectral-300-lat': '@fontsource/spectral/files/spectral-latin-300-normal.woff2',
  'geologica-cyr': '@fontsource-variable/geologica/files/geologica-cyrillic-wght-normal.woff2', 'geologica-lat': '@fontsource-variable/geologica/files/geologica-latin-wght-normal.woff2', 'jb-cyr': '@fontsource-variable/jetbrains-mono/files/jetbrains-mono-cyrillic-wght-normal.woff2', 'jb-lat': '@fontsource-variable/jetbrains-mono/files/jetbrains-mono-latin-wght-normal.woff2' };
for (const [k, v] of Object.entries(fonts)) { if (!existsSync(join(F, v))) throw new Error(`font missing ${v}`); copyFileSync(join(F, v), join(D, 'fonts', `${k}.woff2`)); }
console.log('built', D);
