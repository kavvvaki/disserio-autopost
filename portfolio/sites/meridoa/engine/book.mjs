// Links to partners with the visitor's own dates. Used by the build (links that work without scripts) and by the page.
// Travelpayouts: partner 829378, project 624541. Hotels: Trip.com where we know its number of the city (data/trip.json), else Booking.com. Both become partner links by themselves on the day Travelpayouts connects the project to them (`on.trip`, `on.hotel` = [program, campaign] in data/brands.json); until then the links are plain.
export const TP = (p, c, erid, u) => `https://tp.media/r?marker=829378&trs=624541&p=${p}&u=${encodeURIComponent(u)}&campaign_id=${c}&erid=${erid}`;
/** The same pages without the tracking address: an ad blocker hides links to it, and then the visitor would see no button at all. Aviasales still counts the partner by the marker. */
const ERID = { fly: '2VtzqwgrffW', tickets: '2VtzqwiLewr', tours: '2Vtzqx84TTN' }, bare = (u, k) => `${u}${u.includes('?') ? '&' : '?'}${k === 'fly' ? 'marker=829378&' : ''}erid=${ERID[k]}`;
const iso = (d) => new Date(d).toISOString().slice(0, 10), dm = (s) => s.slice(8, 10) + s.slice(5, 7);
export const plus = (day, n) => iso(Date.parse(`${day}T00:00:00Z`) + n * 864e5);
export const EXTRA = { taxi: ['kiwitaxi', 'https://kiwitaxi.com/'], car: ['economybookings', 'https://www.economybookings.com/'], bags: ['radical', 'https://radicalstorage.com/'], delay: ['airhelp', 'https://www.airhelp.com/en/'] };
/** q: { q: 'Paris', y: 'France', to: 'PAR' }, w: { day, n, who, from }. A flight needs a code at both ends for a ready search; without a home town Aviasales finds the nearest airport itself (dates first, then the place: a lone code would be read as the town of departure). */
/** `os`: address of the place at Ostrovok, `tg`: at Tripster (data/ru.json). Only the Russian and Kazakh pages get them: both services speak Russian to their customers. */
export const hotelOf = (c) => (c?.os ? 'Ostrovok' : c?.tc ? 'Trip.com' : 'Booking.com');
export function links({ q, y, to, tc, os, tg }, { day, n = 7, who = 2, from = '', on = {} } = {}) {
  const city = encodeURIComponent(q), back = day && plus(day, n), dates = day ? `&checkin=${day}&checkout=${back}` : '', pax = Math.min(9, Math.max(1, who)), fly = !to || from === to ? null : from && day ? `https://www.aviasales.com/search/${from}${dm(day)}${to}${dm(back)}${pax}` : day ? `https://www.aviasales.com/?params=${from}${dm(day)}${to}${dm(back)}${pax}` : 'https://www.aviasales.com/', tq = `https://www.tiqets.com/en/search?q=${city}`, wg = `https://wegotrip.com/search/?query=${city}`;
  // Services without a page for the city: their search page opens. A line appears only while the program is connected (data/brands.json).
  const more = Object.fromEntries(Object.entries(EXTRA).filter(([, [b]]) => on[b]).map(([k, [b, u]]) => [k, TP(on[b][0], on[b][1], '', u).replace(/&erid=$/, '')]));
  const rooms = Math.ceil(pax / 2), hp = os ? on.ostrovok : tc ? on.trip : on.hotel, ru = (d) => d.split('-').reverse().join('.'), beds = Array.from({ length: rooms }, (_, i) => Math.floor(pax / rooms) + (i < pax % rooms)).join('-'), guide = tg === undefined || !on.tripster ? undefined : tg ? `https://experience.tripster.ru/experience/${tg}/` : null, hot = os ? `https://ostrovok.ru/hotel/${os}/${day ? `?dates=${ru(day)}-${ru(back)}&guests=${beds}` : ''}` : tc ? `https://www.trip.com/hotels/list?city=${tc}${day ? `&checkin=${day}&checkout=${back}` : ''}&adult=${pax}&crn=${rooms}` : `https://www.booking.com/searchresults.html?ss=${encodeURIComponent([q, y].filter((x, i, a) => x && a.indexOf(x) === i).join(', '))}${dates}&group_adults=${pax}&no_rooms=${rooms}&group_children=0`;
  // `raw`: ordinary addresses of the same pages. The buttons lead to our own page /out/, which adds the partner mark (engine: outMap); an ad blocker hides links to the tracking address itself, and the visitor saw no button at all.
  const raw = { ...Object.fromEntries(Object.keys(more).map((k) => [k, EXTRA[k][1]])), hotel: hot, guide, fly, tickets: tq, tours: wg, sim: 'https://www.airalo.com/' };
  return {
    raw,
    ...more,
    fly: fly && TP(4114, 100, '2VtzqwgrffW', fly),
    hotel: hp ? TP(hp[0], hp[1], '', hot).replace(/&erid=$/, '') : hot,
    guide: guide && TP(on.tripster[0], on.tripster[1], '', guide).replace(/&erid=$/, ''),
    tickets: TP(2074, 89, '2VtzqwiLewr', tq),
    tours: TP(4487, 150, '2Vtzqx84TTN', wg),
    sim: 'https://airalo.tpx.lu/InpG8ibh?erid=2VtzqwvCZCc',
    plain: { ...Object.fromEntries(Object.keys(more).map((k) => [k, EXTRA[k][1]])), hotel: hot, guide, fly: fly && bare(fly, 'fly'), tickets: bare(tq, 'tickets'), tours: bare(wg, 'tours') },
  };
}
export const out = (u) => `/out/?u=${encodeURIComponent(u.replace('https://', ''))}`;
/** Hosts the page /out/ may open: [program, campaign, erid] or 0 while there is no contract. Any other address is refused, so nobody can use the page for his own links. */
export const outMap = (on = {}) => ({ 'www.aviasales.com': [4114, 100, ERID.fly], 'www.tiqets.com': [2074, 89, ERID.tickets], 'wegotrip.com': [4487, 150, ERID.tours], 'www.airalo.com': 'https://airalo.tpx.lu/InpG8ibh?erid=2VtzqwvCZCc', 'kiwitaxi.com': on.kiwitaxi || 0, 'www.economybookings.com': on.economybookings || 0, 'radicalstorage.com': on.radical || 0, 'www.airhelp.com': on.airhelp || 0, 'ostrovok.ru': on.ostrovok || 0, 'experience.tripster.ru': on.tripster || 0, 'www.trip.com': on.trip || 0, 'www.booking.com': on.hotel || 0 });
/** What stands in the way of a good price is distance: a fare is a bargain when it is low for its length. */
export const bargains = (fares, L, codeOf, home, n = 8) => { const seen = new Set([home]), H = L.find((c) => codeOf(c) === home), km = (a, z) => { const r = Math.PI / 180, s = Math.sin((z.lat - a.lat) * r / 2) ** 2 + Math.cos(a.lat * r) * Math.cos(z.lat * r) * Math.sin((z.lon - a.lon) * r / 2) ** 2; return 12742 * Math.asin(Math.sqrt(s)); }, o = []; for (const c of L) { const k = codeOf(c), f = fares[k]; if (!f || c.x || seen.has(k)) continue; const d = H ? km(H, c) : 0; if (H && d < 250) continue; seen.add(k); o.push([c, f[0], H ? f[0] / (60 + d * 0.07) : f[0]]); } return o.sort((x, y) => x[2] - y[2]).slice(0, n); };
export const BY = { guide: ['Tripster', ''], delay: ['AirHelp', ''], taxi: ['Kiwitaxi', ''], car: ['EconomyBookings', ''], bags: ['Radical Storage', ''], fly: ['Aviasales', 'Go Travel Un Limited. ИНН 9909520797'], hotel: ['Booking.com', ''], tickets: ['Tiqets', 'Tiqets International B.V. ИНН NL853573876B01'], tours: ['WeGoTrip', 'WeGoTrip. ИНН EE102418053'], sim: ['Airalo', 'Airgsm Pte Ltd. ИНН 201836421Z'] };
/** The visitor's home airport guessed by the time zone; it can be changed on the page. */
export const HOME = { 'Asia/Almaty': 'ALA', 'Asia/Qyzylorda': 'KZO', 'Asia/Aqtobe': 'AKX', 'Asia/Aqtau': 'SCO', 'Asia/Atyrau': 'GUW', 'Asia/Qostanay': 'KSN', 'Asia/Ho_Chi_Minh': 'SGN', 'Asia/Saigon': 'SGN', 'Asia/Bangkok': 'BKK', 'Asia/Singapore': 'SIN', 'Asia/Kuala_Lumpur': 'KUL', 'Asia/Jakarta': 'JKT', 'Asia/Manila': 'MNL', 'Asia/Tokyo': 'TYO', 'Asia/Seoul': 'SEL', 'Asia/Shanghai': 'SHA', 'Asia/Hong_Kong': 'HKG', 'Asia/Taipei': 'TPE', 'Asia/Kolkata': 'DEL', 'Asia/Dubai': 'DXB', 'Asia/Tashkent': 'TAS', 'Asia/Samarkand': 'SKD', 'Asia/Bishkek': 'BSZ', 'Asia/Tbilisi': 'TBS', 'Asia/Yerevan': 'EVN', 'Asia/Baku': 'BAK', 'Asia/Jerusalem': 'TLV', 'Europe/Istanbul': 'IST', 'Europe/Moscow': 'MOW', 'Asia/Yekaterinburg': 'SVX', 'Asia/Novosibirsk': 'OVB', 'Europe/Minsk': 'MSQ', 'Europe/London': 'LON', 'Europe/Dublin': 'DUB', 'Europe/Paris': 'PAR', 'Europe/Berlin': 'BER', 'Europe/Madrid': 'MAD', 'Europe/Rome': 'ROM', 'Europe/Lisbon': 'LIS', 'Europe/Amsterdam': 'AMS', 'Europe/Brussels': 'BRU', 'Europe/Vienna': 'VIE', 'Europe/Zurich': 'ZRH', 'Europe/Prague': 'PRG', 'Europe/Warsaw': 'WAW', 'Europe/Budapest': 'BUD', 'Europe/Bucharest': 'BUH', 'Europe/Sofia': 'SOF', 'Europe/Athens': 'ATH', 'Europe/Belgrade': 'BEG', 'Europe/Stockholm': 'STO', 'Europe/Oslo': 'OSL', 'Europe/Copenhagen': 'CPH', 'Europe/Helsinki': 'HEL', 'Europe/Riga': 'RIX', 'Europe/Tallinn': 'TLL', 'Europe/Vilnius': 'VNO', 'America/New_York': 'NYC', 'America/Chicago': 'CHI', 'America/Denver': 'DEN', 'America/Los_Angeles': 'LAX', 'America/Toronto': 'YTO', 'America/Vancouver': 'YVR', 'America/Mexico_City': 'MEX', 'America/Sao_Paulo': 'SAO', 'America/Argentina/Buenos_Aires': 'BUE', 'America/Santiago': 'SCL', 'America/Bogota': 'BOG', 'America/Lima': 'LIM', 'Africa/Cairo': 'CAI', 'Africa/Johannesburg': 'JNB', 'Africa/Nairobi': 'NBO', 'Australia/Sydney': 'SYD', 'Australia/Melbourne': 'MEL', 'Australia/Brisbane': 'BNE', 'Pacific/Auckland': 'AKL' };
/** Hotels: Booking.com does not work in Russia, and a hotel advertisement there would need its own mark: visitors from Russia do not see the hotel line. */
export const RU = /^(Europe\/(Moscow|Samara|Saratov|Volgograd|Kaliningrad|Kirov|Astrakhan|Ulyanovsk)|Asia\/(Yekaterinburg|Omsk|Novosibirsk|Barnaul|Tomsk|Novokuznetsk|Krasnoyarsk|Irkutsk|Chita|Yakutsk|Vladivostok|Khandyga|Ust-Nera|Sakhalin|Magadan|Srednekolymsk|Kamchatka|Anadyr))$/;

// ---------- what the trip costs ----------
/** Standard US government travel rates for October 2026 – September 2027 (GSA, FTR bulletin 27-01): a room for a night and a day of food and small expenses for one person, US dollars. */
export const BASE = { night: 113, day: 68, from: 'GSA FY 2027' };
/** Our own scale around that rate; the page says so. */
export const STYLE = { low: 0.6, mid: 1, high: 1.6 };
const five = (v) => Math.max(5, Math.round(v / 5) * 5);
/** Estimate for a country with the price level `p` (World Bank, USA = 1). Null when the level is unknown. */
export const guess = (p, style = 'mid') => (p > 0 ? { night: five(BASE.night * p * (STYLE[style] || 1)), day: five(BASE.day * p * (STYLE[style] || 1)) } : null);
/** The whole sum, US dollars. `night`: one room, `day`: one person, `fly`: tickets of all travellers together (0 = not known yet). */
export function total({ n, who, night = 0, day = 0, fly = 0 }) { const rooms = Math.ceil(who / 2), hotel = night * n * rooms, food = day * (n + 1) * who, all = hotel + food + fly; return { rooms, days: n + 1, hotel, food, fly, all, each: all / who }; }
/** The lowest fare to each place we have: { MEX: [dollars, changes] }. Rows without a price or a way back are dropped. */
export const pickFares = (rows, to) => { const o = {}; for (const x of rows || []) { if (!to.has(x.destination) || !(x.price > 0) || !x.return_at) continue; if (!o[x.destination] || x.price < o[x.destination][0]) o[x.destination] = [Math.round(x.price), x.transfers || 0]; } return o; };
/** The program and campaign numbers inside a long partner link made by Travelpayouts. */
export const tpOf = (u) => { try { const q = new URL(u).searchParams, p = +q.get('p'), c = +q.get('campaign_id'); return p && c ? [p, c] : null; } catch { return null; } };
