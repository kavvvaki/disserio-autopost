import { ALL_LOCALES, BASE_LOCALES, MORE_LOCALES } from './render.mjs';
// 40 languages do not fit one free assets-only Worker (20,000 files), so later locales live on two more Workers,
// each bound to its own /<locale>/* routes on the same host (a route beats the custom domain on that path).
const built = new Set(ALL_LOCALES);
export default {
  id: 'fungi-atlas',
  host: 'mycora.disserio.com',
  brand: { name: 'Mycora' },
  locales: ALL_LOCALES,
  shards: [
    { worker: 'site-mycora-s2', locales: MORE_LOCALES.slice(0, 13).filter((l) => built.has(l)) },
    { worker: 'site-mycora-s3', locales: MORE_LOCALES.slice(13).filter((l) => built.has(l)) },
  ],
  shardOf: 'mycora', // deploy/<name> of the main Worker
  baseLocales: BASE_LOCALES,
  defaultLocale: 'en',
  indexable: true,
  delivery: 'assets', // exported by tools/static/export.mjs, served by an assets-only Worker (free, unlimited)
  css: ['brand/fonts.css', 'brand/myco.css', 'brand/home.css', 'brand/dark.css'],
  scripts: { 'app.js': 'app/app.js' },
  rootBg: '#f1f5ed',
  ads: { top: true, adsense: 'ca-pub-6333627116855311', adsterra: { native: 'bcf1e256fbad08007629d0ea38c0ab1d', b300: 'e7a88fc3c7a596862b36dd108a068f12', b728: '91270b2a75641e8eab38ffe8d2c5a2a6', b320: '4cab6c1df756a3f048851d5cb1ad755e', social: 'd32c3d4a774ddb935eb333947ed1276f' } },
  indexnow: true,
};
