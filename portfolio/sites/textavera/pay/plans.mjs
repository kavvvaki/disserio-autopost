// Textavera: what is sold. Nothing is charged until the owner has made a trial payment and said so: then on: true.
// While it is off the full report is open to everybody. Reports of other systems are not sold without a contract with the system:
// the offer of antiplagiat.ru (3.2.7) forbids services from a personal account.
export const PAY = { on: false, kaspi: 'https://pay.kaspi.kz/pay/e9ekrftl' };
export const PLANS = { report: { kzt: 990, usd: 1.99, by: 'auto', paddle: true } }; // the full report on one paper
export const sum = (id, cur, pages = 1, plans = PLANS) => { const p = Object.hasOwn(plans, String(id)) ? plans[id] : null; return p?.[cur] && !p.hold ? p[cur] * (p.per ? Math.max(1, Math.min(400, pages | 0)) : 1) : 0; };
