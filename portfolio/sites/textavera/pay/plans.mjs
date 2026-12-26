// Textavera: what is sold. PROPOSED prices: nothing is charged until the owner approves them and sets on: true.
// Cards worldwide: Paddle takes only software (the reports of our own check). Help of a person and reports of other systems go through Kaspi and Robokassa.
export const PAY = { on: false, kaspi: '', paddle: { on: false, ids: {} }, robokassa: { on: false } };
export const PLANS = {
  report: { kzt: 1490, rub: 290, usd: 2.99, by: 'auto', paddle: true },   // our full check with the PDF report, up to 60 pages
  pack: { kzt: 4990, rub: 990, usd: 9.99, by: 'auto', paddle: true, n: 5 }, // five full checks
  antiplagiat: { kzt: 4490, rub: 890, by: 'person', hold: true },          // reports of other systems: not sold until there is a contract with the system
  strike: { kzt: 4990, rub: 990, by: 'person', hold: true },              // (the offer of antiplagiat.ru, 3.2.7, forbids services from a personal account)
  edit: { kzt: 390, rub: 75, by: 'person', per: 'page' },                  // an editor works on style, references and quotations
  format: { kzt: 6900, rub: 1290, by: 'person' },                          // layout by the rules of the university
};
export const sum = (id, cur, pages = 1) => { const p = PLANS[id]; return p?.[cur] && !p.hold ? p[cur] * (p.per ? Math.max(1, Math.min(400, pages | 0)) : 1) : 0; };
