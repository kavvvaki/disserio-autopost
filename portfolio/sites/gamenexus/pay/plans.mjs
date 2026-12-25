// GameNexus Pro. Paddle (cards, PayPal, Apple Pay worldwide) switches on when the domain is approved in Paddle, the
// price exists and the owner says so: fill paddleClient (public client token), paddle.pro (price id) and set on: true.
// Kaspi (Kazakhstan): the owner's payment link; the buyer sends a request from the site and the owner confirms it in /admin/.
export const PAY = { on: false, paddleEnv: 'production', paddleClient: null, paddle: { pro: null }, kaspi: 'https://pay.kaspi.kz/pay/e9ekrftl' };
export const PLANS = { pro: { usd: 2.99, kzt: 1490, days: 30 } };
