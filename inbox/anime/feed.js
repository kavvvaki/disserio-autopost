// Разбор заголовков официальных каналов: серия, трейлер или отрывок. Заменяет sort1 из hub.js (там оставить: export { sort1 } from './feed.js')
const EP = /(?:\bep(?:isode)?s?\.?\s*|#|第\s*|tập\s*|ตอนที่\s*|episodio\s*|episódio\s*|épisode\s*|folge\s*|\s-\s)0*(\d{1,4})(?!\d)/i, EPJ = /[<＜〈]?0*(\d{1,4})(?:\s*[~〜～-]\s*\d{1,4})?\s*[話话集](?!馬|数)/, GEN = /^(?:limited time streaming|期間限定配信|new episode!?|live now|official)$/i;
// Анонс важнее номера серии: «次回予告 #13» и «Pratinjau … Episode 13» это не серия
const PV = /\b(trailers?|teaser|preview|promo|cm\d*|spot)\b|(?:^|[^a-z])pv(?:[^a-z]|$)|(?:^|[\s｜|_])ts\d|tráiler|予告|預告|预告|特報|開播|开播|pratinjau|cuplikan|ตัวอย่าง|放送開始|akan ditayang/i;
const CLIP = /#shorts?|highlight|\bclips?\b|\bMV\b|opening|ending|\bOP\b|\bED\b|ノンクレジット|creditless|live\s?stream|marathon|unboxing|精華|精彩|片段|花絮|compilation|recap|khoảnh khắc|podcast|ラジオ|radio|interview|fancam|behind the scenes|片尾曲|片頭曲|片头曲|插曲|主題歌|ไฮไลท์|ไฮไลต์|happy new year|medley|コメント映像|舞台挨拶|live now/i;
const FULL = /(?:full|complete|all|semua|todos los) (?:episodes?|episode|episodios)|tập đầy đủ|全集|全話|มัดรวมทุกตอน/i;
export function sort1(title) {
  const s = title.normalize('NFKC'), m = s.match(EP) || s.match(EPJ), full = FULL.test(s), kind = CLIP.test(s) ? 'clip' : PV.test(s) && !(m && /【EN Dub】|\[(?:sub|dub)/i.test(s)) ? 'pv' : m || full ? 'ep' : 'clip';
  const book = s.match(/[《『「]([^》』」]{2,80})[》』」]/)?.[1];
  let show = s.replace(/[【\[(（][^】\])）]*[】\])）]/g, ' ').replace(/^\s*["“][^"”]+["”]\s*-\s*/, '').replace(/[《》「」『』⟪⟫]/g, ' ').split(/\s[|｜│]\s|\||｜|│/).map((y) => y.trim()).filter((y) => y && !GEN.test(y) && !/^(?:ep(?:isode)?\.?\s*)?#?[\d\s~-]+$/i.test(y))[0] || s; if (m && /[\[【][^\]】]*\d[^\]】]*[\]】]/.test(s.slice(0, 40)) && !book) show = show.replace(/\s-\s.*$/, ''); show = show.replace(/^期間限定配信\s*/, '').replace(EP, ' ').replace(EPJ, ' ').replace(/\s-\s*[話话集]?\s*$/, ' ').replace(/[話话集]\s*$/, ' ').replace(/#\S+/g, '').replace(/\p{Extended_Pictographic}|\p{Regional_Indicator}|\uFE0F/gu, '').replace(/\b(?:sub\/dub|vietsub|eng? sub)\b/gi, '').replace(/\s+/g, ' ').replace(/^[\s\-–:!！]+|[\s\-–:<>]+$/g, '').slice(0, 120);
  if (book && (show.length > 60 || kind !== 'ep')) show = book.trim();
  return { kind, ep: m ? +m[1] : null, show: show || s.slice(0, 80) };
}
// Не аниме: концерты, живые спектакли, продажа дисков. Для ленты новостей
export const offtopic = (title) => /concert|ライブビューイング|in cinemas|舞台挨拶|Blu-?ray|DVD|発売|予約受付|POP ?UP|グッズ|イベント開催|fan ?meeting|K-?POP|NCT|2PM/i.test(title.normalize('NFKC')) && !/放送開始|第\s*\d+\s*話|\bPV\d*\b|予告/.test(title.replace(/Blu-?ray|DVD/gi, '').replace(/.*(concert|ライブビューイング).*/i, ''));
// Заголовок новости собираем из фактов на языке читателя: без машинного перевода и без японского текста на английской странице
export const WN = { pv: ['Новый трейлер: {x}', 'New trailer: {x}', '新PV公開：{x}'], ep: ['{x}: вышла серия {n}', '{x}: episode {n} is out', '{x} 第{n}話 配信開始'], ep0: ['{x}: серии доступны', '{x}: episodes are available', '{x} 配信中'], next: ['{x}: анонс следующей серии', '{x}: preview of the next episode', '{x} 次回予告'], clip: ['{x}: новое видео студии', '{x}: a new video from the studio', '{x} 新着動画'], mus: ['{x}: музыка из аниме', '{x}: music from the anime', '{x} 主題歌・音楽'] };
export const headline = (tr, l, title, name, e = sort1(title)) => { const s = title.normalize('NFKC'), k = /次回|pratinjau|next (?:time|episode)/i.test(s) ? 'next' : /ノンクレジット|\bOP\b|\bED\b|opening|ending|主題歌|片尾曲|片頭曲|\bMV\b/i.test(s) ? 'mus' : e.kind === 'ep' ? (e.ep != null ? 'ep' : 'ep0') : e.kind; return tr(l, WN[k]).replace('{x}', name || (k === 'mus' ? [...s.matchAll(/[《『「]([^》』」]{2,80})[》』」]/g)].at(-1)?.[1] : '') || e.show).replace('{n}', e.ep ?? ''); };
// Озвучка видна по заголовку: у одного канала бывает и то и другое
export const isDub = (title) => /(?<!jp )(?<!japanese )\bdub\b|พากย์|國語|lồng tiếng/i.test(title);
// Смешанный канал: читателю без японского и китайского не показываем название иероглифами
export const readable = (l, show) => ['ja', 'zh', 'zh-tw'].includes(l) || !/[\u3040-\u30ff\u3400-\u9fff]/.test(show);
