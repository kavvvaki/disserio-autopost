// Prices of Meridoa Plus, approved by the owner on 25.12.2026. Nothing secret: this file is published.
// The payment Worker, the signing key and the owner's page are shared with Mechanica (sites/mechanica/pay); a plan name that starts with "trip" opens this site only.
import { PAY as SHARED } from '../../mechanica/pay/plans.mjs';
export const TRIP = { trip30: { usd: 4.99, kzt: 2500, days: 30 }, trip365: { usd: 14.99, kzt: 7500, days: 365 } };
export const TRIP_PRICES = {}; // price ids from Paddle, public; the card button appears when both are here and Paddle has approved the domain
export const PAY = {
  on: true, plus: 'trip', publicKey: SHARED.publicKey, api: '/pay',
  paddle: { ...SHARED.paddle, prices: TRIP_PRICES },
  ways: { card: false, kaspi: true },
};
