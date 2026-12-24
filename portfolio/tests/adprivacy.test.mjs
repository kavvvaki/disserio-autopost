// Privacy pages must describe the ads the sites really show: both networks named, no promise to ask for consent.
import test from 'node:test';
import assert from 'node:assert/strict';
import { adPrivacy, AD_LOCALES } from '../tools/adtext.mjs';

const SITES = { 'animal-atlas': 'Faunary', 'home-planner': 'Roomtrace', 'fungi-atlas': 'Mycora', 'color-lab': 'Tintory', 'space-atlas': 'Stellary', 'name-atlas': 'Onomia' };
// "consent" in each language: the promise the pages no longer keep
const CONSENT = /consent|соглас|згод|келісім|consentim|einwilligung|zustimm|toestemming|toestaat|zgod|onay|izin ver|đồng ý|hỏi ý kiến|persetujuan|autoriz|si lo permites|se lo consenti|se você permitir|l’acceptez/i;
for (const [dir, brand] of Object.entries(SITES)) {
  const cfg = (await import(`../sites/${dir}/site.config.mjs`)).default;
  test(`${brand}: privacy matches the ads on the page`, async () => {
    assert.ok(cfg.ads.adsterra && cfg.ads.adsense);
    for (const loc of cfg.locales) {
      const body = dir === 'name-atlas' ? (await import('../sites/name-atlas/i18n/ui.mjs')).ui(loc).body.privacy : (await import(`../sites/${dir}/i18n/${loc}.mjs`)).default.pages.privacy.body;
      const html = adPrivacy(body, loc, brand);
      assert.match(html, /Adsterr/, `${loc}: Adsterra`); assert.match(html, /Google/, `${loc}: Google`);
      // Stellary's first paragraph asks permission for location, which is a real prompt and not about ads.
      const ads = dir === 'space-atlas' ? html.replace(/^<p>[\s\S]*?<\/p>/, '') : html;
      assert.doesNotMatch(ads, CONSENT, `${loc}: consent promise`);
      if (AD_LOCALES.includes(loc)) assert.ok(html.includes(brand), `${loc}: brand`);
      assert.equal((html.match(/<p>/g) || []).length, (html.match(/<\/p>/g) || []).length, `${loc}: markup`);
      assert.equal((html.match(/adssettings\.google\.com<\/a>/g) || []).length <= 1, true, `${loc}: one ad section`);
    }
  });
}
