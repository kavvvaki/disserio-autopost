// Prices and the switch for payments. Published file: nothing secret here. While `on` is false the full report
// cannot be bought and the site says so; everything else stays free.
export const PAY = {
  on: false,
  api: '/api/pay',
  publicKey: null, // public half of the signing key, from GET /api/pay/public once the API Worker runs
  paddle: { env: 'production', token: '', prices: { report: '' } }, // client token and price id from the Paddle dashboard
  ways: { card: false, kz: false }, // Paddle (world) and Robokassa.kz; each turns on when the account is approved
  seller: '',
};
// Approved by the owner on 24.12.2026.
export const PLANS = { report: { usd: 4.99, kzt: 2490, days: 3650 } };
