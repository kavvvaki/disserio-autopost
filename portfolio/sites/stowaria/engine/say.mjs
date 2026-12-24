// Numbers in words, the same on the server and in the browser.
export const fill = (s, o) => s.replace(/\{(\w+)\}/g, (_, k) => o[k] ?? '');
export const speak = (loc, U) => {
  const nf = (n, d = 0) => new Intl.NumberFormat(loc, { maximumFractionDigits: d }).format(n), sig = (n) => new Intl.NumberFormat(loc, { maximumSignificantDigits: 3 }).format(n);
  return { nf, sig, usd: (m) => new Intl.NumberFormat(loc, { style: 'currency', currency: 'USD', currencyDisplay: 'narrowSymbol', notation: 'compact', maximumSignificantDigits: 3 }).format(m * 1e6), pct: (p) => new Intl.NumberFormat(loc, { style: 'percent', maximumFractionDigits: p < 1 ? 1 : 0 }).format(p / 100), tons: (t) => t >= 1e6 ? fill(U.mt, { n: sig(t / 1e6) }) : t >= 1e4 ? fill(U.kt, { n: sig(t / 1e3) }) : fill(U.t, { n: sig(t) }), head: (t, pop) => { const kg = t * 1000 / pop; return kg >= 1 ? fill(U.kg, { n: sig(kg) }) : fill(U.g, { n: sig(kg * 1000) }); }, km: (k) => fill(U.km, { n: nf(k < 1000 ? Math.round(k / 10) * 10 : Math.round(k / 100) * 100) }), time: (w) => w.mode === 'air' ? fill(U.hours, { n: nf(Math.max(1, w.days * 24)) }) : w.days < 1.5 ? U.day : fill(U.days, { n: nf(w.days) }) };
};
