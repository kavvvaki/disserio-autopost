// Textavera: what is sold. Switched on by the owner on 27.12.2026; every Kaspi payment is confirmed by him from the message in his chat.
// While it is off the full report is open to everybody and live wording is free within the daily limit. Reports of other systems are not sold
// without a contract with the system: the offer of antiplagiat.ru (3.2.7) forbids services from a personal account.
export const PAY = { on: true, kaspi: 'https://pay.kaspi.kz/pay/e9ekrftl' };
/** live: price of one part of 12 500 characters (about seven pages); step: from how many parts one part costs less. */
export const PART = 12500;
/** pdf: whole files from the PDF editor for so many days; one page a day is free (the owner, 28.12.2026). */
export const PLANS = { pdf: { kzt: 990, usd: 1.99, by: 'auto', paddle: true, days: 30 }, report: { kzt: 990, usd: 1.99, by: 'auto', paddle: true }, live: { kzt: 590, usd: 1.49, by: 'auto', per: true, paddle: true, step: [[10, { kzt: 440, usd: 1.09 }], [4, { kzt: 490, usd: 1.29 }]] } };
/** Free wording: characters in one go and in a day for one visitor. */
export const FREE = { run: 3000, day: 3000 };
export const partsOf = (chars) => Math.max(1, Math.ceil(chars / PART));
export const sum = (id, cur, pages = 1, plans = PLANS) => { const p = Object.hasOwn(plans, String(id)) ? plans[id] : null; if (!p?.[cur] || p.hold) return 0; const n = p.per ? Math.max(1, Math.min(400, pages | 0)) : 1, one = p.step?.find(([from]) => n >= from)?.[1][cur] ?? p[cur]; return Math.round(one * n * 100) / 100; };
