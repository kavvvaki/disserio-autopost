// Engines of convert.disserio.com. Run after a change in this folder: npm ci && (cd ../../../../portfolio && npm ci) && node bundle.mjs [path to pandoc.wasm]
import { createRequire } from 'node:module'; import { fileURLToPath } from 'node:url'; import { dirname, join } from 'node:path'; import fs from 'node:fs'; import { execFileSync } from 'node:child_process';
const HERE = dirname(fileURLToPath(import.meta.url)), PF = join(HERE, '../../../../portfolio'), OUT = join(HERE, '../assets/lib'), { build } = createRequire(join(PF, 'package.json'))('esbuild'); fs.mkdirSync(OUT, { recursive: true });
const both = { nodePaths: [join(HERE, 'node_modules'), join(PF, 'node_modules')], bundle: true, minify: true, format: 'esm', target: 'es2022', legalComments: 'eof', loader: { '.lua': 'text', '.docx': 'binary' }, logLevel: 'warning', external: ['/assets/*', 'fs', 'path', 'crypto'] };
for (const [n, o] of [['docs', {}], ['pdfword', {}], ['pics', {}], ['worker', { format: 'iife', minify: false }]]) await build({ ...both, ...o, entryPoints: [join(HERE, `${n}.js`)], outfile: join(OUT, `${n}.js`) });
await build({ ...both, entryPoints: [join(PF, 'sites/textavera/app/light.js')], outfile: join(OUT, 'light.js') });
fs.copyFileSync(join(HERE, 'node_modules/libheif-js/libheif-wasm/libheif.wasm'), join(OUT, 'libheif.wasm'));
// Pandoc itself: 62 MB become 13 MB in two parts (a file on Cloudflare may not be over 25 MB).
const wasm = process.argv[2]; if (wasm) { execFileSync('python3', ['-c', `import sys,zstandard as z;b=open(sys.argv[1],'rb').read();p=z.ZstdCompressionParameters.from_level(22,window_log=25,enable_ldm=True);o=z.ZstdCompressor(compression_params=p).compress(b);h=len(o)//2+1;[open(sys.argv[2]+f'/pandoc-3.14-{i+1}.bin','wb').write(o[i*h:(i+1)*h]) for i in range(2)]`, wasm, OUT], { stdio: 'inherit' }); }
for (const f of fs.readdirSync(OUT)) console.log(f, fs.statSync(join(OUT, f)).size);
