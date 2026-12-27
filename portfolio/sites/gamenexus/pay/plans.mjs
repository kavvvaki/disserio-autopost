// GameNexus Pro. Paddle (cards, PayPal, Apple Pay worldwide) switches on when the domain is approved in Paddle, the
// price exists and the owner says so: fill paddleClient (public client token), paddle.pro (price id) and set on: true.
// Kaspi (Kazakhstan): the owner's payment link; the buyer sends a request from the site and the owner confirms it in /admin/.
// Switched on by the owner on 27.12.2026.
export const PAY = { on: true, paddleEnv: 'production', paddleClient: 'live_a02c0b0cd9298606c992d2bbfc2', paddle: { pro: 'pri_01manx6s2cycrbgt1g5vkbzbqv' }, kaspi: 'https://pay.kaspi.kz/pay/e9ekrftl' };
export const PLANS = { pro: { usd: 2.99, kzt: 1490, days: 30 } };
