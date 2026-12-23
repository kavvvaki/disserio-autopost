// One place for prices and for switching payments on. While `on` is false every tool is free and the site says so.
// Nothing secret belongs here: this file is published. Secrets live only in the payment Worker.
export const PAY = {
  on: false,
  publicKey: null, // public half of the signing key, printed by tools/mechanica/paykeys.mjs
  api: '/pay', // the payment Worker, on the same host
  paddle: { env: 'production', token: '', prices: { month: '', year: '', school: '' } }, // client-side token and price ids from Paddle: both are public
  ways: { card: false, kz: false, crypto: false }, // Paddle, Robokassa.kz, NOWPayments; each turns on when its account is approved
};
export const PLANS = { month: { usd: 5, kzt: 2500, days: 31 }, year: { usd: 29, kzt: 14500, days: 366 }, school: { usd: 79, kzt: 39500, days: 366 } };
