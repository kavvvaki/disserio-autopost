import { ALL_LOCALES } from './render.mjs';
export default {
  id: 'amoria',
  host: 'amoria.disserio.com',
  brand: { name: 'Amoria' },
  locales: ALL_LOCALES,
  defaultLocale: 'en',
  indexable: true,
  delivery: 'assets',
  css: ['brand/fonts.css', 'brand/site.css', 'brand/dark.css'],
  scripts: { 'app.js': 'app/app.js' },
  rootBg: '#FAF4F0',
  ads: { top: true, adsense: 'ca-pub-6333627116855311', adsterra: { native: '92c83d8538ac1a2ed1ecbcc49743d9a1', b300: '12d0b9570b5bc4804d4b8348a46630b2', b728: 'a79babe6950e0d3059d696b26465a613', b320: 'eaaa97da0dfc0d0f3a52bc2a7dcd0bc5', social: '4b9c8d1d5b3894a57ef300e14af7537b' } },
  indexnow: true,
};
