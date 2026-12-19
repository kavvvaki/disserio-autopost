/* write.disserio.com — проверка и обработка текста целиком в браузере. Работает и в Node (для тестов). */
(function (root) {
  "use strict";
  const L = "\\p{L}";
  const reWord = /[\p{L}\p{N}]+(?:[-'’][\p{L}\p{N}]+)*/gu;

  function detect(text, ui) {
    const cyr = (text.match(/[\u0400-\u04FF]/g) || []).length, lat = (text.match(/[A-Za-z]/g) || []).length;
    if (!cyr && !lat) return ui || "ru";
    if (lat > cyr * 1.5) return "en";
    if (/[әғқңөұүһі]/i.test(text)) return "kk";
    return "ru";
  }

  // канцелярит и слова-паразиты: [шаблон, совет-ключ]
  const PLAIN = {
    ru: [["осуществля\\p{L}*", "act"], ["явля\\p{L}*ся", "is"], ["в целях", "for"], ["в рамках", "within"], ["данн(?:ый|ая|ое|ые|ого|ой|ом|ых|ым|ыми|ую)", "this"],
      ["имеет место", "is"], ["в настоящее время", "now"], ["в связи с тем,? что", "because"], ["на сегодняшний день", "now"], ["производ(?:ит|ить|ится|ятся|ство)\\s+(?:оценк|проверк|анализ)\\p{L}*", "act"],
      ["в процессе", "during"], ["с целью", "for"], ["путём", "by"], ["следует отметить,? что", "cut"], ["необходимо отметить,? что", "cut"], ["как известно,?", "cut"],
      ["очень", "weak"], ["достаточно", "weak"], ["практически", "weak"], ["на самом деле", "cut"], ["в принципе", "cut"]],
    en: [["in order to", "to"], ["due to the fact that", "because"], ["utili[sz]e\\p{L}*", "use"], ["very", "weak"], ["really", "weak"], ["basically", "cut"],
      ["it should be noted that", "cut"], ["at this point in time", "now"], ["a number of", "some"], ["in the event that", "if"], ["prior to", "before"], ["with regard to", "about"]],
    kk: [["жүзеге асыр\\p{L}*", "act"], ["болып табыл\\p{L}*", "is"], ["мақсатында", "for"], ["шеңберінде", "within"], ["өте", "weak"], ["қазіргі уақытта", "now"]],
  };

  function push(out, s, e, type, key, fix) { out.push({ s, e, type, key, fix }); }

  function check(text, uiLang) {
    const lang = detect(text, uiLang), out = [];
    const q = lang === "en" ? ["“", "”"] : ["«", "»"];
    let m;
    // лишние пробелы
    for (const r = / {2,}/g; (m = r.exec(text));) if (m.index > 0 && text[m.index - 1] !== "\n") push(out, m.index, m.index + m[0].length, "typo", "spaces", " ");
    // пробел перед знаком
    for (const r = /[ \u00A0]+(?=[,.;:!?)%»”])/g; (m = r.exec(text));) {
      const nx = text[m.index + m[0].length]; if (nx === "." && text.slice(m.index + m[0].length, m.index + m[0].length + 3) === "...") continue;
      if (nx === "%" && lang === "ru") continue;
      push(out, m.index, m.index + m[0].length, "typo", "before", "");
    }
    // нет пробела после запятой, точки с запятой
    for (const r = new RegExp(`([,;])(?=${L})`, "gu"); (m = r.exec(text));) push(out, m.index, m.index + 1, "typo", "after", m[1] + " ");
    // точка, слитная со следующим предложением
    for (const r = /([a-zа-яёәғқңөұүһі]{2,})\.([A-ZА-ЯЁӘҒҚҢӨҰҮҺІ][a-zа-яёәғқңөұүһі])/gu; (m = r.exec(text));) push(out, m.index + m[1].length, m.index + m[1].length + 1, "typo", "after", ". ");
    // прямые кавычки
    for (const r = /"([^"\n]{1,300})"/g; (m = r.exec(text));) push(out, m.index, m.index + m[0].length, "typo", "quotes", q[0] + m[1] + q[1]);
    // дефис вместо тире
    for (const r = /(\S)[ \u00A0]-{1,2}[ \u00A0](?=\S)/g; (m = r.exec(text));) push(out, m.index + 1, m.index + m[0].length, "typo", "dash", lang === "en" ? " — " : "\u00A0— ");
    // три точки
    for (const r = /\.{3}/g; (m = r.exec(text));) push(out, m.index, m.index + 3, "typo", "ellipsis", "…");
    // сокращения
    if (lang === "ru") for (const r = /(?<![\p{L}])(т)\.(е|д|п|к)\./giu; (m = r.exec(text));) push(out, m.index, m.index + m[0].length, "typo", "abbr", `${m[1]}. ${m[2]}.`);
    // повтор слова
    for (const r = /(?<![\p{L}\p{N}])([\p{L}]{2,})(\s+)\1(?![\p{L}\p{N}])/giu; (m = r.exec(text));) push(out, m.index + m[1].length, m.index + m[0].length, "error", "repeat", "");
    // a / an
    if (lang === "en") for (const r = /\b([Aa]) (?!one|uni|use|usu|eu|once)([aeio]\w*)/g; (m = r.exec(text));) push(out, m.index, m.index + 1, "error", "an", m[1] === "A" ? "An" : "an");
    // строчная в начале предложения
    for (const r = /(?:^|[.!?…]\s+)([a-zа-яёәғқңөұүһі])/gmu; (m = r.exec(text));) {
      const i = m.index + m[0].length - 1;
      const before = text.slice(Math.max(0, i - 8), i);
      if (/(?<![\p{L}])(?:т\. ?[едпк]|e\.g|i\.e|etc|см|стр|рис|др|г|гг|в|вв|им|ул|д)\.\s*$/iu.test(before) || /\d\.\s*$/.test(before)) continue;
      push(out, i, i + 1, "error", "cap", m[1].toUpperCase());
    }
    // канцелярит
    for (const [p, key] of PLAIN[lang] || []) for (const r = new RegExp(`(?<![\\p{L}])${p}(?![\\p{L}])`, "giu"); (m = r.exec(text));) push(out, m.index, m.index + m[0].length, "style", "plain_" + key, null);
    // длинные предложения
    const lim = lang === "en" ? 35 : 28;
    for (const r = /[^.!?…\n]+[.!?…]*/g; (m = r.exec(text));) {
      const n = (m[0].match(reWord) || []).length;
      if (n > lim) { const lead = m[0].length - m[0].trimStart().length; push(out, m.index + lead, m.index + m[0].trimEnd().length, "style", "long", null); }
    }
    // без пересечений (первым идёт более ранний и более длинный)
    out.sort((a, b) => a.s - b.s || (b.e - b.s) - (a.e - a.s) || (a.type === "style") - (b.type === "style"));
    const res = []; let end = -1;
    for (const it of out) {
      if (it.key === "long") { res.push({ ...it, wide: true }); continue; }
      if (it.s >= end) { res.push(it); end = it.e; }
    }
    return { lang, issues: res.sort((a, b) => a.s - b.s).map((x, i) => ({ ...x, id: i, src: text.slice(x.s, x.e) })) };
  }

  function apply(text, issues) {
    const fx = issues.filter((x) => x.fix !== null && x.fix !== undefined && !x.wide).sort((a, b) => b.s - a.s);
    let t = text, last = Infinity;
    for (const x of fx) { if (x.e > last) continue; t = t.slice(0, x.s) + x.fix + t.slice(x.e); last = x.s; }
    return t;
  }

  function stats(text) {
    const words = text.match(reWord) || [];
    const sentences = (text.match(/[^.!?…\n]+[.!?…]+|[^.!?…\n]+$/gm) || []).filter((s) => /[\p{L}\p{N}]/u.test(s));
    const paras = text.split(/\n\s*\n|\n/).filter((p) => p.trim()).length;
    const lang = detect(text);
    const vowels = lang === "en" ? /[aeiouy]+/gi : /[аеёиоуыэюяәіөұүaeiou]+/gi;
    const syl = words.reduce((n, w) => n + Math.max(1, (w.match(vowels) || []).length), 0);
    const wn = words.length || 1, sn = sentences.length || 1;
    // индекс удобочитаемости Флеша (для русского — коэффициенты Оборневой)
    const fre = lang === "en" ? 206.835 - 1.015 * (wn / sn) - 84.6 * (syl / wn) : 206.835 - 1.3 * (wn / sn) - 60.1 * (syl / wn);
    const STOP = new Set("и в во не что он на я с со как а то все она так его но да ты к у же вы за бы по только ее мне было вот от меня еще нет о из ему теперь когда даже ну вдруг ли если уже или ни быть был него до вас нибудь опять уж вам ведь там потом себя ничего ей может они тут где есть надо ней для мы тебя их чем была сам чтоб без будто чего раз тоже себе под будет ж тогда кто этот того потому этого какой совсем ним здесь этом один почти мой тем чтобы нее сейчас были куда зачем всех никогда можно при наконец два об другой хоть после над больше тот через эти нас про всего них какая много разве три эту моя впрочем хорошо свою этой перед иногда лучше чуть том нельзя такой им более всегда конечно всю между это the a an and or of to in is it that for on with as was at by be this are from but not have has had were which you we they he she i his her its our their your them me my also can will would there been than so if into about what all more no do one each how up out only other some such then these those just over any could may very when where who why while da men jáne men bul osy ol mен және мен бұл осы ол үшін да де ғой бен пен мен".split(" "));
    const freq = {};
    for (const w of words) { const k = w.toLowerCase(); if (k.length < 3 || STOP.has(k) || /^\d+$/.test(k)) continue; freq[k] = (freq[k] || 0) + 1; }
    const top = Object.entries(freq).sort((a, b) => b[1] - a[1]).slice(0, 10);
    return {
      chars: [...text].length, charsNoSpace: [...text.replace(/\s/g, "")].length, words: words.length, sentences: sentences.length, paragraphs: paras,
      readMin: words.length / 200, speakMin: words.length / 130, avgSentence: words.length ? +(wn / sn).toFixed(1) : 0,
      readability: words.length ? Math.round(Math.max(0, Math.min(100, fre))) : null, top, lang,
    };
  }

  const CASE = {
    up: (t) => t.toLocaleUpperCase(), low: (t) => t.toLocaleLowerCase(),
    sent: (t) => t.toLocaleLowerCase().replace(/(^\s*|[.!?…]\s+)(\p{L})/gu, (_, a, b) => a + b.toLocaleUpperCase()),
    title: (t) => t.toLocaleLowerCase().replace(/(^|[^\p{L}'’])(\p{L})/gu, (_, a, b) => a + b.toLocaleUpperCase()),
    swap: (t) => [...t].map((c) => (c === c.toLocaleUpperCase() ? c.toLocaleLowerCase() : c.toLocaleUpperCase())).join(""),
    spaces: (t) => t.replace(/[ \t\u00A0]{2,}/g, " ").replace(/[ \t]+\n/g, "\n").replace(/\n[ \t]+/g, "\n").trim(),
    empty: (t) => t.replace(/\n\s*\n+/g, "\n"),
    unwrap: (t) => t.replace(/-\n(?=\p{Ll})/gu, "").replace(/([^\n])\n(?!\n)/g, "$1 ").replace(/ {2,}/g, " "),
    typo: (t) => apply(t, check(t).issues.filter((x) => x.type === "typo")),
    dedupe: (t) => [...new Set(t.split("\n"))].join("\n"),
    sort: (t) => t.split("\n").sort((a, b) => a.localeCompare(b)).join("\n"),
  };

  // транслитерация
  const RU = "абвгдеёжзийклмнопрстуфхцчшщъыьэюя";
  const TR = {
    // загранпаспорт РФ (приказ МВД 2017, ICAO Doc 9303)
    icao: ["a","b","v","g","d","e","e","zh","z","i","i","k","l","m","n","o","p","r","s","t","u","f","kh","ts","ch","sh","shch","ie","y","","e","iu","ia"],
    // ГОСТ 7.79-2000, система Б
    gost: ["a","b","v","g","d","e","yo","zh","z","i","j","k","l","m","n","o","p","r","s","t","u","f","x","cz","ch","sh","shh","``","y`","`","e`","yu","ya"],
    // для адресов страниц: без апострофов и знаков
    slug: ["a","b","v","g","d","e","e","zh","z","i","y","k","l","m","n","o","p","r","s","t","u","f","h","ts","ch","sh","shch","","y","","e","yu","ya"],
  };
  // казахский: проект латинского алфавита (апрель 2021); буквы вне алфавита переданы сочетаниями
  const KK = { "а":"a","ә":"ä","б":"b","в":"v","г":"g","ғ":"ğ","д":"d","е":"e","ё":"io","ж":"j","з":"z","и":"i","й":"i","к":"k","қ":"q","л":"l","м":"m","н":"n","ң":"ñ","о":"o","ө":"ö","п":"p","р":"r","с":"s","т":"t","у":"u","ұ":"ū","ү":"ü","ф":"f","х":"h","һ":"h","ц":"ts","ч":"ç","ш":"ş","щ":"şş","ъ":"","ы":"y","і":"ı","ь":"","э":"e","ю":"iu","я":"ia" };
  const isUp = (c) => !!c && c !== c.toLowerCase() && c === c.toUpperCase();
  function caseLike(src, out, next, prev) {
    if (!out || !isUp(src)) return out;
    return out.length > 1 && !isUp(next) && !isUp(prev) ? out[0].toUpperCase() + out.slice(1) : out.toUpperCase();
  }
  function translit(text, sys) {
    const chars = [...text];
    let r = chars.map((c, i) => {
      const lc = c.toLowerCase();
      let o;
      if (sys === "kk") { if (lc === "и" || lc === "й") o = c === lc ? "i" : "İ"; else o = KK[lc]; if (o !== undefined && lc !== "и" && lc !== "й") o = caseLike(c, o, chars[i + 1], chars[i - 1]); }
      else { const k = RU.indexOf(lc); if (k >= 0) o = caseLike(c, TR[sys][k], chars[i + 1], chars[i - 1]); }
      return o === undefined ? c : o;
    }).join("");
    if (sys === "slug") r = r.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
    return r;
  }

  const api = { detect, check, apply, stats, CASE, translit };
  if (typeof module !== "undefined" && module.exports) module.exports = api; else root.WriteEngine = api;
})(typeof window !== "undefined" ? window : globalThis);
