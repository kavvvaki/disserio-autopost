/* study.disserio.com — чистые функции: библиография (ГОСТ Р 7.0.100-2018, APA 7, MLA 9), разбор ввода, Crossref/Open Library,
   статистика, интервальное повторение карточек. Работает в браузере и в Node (тесты). Ничего не отправляет сам. */
(function (root) {
  "use strict";
  const clean = (s) => String(s ?? "").replace(/\s+/g, " ").trim();
  const isLat = (s) => { const t = String(s || ""); const l = (t.match(/[A-Za-z]/g) || []).length, c = (t.match(/[\u0400-\u04FF]/g) || []).length; return l > c; };
  const dot = (s) => (s && !/[.!?…]$/.test(s) ? s + "." : s);
  const range = (p) => clean(p).replace(/\s*[-–—]\s*/, "–");
  const initials = (given) => clean(given).split(/[\s.]+/).filter(Boolean).map((p) => (p.includes("-") ? p.split("-").map((x) => x[0].toUpperCase() + ".").join("-") : p[0].toUpperCase() + ".")).join(" ");

  // «Иванов Иван Петрович» | «Иванов И. П.» | «Иванов, И.П.» | «Smith, John» → {family, given}
  function parseName(line) {
    const t = clean(line); if (!t) return null;
    if (t.includes(",")) { const [f, ...g] = t.split(","); return { family: clean(f), given: clean(g.join(" ")) }; }
    const parts = t.split(" ");
    // «И. П. Иванов» — инициалы впереди
    if (parts.length > 1 && /^[\p{Lu}]\.?$/u.test(parts[0].replace(/\.$/, "")) && parts[0].length <= 2) return { family: parts[parts.length - 1], given: parts.slice(0, -1).join(" ") };
    return { family: parts[0], given: parts.slice(1).join(" ") };
  }
  const parseNames = (text) => String(text || "").split(/\n|;/).map(parseName).filter(Boolean);
  const namesToText = (A) => (A || []).map((a) => [a.family, a.given].filter(Boolean).join(" ")).join("\n");

  // ---------- ГОСТ Р 7.0.100-2018 ----------
  function gost(r) {
    const A = r.authors || [], lat = isLat(r.title), dash = " – ";
    const head = A.length >= 1 && A.length <= 3 ? `${A[0].family}, ${initials(A[0].given)}`.replace(/,\s*$/, "") + " " : "";
    const ra = (a) => `${initials(a.given)} ${a.family}`.trim();
    const resp = !A.length ? "" : " / " + (A.length <= 4 ? A.map(ra).join(", ") : A.slice(0, 3).map(ra).join(", ") + (lat ? " [et al.]" : " [и др.]"));
    const title = clean(r.title);
    if (r.type === "book") {
      let s = `${head}${title}${resp}`;
      s = dot(s) + dash + [clean(r.city) || (lat ? "[S. l.]" : "[Б. м.]"), clean(r.publisher)].filter(Boolean).join(" : ") + ", " + (clean(r.year) || (lat ? "[s. a.]" : "[б. г.]")) + ".";
      if (clean(r.pages)) s += `${dash}${clean(r.pages)} ${lat ? "p." : "с."}`;
      if (clean(r.isbn)) s += `${dash}ISBN ${clean(r.isbn)}.`;
      return s;
    }
    if (r.type === "article") {
      let s = `${head}${title}${resp} // ${clean(r.journal)}.${dash}${clean(r.year)}.`;
      const vi = [clean(r.volume) && `${lat ? "Vol." : "Т."} ${clean(r.volume)}`, clean(r.issue) && `${lat ? "No." : "№"} ${clean(r.issue)}`].filter(Boolean).join(", ");
      if (vi) s += `${dash}${vi}.`;
      if (clean(r.pages)) s += `${dash}${lat ? "P." : "С."} ${range(r.pages)}.`;
      if (clean(r.doi)) s += `${dash}DOI ${clean(r.doi)}.`;
      return s;
    }
    if (r.type === "thesis") {
      let s = `${head}${title} : ${clean(r.degree) || "дис. … канд. наук"}${resp}`;
      s = dot(s) + dash + [clean(r.city), clean(r.year)].filter(Boolean).join(", ") + ".";
      if (clean(r.pages)) s += `${dash}${clean(r.pages)} с.`;
      return s;
    }
    // web
    let s = `${head}${title}${clean(r.site) ? " : " + (lat ? "website" : "сайт") : ""}${resp}`.trim();
    s = dot(s) + `${dash}URL: ${clean(r.url)}`;
    if (clean(r.accessed)) s += ` (${lat ? "date of access" : "дата обращения"}: ${gostDate(r.accessed)})`;
    return s + "." + dash + (lat ? "Text : electronic." : "Текст : электронный.");
  }
  const gostDate = (d) => { const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(clean(d)); return m ? `${m[3]}.${m[2]}.${m[1]}` : clean(d); };

  // ---------- APA 7 (курсив — между *звёздочками*) ----------
  function apa(r) {
    const A = r.authors || [];
    const one = (a) => `${a.family}, ${initials(a.given)}`.replace(/,\s*$/, "");
    let au = "";
    if (A.length === 1) au = one(A[0]);
    else if (A.length === 2) au = `${one(A[0])}, & ${one(A[1])}`;
    else if (A.length > 2 && A.length <= 20) au = A.slice(0, -1).map(one).join(", ") + ", & " + one(A[A.length - 1]);
    else if (A.length > 20) au = A.slice(0, 19).map(one).join(", ") + ", . . . " + one(A[A.length - 1]);
    const y = clean(r.year) || "n.d.";
    const title = clean(r.title);
    const doi = clean(r.doi) ? ` https://doi.org/${clean(r.doi)}` : "";
    if (r.type === "article") {
      const lead = au ? `${dot(au)} (${y}). ${dot(title)}` : `${dot(title)} (${y}).`;
      let s = `${lead} *${clean(r.journal)}*`;
      if (clean(r.volume)) s += `, *${clean(r.volume)}*`;
      if (clean(r.issue)) s += `(${clean(r.issue)})`;
      if (clean(r.pages)) s += `, ${range(r.pages)}`;
      return s + "." + doi;
    }
    if (r.type === "book" || r.type === "thesis") {
      const t = `*${title}*` + (r.type === "thesis" ? ` [${clean(r.degree) || "Doctoral dissertation"}]` : "");
      const lead = au ? `${dot(au)} (${y}). ${t}.` : `${t}. (${y}).`;
      return `${lead}${clean(r.publisher) ? " " + dot(clean(r.publisher)) : ""}${doi}`;
    }
    const lead = au ? `${dot(au)} (${y}). *${title}*.` : `*${title}*. (${y}).`;
    return `${lead}${clean(r.site) ? " " + dot(clean(r.site)) : ""} ${clean(r.url)}`.trim();
  }

  // ---------- MLA 9 ----------
  const MON = ["Jan.", "Feb.", "Mar.", "Apr.", "May", "June", "July", "Aug.", "Sept.", "Oct.", "Nov.", "Dec."];
  function mla(r) {
    const A = r.authors || [];
    const full = (a, inv) => (inv ? [a.family, a.given].filter(Boolean).join(", ") : [a.given, a.family].filter(Boolean).join(" "));
    let au = "";
    if (A.length === 1) au = full(A[0], true);
    else if (A.length === 2) au = `${full(A[0], true)}, and ${full(A[1])}`;
    else if (A.length > 2) au = `${full(A[0], true)}, et al`;
    const lead = au ? dot(au) + " " : "";
    const title = clean(r.title);
    const doi = clean(r.doi) ? ` https://doi.org/${clean(r.doi)}.` : "";
    if (r.type === "article") {
      const bits = [`*${clean(r.journal)}*`, clean(r.volume) && `vol. ${clean(r.volume)}`, clean(r.issue) && `no. ${clean(r.issue)}`, clean(r.year), clean(r.pages) && `pp. ${range(r.pages)}`].filter(Boolean);
      return `${lead}“${dot(title)}” ${bits.join(", ")}.${doi}`;
    }
    if (r.type === "book" || r.type === "thesis") return `${lead}*${dot(title).replace(/\.$/, "")}*. ${[clean(r.publisher), clean(r.year)].filter(Boolean).join(", ")}.${doi}`.replace(/\.\s*\.$/, ".");
    let acc = ""; const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(clean(r.accessed)); if (m) acc = ` Accessed ${+m[3]} ${MON[+m[2] - 1]} ${m[1]}.`;
    return `${lead}“${dot(title)}” ${clean(r.site) ? `*${clean(r.site)}*, ` : ""}${clean(r.year) ? clean(r.year) + ", " : ""}${clean(r.url).replace(/^https?:\/\//, "")}.${acc}`;
  }

  const STYLES = { gost, apa, mla };
  const format = (style, r) => STYLES[style](r);
  const plain = (s) => s.replace(/\*([^*]+)\*/g, "$1");
  const html = (s) => s.replace(/[&<>]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" })[c]).replace(/\*([^*]+)\*/g, "<i>$1</i>");

  // ---------- что ввёл пользователь ----------
  function detect(input) {
    const t = clean(input);
    const doi = /(10\.\d{4,9}\/[^\s"<>]+)/i.exec(decodeURIComponent(t));
    if (doi) return { kind: "doi", value: doi[1].replace(/[.,;)\]]+$/, "") };
    const digits = t.replace(/[\s-]/g, "");
    if (/^(?:ISBN:?)?(97[89]\d{10}|\d{9}[\dXx])$/i.test(digits)) return { kind: "isbn", value: digits.replace(/^ISBN:?/i, "").toUpperCase() };
    if (/^https?:\/\/\S+$/i.test(t) || /^[\w-]+(\.[\w-]+)+\/\S*$/.test(t)) return { kind: "url", value: /^https?:/i.test(t) ? t : "https://" + t };
    return { kind: t ? "text" : "empty", value: t };
  }
  function isbnValid(s) {
    if (s.length === 10) { let sum = 0; for (let i = 0; i < 10; i++) sum += (s[i] === "X" ? 10 : +s[i]) * (10 - i); return sum % 11 === 0; }
    if (s.length === 13) { let sum = 0; for (let i = 0; i < 13; i++) sum += +s[i] * (i % 2 ? 3 : 1); return sum % 10 === 0; }
    return false;
  }

  // Crossref work → запись
  function fromCrossref(msg) {
    const m = msg && msg.message ? msg.message : msg;
    const t = m.type || "";
    const year = ((m.issued || m.published || m["published-print"] || m["published-online"] || {})["date-parts"] || [[]])[0][0];
    const authors = (m.author || []).map((a) => (a.family ? { family: a.family, given: a.given || "" } : a.name ? { family: a.name, given: "" } : null)).filter(Boolean);
    const base = { authors, title: clean((m.title || [""])[0]).replace(/<[^>]+>/g, ""), year: year ? String(year) : "", doi: m.DOI || "" };
    if (/book$|monograph|reference-book/.test(t) && t !== "book-chapter")
      return { ...base, type: "book", publisher: clean(m.publisher), city: clean(m["publisher-location"]), isbn: (m.ISBN || [])[0] || "" };
    if (/dissertation/.test(t)) return { ...base, type: "thesis", publisher: clean((m.institution || [{}])[0].name || m.publisher) };
    return { ...base, type: "article", journal: clean((m["container-title"] || [""])[0]), volume: clean(m.volume), issue: clean(m.issue), pages: clean(m.page) };
  }
  // Open Library (jscmd=data) → запись
  function fromOpenLibrary(isbn, data) {
    const b = data && (data["ISBN:" + isbn] || Object.values(data)[0]); if (!b) return null;
    const y = /(\d{4})/.exec(b.publish_date || "");
    return { type: "book", authors: (b.authors || []).map((a) => parseName(a.name.split(" ").length > 1 && !a.name.includes(",") ? a.name.split(" ").slice(-1)[0] + ", " + a.name.split(" ").slice(0, -1).join(" ") : a.name)),
      title: clean(b.title + (b.subtitle ? ": " + b.subtitle : "")), publisher: clean((b.publishers || [{}])[0].name), city: clean((b.publish_places || [{}])[0].name), year: y ? y[1] : "", pages: b.number_of_pages ? String(b.number_of_pages) : "", isbn };
  }
  // список по ГОСТ: сначала кириллица, затем латиница, по алфавиту
  const sortKey = (r) => (r.authors && r.authors[0] ? r.authors[0].family : r.title || "").toLocaleLowerCase();
  function sortList(list, style) {
    return [...list].sort((a, b) => {
      if (style === "gost") { const la = isLat(sortKey(a)), lb = isLat(sortKey(b)); if (la !== lb) return la ? 1 : -1; }
      return sortKey(a).localeCompare(sortKey(b), isLat(sortKey(a)) ? "en" : "ru");
    });
  }

  // ---------- статистика ----------
  const num = (s) => { const t = String(s).replace(/;/g, " ").replace(/(\d),(\d)/g, "$1.$2").split(/[\s,\t]+/).filter(Boolean); const v = t.map(Number); return v.some((x) => !isFinite(x)) ? null : v; };
  const mean = (a) => a.reduce((x, y) => x + y, 0) / a.length;
  const variance = (a) => { const m = mean(a); return a.reduce((s, x) => s + (x - m) ** 2, 0) / (a.length - 1); };
  function lgamma(x) { const c = [76.18009172947146, -86.50532032941677, 24.01409824083091, -1.231739572450155, 0.1208650973866179e-2, -0.5395239384953e-5]; let y = x, t = x + 5.5; t -= (x + 0.5) * Math.log(t); let s = 1.000000000190015; for (let j = 0; j < 6; j++) s += c[j] / ++y; return -t + Math.log(2.5066282746310005 * s / x); }
  function betacf(a, b, x) { const F = 1e-300; let qab = a + b, qap = a + 1, qam = a - 1, c = 1, d = 1 - qab * x / qap; if (Math.abs(d) < F) d = F; d = 1 / d; let h = d; for (let m = 1; m <= 300; m++) { const m2 = 2 * m; let aa = m * (b - m) * x / ((qam + m2) * (a + m2)); d = 1 + aa * d; if (Math.abs(d) < F) d = F; c = 1 + aa / c; if (Math.abs(c) < F) c = F; d = 1 / d; h *= d * c; aa = -(a + m) * (qab + m) * x / ((a + m2) * (qap + m2)); d = 1 + aa * d; if (Math.abs(d) < F) d = F; c = 1 + aa / c; if (Math.abs(c) < F) c = F; d = 1 / d; const de = d * c; h *= de; if (Math.abs(de - 1) < 3e-14) break; } return h; }
  function ibeta(x, a, b) { if (x <= 0) return 0; if (x >= 1) return 1; const bt = Math.exp(lgamma(a + b) - lgamma(a) - lgamma(b) + a * Math.log(x) + b * Math.log(1 - x)); return x < (a + 1) / (a + b + 2) ? bt * betacf(a, b, x) / a : 1 - bt * betacf(b, a, 1 - x) / b; }
  const pT = (t, df) => ibeta(df / (df + t * t), df / 2, 0.5); // двусторонний p
  const quantile = (s, q) => { const pos = (s.length - 1) * q, lo = Math.floor(pos), hi = Math.ceil(pos); return s[lo] + (s[hi] - s[lo]) * (pos - lo); };
  function describe(A) {
    const n = A.length, s = [...A].sort((x, y) => x - y);
    const out = { n, mean: mean(A), median: quantile(s, 0.5), min: s[0], max: s[n - 1], q1: quantile(s, 0.25), q3: quantile(s, 0.75) };
    if (n > 1) { out.sd = Math.sqrt(variance(A)); out.se = out.sd / Math.sqrt(n); }
    return out;
  }
  function ttest(kind, A, B) {
    if (kind === "welch") {
      if (A.length < 2 || B.length < 2) return { error: "n2" };
      const va = variance(A) / A.length, vb = variance(B) / B.length; if (va + vb === 0) return { error: "const" };
      const t = (mean(A) - mean(B)) / Math.sqrt(va + vb), df = (va + vb) ** 2 / (va * va / (A.length - 1) + vb * vb / (B.length - 1));
      const sp = Math.sqrt(((A.length - 1) * variance(A) + (B.length - 1) * variance(B)) / (A.length + B.length - 2));
      return { t, df, p: pT(t, df), meanA: mean(A), meanB: mean(B), d: sp ? (mean(A) - mean(B)) / sp : null };
    }
    if (kind === "paired") {
      if (A.length !== B.length) return { error: "len" }; if (A.length < 2) return { error: "n2" };
      const d = A.map((x, i) => x - B[i]), sd = Math.sqrt(variance(d)); if (sd === 0) return { error: "const" };
      const t = mean(d) / (sd / Math.sqrt(d.length)), df = d.length - 1; return { t, df, p: pT(t, df), meanD: mean(d), d: mean(d) / sd };
    }
    // корреляция Пирсона
    if (A.length !== B.length) return { error: "len" }; if (A.length < 3) return { error: "n3" };
    const n = A.length, ma = mean(A), mb = mean(B); let sxy = 0, sxx = 0, syy = 0;
    for (let i = 0; i < n; i++) { sxy += (A[i] - ma) * (B[i] - mb); sxx += (A[i] - ma) ** 2; syy += (B[i] - mb) ** 2; }
    if (!sxx || !syy) return { error: "const" };
    const r = sxy / Math.sqrt(sxx * syy), df = n - 2, t = Math.abs(r) >= 1 ? Infinity : r * Math.sqrt(df / (1 - r * r));
    return { r, r2: r * r, df, p: Number.isFinite(t) ? pT(t, df) : 0, slope: sxy / sxx, intercept: mb - (sxy / sxx) * ma, n };
  }

  // ---------- карточки: система Лейтнера ----------
  const BOX_DAYS = [0, 1, 3, 7, 16, 35];
  const DAY = 864e5;
  function parseDeck(text) {
    return String(text || "").split("\n").map((l) => l.split(/\s*(?:;|\t|\s—\s|\s-\s)\s*/)).filter((p) => p.length >= 2 && clean(p[0]) && clean(p.slice(1).join(" ")))
      .map((p) => ({ q: clean(p[0]), a: clean(p.slice(1).join("; ")), box: 0, due: 0 }));
  }
  function grade(card, knew, now = Date.now()) {
    const box = knew ? Math.min(card.box + 1, BOX_DAYS.length - 1) : 0;
    return { ...card, box, due: now + (knew ? BOX_DAYS[box] * DAY : 0), seen: (card.seen || 0) + 1 };
  }
  const dueCards = (deck, now = Date.now()) => deck.filter((c) => (c.due || 0) <= now);

  const api = { parseName, parseNames, namesToText, initials, format, plain, html, gost, apa, mla, detect, isbnValid, fromCrossref, fromOpenLibrary, sortList, isLat,
    num, describe, ttest, pT, parseDeck, grade, dueCards, BOX_DAYS };
  if (typeof module !== "undefined" && module.exports) module.exports = api; else root.Study = api;
})(typeof window !== "undefined" ? window : globalThis);
