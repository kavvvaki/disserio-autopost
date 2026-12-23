// Turns a compact language table (arrays in a fixed order) into the block shape used by more.mjs.
const zip = (keys, vals) => Object.fromEntries(keys.map((k, i) => [k, vals[i]]));
const BODIES = ['sun', 'moon', 'mercury', 'venus', 'earth', 'mars', 'jupiter', 'saturn', 'uranus', 'neptune'];
const MAIL = '<a href="mailto:info@soavtor.org">info@soavtor.org</a>';
export function mk(d) {
  const [aT, aD, a1, a2, pH, pD, p1, adH, adP, tH, tD, tP, cD, cT, nfT, nfH, nfB, nfHome] = d.pages;
  const P = d.pl;
  const site = { tagline: d.tagline, nav: zip(['sky', 'stars', 'cons', 'messier', 'planets', 'moon'], d.nav), search: d.search, skip: d.skip, lang: d.lang, theme: d.theme, none: d.none, footer: d.footer, pages: zip(['about', 'privacy', 'terms', 'contact'], d.pg) };
  const c = {
    site,
    units: zip(['ly', 'pc', 'au', 'km', 'h', 'd', 'y', 'N', 'S'], d.units),
    home: zip(['title', 'description', 'h1', 'lead', 'locate', 'located', 'default', 'time', 'now', 'hint', 'tonight', 'moon', 'planetsUp', 'noPlanets', 'brightest', 'cons', 'messier', 'planets', 'tools', 'all'], d.home),
    planets: {
      ...zip(['indexTitle', 'indexDesc', 'indexH1', 'title', 'description', 'now', 'inCon', 'elong', 'phase', 'age', 'nextPhases'], P.slice(0, 11)),
      ph: zip([0, 90, 180, 270], P[11]), ...zip(['morning', 'evening', 'allNight', 'lost'], P.slice(12, 16)),
      sys: zip(['here', 'sunDist', 'grid'], P[16]), facts: P[17], rows: zip(['diam', 'sunDist', 'year', 'day', 'type'], P[18]),
      names: zip(BODIES, d.names), kinds: zip(['star', 'moon', 'rocky', 'gas', 'ice'], d.kinds), about: zip(BODIES, d.about),
    },
    tools: { sky: zip(['title', 'description', 'h1', 'lead'], d.tools[0]), moon: zip(['title', 'description', 'h1', 'lead', 'prev', 'next'], d.tools[1]), planets: zip(['title', 'description', 'h1', 'lead'], d.tools[2]) },
    pages: {
      about: { title: aT, h1: aT, description: aD, body: `<p>${a1}</p><p>${a2}</p>` },
      privacy: { title: `${pH} — Stellary`, h1: pH, description: pD, body: `<p>${p1}</p><h2>${adH}</h2><p>${adP}</p>` },
      terms: { title: `${d.pg[2]} — Stellary`, h1: tH, description: tD, body: `<p>${tP}</p>` },
      contact: { title: `${d.pg[3]} — Stellary`, h1: d.pg[3], description: cD, body: `<p>${cT} ${MAIL}.</p>` },
    },
    nf: { title: nfT, h1: nfH, body: nfB, home: nfHome },
    live: zip(['title', 'rise', 'transit', 'set', 'always', 'never', 'alt', 'dir', 'up', 'down', 'today', 'dirs'], d.live),
  };
  const [pc, pcD, pe, peD, pv, pvD] = d.pv;
  const o = {
    ...zip(['universe', 'system', 'science', 'sky', 'deep', 'search', 'camHome', 'camIn', 'camOut', 'camSpin', 'introK', 'introH', 'introL', 'viewNote', 'ovNote', 'pause', 'd1', 'm1', 'y1', 'today', 'back', 'surface', 'clouds', 'night', 'atm', 'rings', 'moonsL', 'places', 'moonsH', 'missionsH', 'noMoons', 'surfBtn', 'sciBtn', 'page', 'diam', 'fromEarth', 'fromSun', 'light', 'day', 'grav', 'temp'], d.o),
    rows: d.rows, why: d.why, on: '',
    ...zip(['sciSrc', 'tlLegend', 'tlA', 'tlB', 'opp', 'skyHint', 'bright', 'skySrc', 'deepHint', 'dist', 'mag', 'deepSrc', 'cat'], d.sci),
    types: zip(['gc', 'oc', 's', 'e', 'i', 'pn', 'sfr', 'rn', 'snr', 'pos'], d.types),
    pv: { calc: [pc, pcD], nasa: ['NASA', 'NASA Planetary Fact Sheet'], jpl: ['JPL', 'JPL, J2000'], est: [pe, peD], view: [pv, pvD] },
    u: zip(['km', 'mkm', 'bkm', 'au', 'ly', 'mly', 'min', 's', 'h', 'd', 'earthDays'], d.u),
    types2: zip(['p', 'c', 'm', 's'], d.t2),
    ...zip(['none', 'fallback', 'scroll', 'moreH'], d.end),
    notes: zip(['flyby', 'orbit', 'lander', 'rover', 'enroute'], d.notes),
  };
  const X = d.x;
  const x = { nav3d: X[0], exTitle: X[1], exDesc: X[2], exH1: X[3], exLead: X[4], scale: X[5], exAbout: [X[6], X[7]], q: [[X[8], X[9]], [X[10], X[11]]] };
  return { native: d.native, og: d.og, rtl: d.rtl, c, o, x };
}
