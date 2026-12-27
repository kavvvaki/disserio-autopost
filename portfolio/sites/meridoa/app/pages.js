// Pages without a tool of their own: a city in a month, tickets and hotels, things for the trip.
import { C, $, $$, world, combo } from './base.js';
import { go } from './go.js';
import { RU } from '../engine/book.mjs';
if (RU.test(Intl.DateTimeFormat().resolvedOptions().timeZone || '')) $$('.p-gear .gis,.p-gear .says,.p-gear .sock :is(td,th):nth-child(3)').forEach((e) => { e.hidden = true; }); // goods of Amazon are not advertised to visitors from Russia: such an advertisement needs its own mark
const G = go(); if ($('#go-c')) world().then((L) => combo($('#go-c'), L.filter((c) => !c.x).map((c) => ({ ...c, sub: c.land })), (c) => G.set({ id: c.id, n: c.n, q: c.en, y: c.a ? new Intl.DisplayNames(['en'], { type: 'region' }).of(c.a) : '', to: C.air[c.id] || '', tc: c.tc, p: c.p, parts: c.parts })));
