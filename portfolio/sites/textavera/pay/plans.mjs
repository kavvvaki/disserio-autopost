import { PAY as SHOP } from '../../mechanica/pay/plans.mjs'; // one Paddle account, one public token for the page
// Textavera: what is sold. Switched on by the owner on 27.12.2026; every Kaspi payment is confirmed by him from the message in his chat.
// While it is off the full report is open to everybody and live wording is free within the daily limit. Reports of other systems are not sold
// without a contract with the system: the offer of antiplagiat.ru (3.2.7) forbids services from a personal account.
export const PAY = { on: true, kaspi: 'https://pay.kaspi.kz/pay/e9ekrftl' };
/** live: price of one part of 12 500 characters (about seven pages); step: from how many parts one part costs less. */
export const PART = 12500;
/** pdf: one whole file from the PDF editor, downloaded again as often as needed; one page a day is free (the owner, 28.12.2026: 900 for a file, not for a month). */
export const PLANS = { pdf: { kzt: 900, usd: 1.99, by: 'auto', paddle: true }, report: { kzt: 990, usd: 1.99, by: 'auto', paddle: true }, live: { kzt: 590, usd: 1.49, by: 'auto', per: true, paddle: true, step: [[10, { kzt: 440, usd: 1.09 }], [4, { kzt: 490, usd: 1.29 }]] } };
/** Cards of the whole world, through Paddle (the seller of record). Public numbers from its dashboard; live: from how many parts which price. The window opens only on a domain that Paddle has approved. */
export const CARD = { on: false, token: SHOP.paddle.token, prices: { pdf: 'pri_01maxgj60tjvwd6hswr17fahw3', report: 'pri_01maxgjtsvkjxx504jqbzht8h1', live: [[10, 'pri_01maxgk7v76r8nqdgegazb8bz3'], [4, 'pri_01maxgk2cztyk4ad0g0c02h94p'], [1, 'pri_01maxgjyc6x0a9172bhrmx8pdy']] } };
/** Cards through Robokassa Kazakhstan, in tenge. on: after the shop is activated; the login and both passwords are secrets of the Worker. */
export const ROBO = { on: false };
/** What an order must hold to be paid by card. The money itself is counted by Paddle in the buyer's own currency, so the number of the price is checked, not the sum. */
export const cardItem = (plan, pages = 1) => { const n = plan === 'live' ? Math.max(1, Math.min(400, pages | 0)) : 1, p = plan === 'live' ? CARD.prices.live.find(([from]) => n >= from)[1] : Object.hasOwn(CARD.prices, String(plan)) ? CARD.prices[plan] : null; return p ? { id: p, n } : null; };
/** Free wording: characters in one go and in a day for one visitor. */
export const FREE = { run: 3000, day: 3000 };
export const partsOf = (chars) => Math.max(1, Math.ceil(chars / PART));
export const sum = (id, cur, pages = 1, plans = PLANS) => { const p = Object.hasOwn(plans, String(id)) ? plans[id] : null; if (!p?.[cur] || p.hold) return 0; const n = p.per ? Math.max(1, Math.min(400, pages | 0)) : 1, one = p.step?.find(([from]) => n >= from)?.[1][cur] ?? p[cur]; return Math.round(one * n * 100) / 100; };
