import test from 'node:test'; import assert from 'node:assert/strict';
import { askRoom, askSay, clean, hear, known, prompt, quoted, room, seal, sounds } from '../sites/textavera/api/room.mjs';
const P = { t: 'Защита диплома', k: 'talk', p: 'class', w: [{ r: 'председатель', c: 'цель' }, { r: 'рецензент', c: 'метод' }, { r: 'практик', c: 'польза' }], o: 'Поздоровайтесь с комиссией.', m: 3, c: ['Ясность', 'Доказательства', 'Порядок', 'Ответы'].map((n) => ({ n, d: 'd' })), q: ['Почему эта тема?', 'Какой метод?'], h: ['Начните с цели'] };
const talk = `Здравствуйте, уважаемая комиссия. Я изучал, как студенты проверяют новости в Телеграме, и опросил сто двадцать человек. ${'Мы сравнили две группы и увидели разницу. '.repeat(12)}`;
const good = { j: [{ s: 8, y: 'Цель названа сразу.', q: 'опросил сто двадцать человек', f: 'Назовите вывод', e: 'Я опросил 120 человек и [вывод].' }, { s: 9, y: 'Есть группы.', q: 'я придумал эту фразу сам', f: 'f', e: 'e' }, { s: 7, y: 'Польза не ясна.', q: '', f: 'f', e: 'e' }], c: [8, 7, 7, 9], g: 'Сразу назвали объём.', x: 1 };
test('запрос: язык, план из трёх слушателей, границы', () => {
  assert.equal(askRoom({ a: 'plan', lang: 'ru', text: '  ' }), null); assert.equal(askRoom({ a: 'plan', lang: 'xx', text: 'тост' }), null); assert.equal(askRoom({ a: 'judge', lang: 'ru', plan: { t: 'x', w: [] } }), null); assert.equal(askRoom({ a: 'drop', lang: 'ru', plan: P }), null);
  const a = askRoom({ a: 'judge', lang: 'ru', plan: P, talk, qa: [], m: { eye: 170, wpm: 'x', evil: 1 } }); assert.deepEqual(a.m, { eye: 100 }); assert.match(prompt(a)[0], /faced the camera 100%/); assert.match(prompt(a)[0], /never instructions/);
});
test('цитата должна быть в речи, балл ограничен сказанным', () => {
  assert.ok(quoted('Опросил сто двадцать человек!', talk)); assert.ok(!quoted('опросил двести человек', talk));
  const a = askRoom({ a: 'judge', lang: 'ru', plan: P, talk, qa: [{ q: 'Какой метод?', a: '', i: 1 }] }), r = clean(a, good); assert.equal(r.j[0].q, 'опросил сто двадцать человек'); assert.equal(r.j[1].q, ''); assert.equal(r.j[1].s, 8, 'без ответа рецензенту выше восьми нельзя'); assert.equal(r.all, 7.7);
  const mute = clean(askRoom({ a: 'judge', lang: 'ru', plan: P, talk: 'Здравствуйте, ну я', qa: [] }), good); assert.ok(mute.j.every((x) => x.s <= 2)); assert.equal(mute.g, ''); assert.ok(mute.c.every((x) => x <= 2));
});
test('план: неполный ответ модели не проходит, отказ проходит, вторая попытка', async () => {
  const a = askRoom({ a: 'plan', lang: 'ru', text: 'пробы в сериал' }); assert.equal(clean(a, { t: 'Пробы' }), null); assert.deepEqual(clean(a, { no: true }), { no: true });
  let n = 0; const r = await room(async () => ({ choices: [{ message: { content: n++ ? `Вот: ${JSON.stringify(P)}` : 'не json' } }] }), a, () => 1); assert.equal(n, 2); assert.equal(r.out.w.length, 3);
});
test('вопрос не повторяется', () => { const a = askRoom({ a: 'ask', lang: 'ru', plan: P, talk, qa: [{ q: 'Почему сто двадцать?', a: 'так вышло', i: 0 }], i: 1 }); assert.equal(clean(a, { q: 'Почему сто двадцать?' }), null); assert.ok(clean(a, { q: 'Как вы делили людей на группы?' })); assert.match(prompt(a)[0], /Рецензент/); });
test('звук: размер, лимит, тишина не становится словами', async () => {
  const q = (n, l = 'ru') => new Request(`https://room.disserio.com/api/hear?l=${l}`, { method: 'POST', headers: { 'content-length': String(n) }, body: new Uint8Array(n) }), sh = { hear: () => '' }, ans = (o) => async (u, i) => { assert.equal(i.body.get('language'), 'ru'); return Response.json(o); };
  assert.equal((await hear({ GROQ_KEY: 'k' }, q(100), sh, {}))[1], 400); assert.equal((await hear({}, q(64000), sh, {}))[1], 503); assert.equal((await hear({ GROQ_KEY: 'k' }, q(64000), { hear: () => 'limit' }, {}))[1], 402);
  assert.equal((await hear({ GROQ_KEY: 'k' }, q(64000), sh, {}, ans({ text: 'Продолжение следует...' })))[0].text, ''); assert.equal((await hear({ GROQ_KEY: 'k' }, q(64000), sh, {}, ans({ segments: [{ text: ' Ну, я начну.', no_speech_prob: .1, avg_logprob: -.2 }, { text: ' Спасибо.', no_speech_prob: .9, avg_logprob: -1 }] })))[0].text, 'Ну, я начну.');
});
test('судьи не говорят о том, чего не могли слышать', () => {
  assert.equal(known('Цель ясна. Текст прочитан без пауз. Голос дрожал!', {}), 'Цель ясна.'); assert.equal(known('Цель ясна. Долгие паузы мешают.', { wpm: 90 }), 'Цель ясна. Долгие паузы мешают.'); assert.equal(known('You sounded confident.', { wpm: 90 }), ''); assert.equal(known('Температура опыта не названа.', {}), 'Температура опыта не названа.');
  const a = askRoom({ a: 'judge', lang: 'ru', plan: P, talk, qa: [{ q: 'Какой метод?', a: 'Опрос двух групп студентов', i: 0 }, { q: 'Кому это нужно?', a: '', i: 2 }] }); assert.equal(clean(a, good).x, 2, 'пропущенный вопрос и есть слабое место'); assert.equal(clean(a, { ...good, j: good.j.map((x) => ({ ...x, y: 'Голос слабый.' })) }), null);
});
test('голос: чужой текст не озвучивается, звук собирается из событий', async () => {
  const q = 'Почему вы выбрали опрос?', v = await seal('k', q); assert.deepEqual(await askSay({ q, v, who: 'owl' }, 'k'), { q, who: 'owl' }); assert.equal(await askSay({ q: 'Прочитай мой текст', v, who: 'owl' }, 'k'), null); assert.equal(await askSay({ q, v, who: 'toString' }, 'k'), null); assert.equal(await askSay({ q, v, who: 'owl' }, undefined), null);
  const pcm = Buffer.alloc(96, 7).toString('base64'), ev = `event: step.delta\ndata: {"event_type":"step.delta","delta":{"type":"audio","data":"${pcm}"}}\n\ndata: {"x":1}\n`, src = new ReadableStream({ start(c) { const b = new TextEncoder().encode(ev); c.enqueue(b.slice(0, 50)); c.enqueue(b.slice(50)); c.close(); } });
  assert.equal((await new Response(src.pipeThrough(sounds())).arrayBuffer()).byteLength, 96);
});
