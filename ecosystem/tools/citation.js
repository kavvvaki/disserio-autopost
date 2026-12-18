// Генератор библиографических записей. Чистые функции (тестируются в node), без сети и без отправки данных.
(function (root) {
  const clean = s => String(s || "").replace(/\s+/g, " ").trim();
  // "Иванов Иван Петрович" | "Иванов И. П." | "Ivanov Ivan" -> {last, initials:["И.","П."]}
  function parseAuthor(line) {
    const t = clean(line).replace(/,/g, " ").split(" ").filter(Boolean);
    if (!t.length) return null;
    const last = t[0];
    const ini = t.slice(1).flatMap(p => p.includes(".") ? p.split(".").filter(Boolean).map(x => x[0].toUpperCase() + ".") : [p[0].toUpperCase() + "."]);
    return { last, ini };
  }
  const authors = text => clean(text.replace(/;/g, "\n").split("\n").map(clean).filter(Boolean).join("\n")).split("\n").map(parseAuthor).filter(Boolean);
  const listAuthors = text => String(text || "").split(/\n|;/).map(parseAuthor).filter(Boolean);
  const gostHead = a => `${a.last}, ${a.ini.join(" ")}`.trim();
  const gostResp = a => `${a.ini.join(" ")} ${a.last}`.trim();
  const range = p => clean(p).replace(/\s*[-–—]\s*/, "–");
  const dot = s => (/[.!?]$/.test(s) ? s : s + ".");

  function gost(type, f) {
    const A = listAuthors(f.authors); const out = [];
    const head = A.length && A.length <= 3 ? gostHead(A[0]) + " " : "";
    const resp = A.length ? " / " + (A.length > 3 ? `${gostResp(A[0])} [и др.]` : A.map(gostResp).join(", ")) : "";
    const title = clean(f.title);
    if (type === "book") {
      const place = clean(f.city), pub = clean(f.publisher);
      let s = `${head}${title}${resp}. – ${place}${pub ? " : " + pub : ""}, ${clean(f.year)}.`;
      if (clean(f.pages)) s += ` – ${clean(f.pages)} с.`;
      return s;
    }
    if (type === "article") {
      let s = `${head}${title}${resp} // ${clean(f.journal)}. – ${clean(f.year)}.`;
      const vi = [clean(f.volume) && `Т. ${clean(f.volume)}`, clean(f.issue) && `№ ${clean(f.issue)}`].filter(Boolean).join(", ");
      if (vi) s += ` – ${vi}.`;
      if (clean(f.pages)) s += ` – С. ${range(f.pages)}.`;
      if (clean(f.doi)) s += ` – DOI ${clean(f.doi).replace(/^https?:\/\/doi\.org\//, "")}.`;
      return s;
    }
    // web
    let s = `${head}${title}${resp}`.trim();
    if (clean(f.site)) s += ` : сайт`;
    s = dot(s) + ` – URL: ${clean(f.url)}`;
    if (clean(f.accessed)) s += ` (дата обращения: ${clean(f.accessed)})`;
    return s + ". – Текст : электронный.";
  }

  function apa(type, f) {
    const A = listAuthors(f.authors);
    const one = a => `${a.last}, ${a.ini.join(" ")}`;
    let au = "";
    if (A.length === 1) au = one(A[0]);
    else if (A.length === 2) au = `${one(A[0])}, & ${one(A[1])}`;
    else if (A.length > 2) au = A.slice(0, -1).map(one).join(", ") + ", & " + one(A[A.length - 1]);
    const y = clean(f.year) || "n.d.";
    const lead = au ? `${dot(au)} (${y}). ` : `${clean(f.title)}. (${y}). `;
    const title = au ? clean(f.title) : "";
    if (type === "book") return `${lead}${title ? title + ". " : ""}${clean(f.publisher)}.`.replace(/\s+\./, ".");
    if (type === "article") {
      let s = `${lead}${title}. ${clean(f.journal)}`;
      if (clean(f.volume)) s += `, ${clean(f.volume)}`;
      if (clean(f.issue)) s += `(${clean(f.issue)})`;
      if (clean(f.pages)) s += `, ${range(f.pages)}`;
      s += ".";
      if (clean(f.doi)) s += ` https://doi.org/${clean(f.doi).replace(/^https?:\/\/doi\.org\//, "")}`;
      return s;
    }
    return `${lead}${title ? title + ". " : ""}${clean(f.site) ? clean(f.site) + ". " : ""}${clean(f.url)}`.trim();
  }
  const api = { gost, apa, parseAuthor };
  if (typeof module !== "undefined") module.exports = api; else root.Cite = api;
})(typeof window !== "undefined" ? window : globalThis);
