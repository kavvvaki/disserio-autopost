// Privacy pages must describe the ads the sites really show: both networks named. The question for Europe and the link that changes the answer
// are added to every privacy page by the static export (finishAds), so the texts of the sites themselves do not promise it.
import test from 'node:test';
import assert from 'node:assert/strict';
import { adPrivacy, AD_LOCALES } from '../tools/adtext.mjs';
import { finishAds } from '../tools/siteads.mjs';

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
test('the export adds the consent line to a privacy page, once, and nowhere else', () => {
  const cfg = { ads: { adsterra: { native: 'x' } } }, page = '<main><p>a</p></main>', h = finishAds(page, cfg, '/de/privacy/', 'de');
  assert.ok(h.includes('In Europa wird Werbung nur geladen') && h.includes('adx-consent')); assert.equal(finishAds(h, cfg, '/de/privacy/', 'de'), h); assert.equal(finishAds(page, cfg, '/de/', 'de'), page); assert.equal(finishAds(page, {}, '/de/privacy/', 'de'), page);
});
