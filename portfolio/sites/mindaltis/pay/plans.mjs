// Prices of Mindaltis Plus, approved by the owner on 25.12.2026. Nothing secret: this file is published.
// The payment Worker, the signing key and the owner's page are shared with Mechanica (sites/mechanica/pay): one Worker answers /pay/* on both hosts,
// and a plan name that starts with "plus" opens this site only (sites/mechanica/app/pro.js).
import { PAY as SHARED } from '../../mechanica/pay/plans.mjs';
export const PLUS = { plus30: { usd: 4.99, kzt: 2500, days: 30 }, plus365: { usd: 14.99, kzt: 7500, days: 365 } };
export const PLUS_PRICES = { plus30: 'pri_01mapc68wy2c5q7kdhzjyxn5s1', plus365: 'pri_01mapce5dmr6v6q3dtn9chyc3j' }; // price ids from Paddle, public
export const PAY = {
  on: true, plus: true, publicKey: SHARED.publicKey, api: '/pay',
  paddle: { ...SHARED.paddle, prices: PLUS_PRICES },
  ways: { card: false, kaspi: true }, // card: switch on when Paddle has approved mindaltis.disserio.com
};
