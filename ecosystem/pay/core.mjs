// DISSERIO Pay — ядро платежей (SANDBOX). Реальные платежи не включены.
// Паспорт v4 §6, PAYMENTS_MATRIX.md §2. Работает в Cloudflare Workers и Node 20+ (WebCrypto).
//
// Состав:
//   Ledger           — двойная запись в минимальных единицах (центы/тиын), идемпотентность по ключу.
//   PaymentProvider  — интерфейс адаптера: createCheckout, verifyWebhook, parseEvent, refund.
//   ManualKaspiLink  — Kaspi Pay по ссылке/QR: подтверждение ТОЛЬКО админом, автоматического webhook нет.
//   PaddleProvider   — проверка подписи Paddle-Signature (ts=…;h1=…), HMAC-SHA256 над `${ts}:${body}`.
//   StandardWebhooks — проверка подписи формата Standard Webhooks (Dodo Payments и др.).
//   choose()         — выбор провайдера по стране покупателя, типу продукта и валюте.
// Перед боевым включением сверить форматы подписей с текущей документацией провайдеров.

const enc = new TextEncoder();
const subtle = globalThis.crypto.subtle;

async function hmac(keyBytes, msg) {
  const k = await subtle.importKey("raw", keyBytes, { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  return new Uint8Array(await subtle.sign("HMAC", k, enc.encode(msg)));
}
const hex = (b) => [...b].map((x) => x.toString(16).padStart(2, "0")).join("");
const b64 = (b) => btoa(String.fromCharCode(...b));
const unb64 = (s) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));
function safeEq(a, b) {
  if (typeof a !== "string" || typeof b !== "string" || a.length !== b.length) return false;
  let r = 0; for (let i = 0; i < a.length; i++) r |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return r === 0;
}

// ---------- Ledger ----------
// Счета: "user:<id>:credits", "revenue:<product>", "provider:<name>:clearing", "refunds".
// Каждая проводка — набор строк с суммой 0 (дебет = кредит). Повтор с тем же ключом не меняет баланс.
export class Ledger {
  constructor(store = new Map()) { this.entries = []; this.keys = store; }
  post(key, lines, meta = {}) {
    if (!key) throw new Error("idempotency key required");
    if (this.keys.has(key)) return { duplicate: true, entry: this.keys.get(key) };
    if (!Array.isArray(lines) || lines.length < 2) throw new Error("need >= 2 lines");
    let sum = 0;
    for (const l of lines) {
      if (!Number.isInteger(l.amount)) throw new Error("amount must be integer minor units");
      if (!l.account) throw new Error("account required");
      sum += l.amount;
    }
    if (sum !== 0) throw new Error("unbalanced entry");
    const entry = { key, lines: lines.map((l) => ({ ...l })), meta, at: meta.at || new Date().toISOString() };
    this.entries.push(entry); this.keys.set(key, entry);
    return { duplicate: false, entry };
  }
  balance(account) {
    let s = 0; for (const e of this.entries) for (const l of e.lines) if (l.account === account) s += l.amount;
    return s;
  }
}

// ---------- Провайдеры ----------
export class PaymentProvider {
  constructor(name) { this.name = name; }
  async createCheckout() { throw new Error("not implemented"); }
  async verifyWebhook() { return false; }
  parseEvent() { throw new Error("not implemented"); }
  async refund() { throw new Error("not implemented"); }
}

// Kaspi по ссылке/QR. Покупатель сам вводит сумму, продавцу приходит уведомление в приложении.
// Поэтому оплату подтверждает только админ после сверки в Kaspi Pay; webhook-подтверждения нет.
export class ManualKaspiLink extends PaymentProvider {
  constructor({ payLink }) { super("kaspi_manual"); this.payLink = payLink; }
  async createCheckout(order) {
    if (order.currency !== "KZT") throw new Error("Kaspi: only KZT");
    return { provider: this.name, mode: "manual", url: this.payLink, instructions: `Оплатите ${order.amount / 100} ₸ по ссылке Kaspi и укажите номер заказа ${order.id} в комментарии.`, autoConfirm: false };
  }
  async verifyWebhook() { return false; }          // нет API-уведомлений: никогда не доверяем входящему запросу
  confirmByAdmin(order, { adminId, kaspiReceipt }) { // вызывается только из админки под 2FA
    if (!adminId || !kaspiReceipt) throw new Error("admin and Kaspi receipt required");
    return { type: "payment.succeeded", provider: this.name, eventId: `kaspi:${kaspiReceipt}`, orderId: order.id, amount: order.amount, currency: "KZT", confirmedBy: adminId };
  }
}

export class PaddleProvider extends PaymentProvider {
  constructor({ webhookSecret, toleranceSec = 300 }) { super("paddle"); this.secret = webhookSecret; this.tol = toleranceSec; }
  async verifyWebhook(rawBody, headers, now = Date.now()) {
    const h = headers["paddle-signature"] || headers["Paddle-Signature"]; if (!h || !this.secret) return false;
    const parts = Object.fromEntries(h.split(";").map((p) => p.split("=")));
    const ts = Number(parts.ts); if (!ts || !parts.h1) return false;
    if (Math.abs(now / 1000 - ts) > this.tol) return false;
    return safeEq(hex(await hmac(enc.encode(this.secret), `${ts}:${rawBody}`)), parts.h1);
  }
  parseEvent(body) {
    const e = JSON.parse(body);
    if (e.event_type !== "transaction.completed") return { type: "ignored", eventId: e.event_id };
    const d = e.data;
    return { type: "payment.succeeded", provider: this.name, eventId: e.event_id, orderId: d.custom_data && d.custom_data.order_id,
      amount: Number(d.details && d.details.totals && d.details.totals.grand_total), currency: d.currency_code };
  }
}

// Standard Webhooks: подпись "v1,<base64>" над `${id}.${timestamp}.${body}`, ключ whsec_<base64>.
export class StandardWebhooks {
  constructor(secret, toleranceSec = 300) { this.key = unb64(String(secret).replace(/^whsec_/, "")); this.tol = toleranceSec; }
  async verify(rawBody, headers, now = Date.now()) {
    const id = headers["webhook-id"], ts = Number(headers["webhook-timestamp"]), sig = headers["webhook-signature"];
    if (!id || !ts || !sig) return false;
    if (Math.abs(now / 1000 - ts) > this.tol) return false;
    const want = b64(await hmac(this.key, `${id}.${ts}.${rawBody}`));
    return sig.split(" ").some((s) => { const [v, val] = s.split(","); return v === "v1" && safeEq(val, want); });
  }
}

// ---------- Выбор провайдера ----------
// РК + заказная услуга → Kaspi по ссылке (ручное подтверждение). Инструменты/SaaS → MoR (автоматический checkout).
export function choose({ country, productType, currency, enabled }) {
  const on = (n) => enabled.includes(n);
  if (country === "KZ" && productType === "service" && currency === "KZT" && on("kaspi_manual")) return "kaspi_manual";
  if (productType !== "service") for (const n of ["paddle", "dodo"]) if (on(n)) return n;
  if (on("invoice")) return "invoice";
  return null; // способа нет — кнопку «Оплатить» не показываем
}

// ---------- Применение события к ledger ----------
// Идемпотентно по eventId провайдера: повторная доставка webhook не начислит второй раз.
export function applyPayment(ledger, ev, { userId, product, credits = 0 }) {
  if (ev.type !== "payment.succeeded") return { skipped: true };
  if (!Number.isInteger(ev.amount) || ev.amount <= 0) throw new Error("bad amount");
  const lines = [
    { account: `provider:${ev.provider}:clearing`, amount: ev.amount },
    { account: `revenue:${product}`, amount: -ev.amount },
  ];
  const r = ledger.post(`${ev.provider}:${ev.eventId}`, lines, { orderId: ev.orderId, currency: ev.currency });
  if (!r.duplicate && credits > 0) {
    ledger.post(`${ev.provider}:${ev.eventId}:credits`, [
      { account: `user:${userId}:credits`, amount: credits },
      { account: `issued:${product}:credits`, amount: -credits },
    ]);
  }
  return r;
}

// Возврат: отрицательная проводка; кредиты списываются, но не ниже нуля остатка проверяется вызывающим кодом.
export function applyRefund(ledger, { provider, refundId, amount, product }) {
  return ledger.post(`${provider}:refund:${refundId}`, [
    { account: `revenue:${product}`, amount },
    { account: "refunds", amount: -amount },
  ]);
}
