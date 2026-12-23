// Design review by GPT: screenshots every portfolio site (desktop + phone), sends them with the site's CSS to the
// OpenAI Responses API and writes one markdown report. The key comes only from the OPENAI_API_KEY secret.
import { chromium } from 'playwright';
import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';

const KEY = process.env.OPENAI_API_KEY; const MODEL = process.env.REVIEW_MODEL || 'gpt-5.4';
if (!KEY) { console.log('OPENAI_API_KEY is not set: nothing to do'); process.exit(0); }
const SITES = [
  ['Amoria', 'amoria.disserio.com', 'amoria', ['/ru/', '/ru/pros/divorce/', '/ru/zodiac/leo-and-scorpio/']],
  ['Spend It All', 'spenditall.disserio.com', 'spend-it-all', ['/ru/', '/ru/item/dog-lifetime/', '/ru/live-on-a-million/']],
  ['Normal Life Office', 'normallife.disserio.com', 'normal-office', ['/ru/', '/ru/departments/', '/ru/certificates/']],
  ['Corporate BS', 'corporatebs.disserio.com', 'corporate-bs', ['/ru/', '/ru/phrases/', '/ru/meeting-bingo/']],
  ['Stellary', 'stellary.disserio.com', 'space-atlas', ['/ru/', '/ru/planets/']],
  ['Tintory', 'tintory.disserio.com', 'color-lab', ['/ru/']],
  ['Mycora', 'mycora.disserio.com', 'fungi-atlas', ['/ru/']],
  ['Faunary', 'faunary.disserio.com', 'animal-atlas', ['/ru/']],
  ['Roomtrace', 'planner.disserio.com', 'home-planner', ['/ru/']],
  ['Onomia', 'onomia.disserio.com', 'name-atlas', ['/ru/']],
];
const only = (process.env.REVIEW_SITES || '').split(',').map((s) => s.trim()).filter(Boolean);
const BRIEF = `Ты — арт-директор и UX-ревьюер студии, известной сильными нешаблонными сайтами. Владелец считает дизайн этих сайтов слабым: несовременно, мало картинок, нет завлекающего стиля, мало фишек, юмора и интереса. Дай жёсткий, конкретный разбор на русском:
1) Первое впечатление за 5 секунд (оценка 1–10 и почему).
2) Что выглядит дёшево, шаблонно или «сделано ИИ» — конкретные элементы на конкретных скриншотах.
3) Ошибки: наезжающий или обрезанный текст, пустоты, сломанная вёрстка на телефоне, нечитаемый контраст, неработающие на вид элементы.
4) Новая визуальная концепция для этого сайта: палитра (hex), шрифты с поддержкой кириллицы, композиция главного экрана, 3–5 эффектов или анимаций, какие картинки нужны.
5) Пять самых важных правок в порядке приоритета, каждая так, чтобы разработчик мог её сделать (селектор или блок, что именно поменять).
6) Идеи фишек и юмора, которые удержат посетителя.
Не хвали ради вежливости. Не советуй случайные клики по рекламе.`;
const browser = await chromium.launch();
const out = []; mkdirSync('review-shots', { recursive: true });
for (const [name, host, dir, paths] of SITES) {
  if (only.length && !only.includes(dir)) continue;
  const images = [];
  for (const [vw, vh, tag] of [[1440, 900, 'desktop'], [390, 844, 'phone']]) {
    const page = await browser.newPage({ viewport: { width: vw, height: vh }, deviceScaleFactor: 1 });
    for (const p of paths) {
      try {
        await page.goto(`https://${host}${p}`, { waitUntil: 'networkidle', timeout: 45000 }); await page.waitForTimeout(1500);
        const h = Math.min(2600, await page.evaluate(() => document.documentElement.scrollHeight));
        const buf = await page.screenshot({ type: 'jpeg', quality: 70, fullPage: true, clip: { x: 0, y: 0, width: vw, height: h } });
        images.push({ tag, p, b64: buf.toString('base64') });
      } catch (e) { console.log('shot failed', host, p, tag, e.message); }
    }
    await page.close();
  }
  let css = ''; const cssPath = `portfolio/sites/${dir}/brand/site.css`; if (existsSync(cssPath)) css = readFileSync(cssPath, 'utf8').slice(0, 14000);
  const content = [{ type: 'input_text', text: `${BRIEF}\n\nСайт: ${name} (https://${host}). Скриншоты: ${images.map((i) => `${i.tag} ${i.p}`).join('; ')}.\n\nCSS сайта (обрезан):\n${css}` },
    ...images.slice(0, 10).map((i) => ({ type: 'input_image', image_url: `data:image/jpeg;base64,${i.b64}`, detail: 'high' }))];
  const r = await fetch('https://api.openai.com/v1/responses', { method: 'POST', headers: { Authorization: `Bearer ${KEY}`, 'Content-Type': 'application/json' }, body: JSON.stringify({ model: MODEL, input: [{ role: 'user', content }], max_output_tokens: 6000 }) });
  const j = await r.json();
  if (!r.ok) { out.push(`## ${name}\n\nОшибка API ${r.status}: ${j.error?.message || 'unknown'}\n`); console.log('api error', r.status); continue; }
  const text = j.output_text || (j.output || []).flatMap((o) => o.content || []).map((c) => c.text || '').join('\n');
  out.push(`## ${name} — https://${host}\n\n${text}\n`);
  console.log('reviewed', name, j.usage ? JSON.stringify(j.usage) : '');
}
await browser.close();
const date = new Date().toISOString().slice(0, 10);
mkdirSync('DISSERIO/DEVELOPMENT/reviews', { recursive: true });
const file = `DISSERIO/DEVELOPMENT/reviews/design-review-${date}.md`;
writeFileSync(file, `# Ревью дизайна от ${MODEL} — ${date}\n\n${out.join('\n---\n\n')}`);
console.log('written', file);
