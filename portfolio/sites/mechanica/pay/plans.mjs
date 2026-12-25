// One place for prices and for switching payments on. While `on` is false every tool is free and the site says so.
// Nothing secret belongs here: this file is published. Secrets live only in the payment Worker.
export const PAY = {
  on: true,
  publicKey: { kty: 'EC', crv: 'P-256', x: 'MSJmcuhW0O0oWGQjUpGRnWuu3GJchnmVN3Wh_6RgJTs', y: 'i39J8bceP74oW5ZyUkBsq3N6pgVA-wOrXxe67r6GYKs' }, // public half of the signing key, read once from GET /pay/public of the payment Worker
  api: '/pay', // the payment Worker, on the same host
  paddle: { env: 'production', token: 'live_a02c0b0cd9298606c992d2bbfc2', prices: { month: 'pri_01maj3dwjfhegacpycth7ne8x4', year: 'pri_01maj3ecp883qc4rn4hhzvwmrp', school: 'pri_01maj3ep1kqpj7yn5em3kmapck' } }, // client-side token and price ids from Paddle: both are public
  ways: { card: true, kaspi: false, kz: false, crypto: false }, // Paddle, Kaspi link with the owner's confirmation (ru and kk pages), Robokassa.kz, NOWPayments; each turns on when its account is approved
};
export const PLANS = { month: { usd: 5, kzt: 2500, days: 31 }, year: { usd: 29, kzt: 14500, days: 366 }, school: { usd: 79, kzt: 39500, days: 366 } };
export const SELLER = 'Sole Proprietor AKHMETZHANOV'; // legal name as registered with Paddle; the owner agreed to show it
// Full details for buyers in Kazakhstan; the owner agreed on 24.12.2026 to publish them on the terms page, Robokassa.kz requires it.
export const SELLER_KZ = { ru: 'ИП Ахметжанов Жомарт Маратович, ИИН 930223351187, г. Кокшетау, Казахстан', kk: 'ЖК Ахметжанов Жомарт Маратович, ЖСН 930223351187, Көкшетау қ., Қазақстан' };
