// Turns the short texts of the third set into the same shape the other tests have.
import { NEXT } from '../engine/next.mjs';
const fill = (s, o) => s.replace(/\{(\w+)\}/g, (m, k) => (k in o ? o[k] : m));
export function grow(T, n, first) {
  const games = Object.fromEntries(Object.entries(T.tests).map(([g, [name, card, lead, tip]]) => { const { mode, s, min } = NEXT[g], own = T.rules2[g]; return [g, { name, meta: fill(T.min, { n: min }), card, title: `${name}: ${T.title[own ? 'own' : mode]}`, description: `${lead} ${T.tail}`, h: name, lead, rules: own ? [...own, T.again] : T.rules[mode], what: [T.what[s]], faq: [[T.better, tip], [T.same, T.fresh]] }]; }));
  const { title, description, lead, games: g, all, ...rest } = T.home, N = (x) => fill(x, { n });
  return { skills: T.skills, rep: T.rep, home: { title: N(title), description: N(description), lead: N(lead), ways: { games: [first, N(g)] }, ...rest, all2: N(all) }, games, ask: T.ask, play: T.play, res: { say: T.say, why: T.why, got: T.aw.got }, aw: T.aw, example: T.example };
}
