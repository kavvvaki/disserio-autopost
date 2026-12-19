import test from "node:test";
import assert from "node:assert/strict";
import { createHmac } from "node:crypto";
import { Ledger, ManualKaspiLink, PaddleProvider, StandardWebhooks, choose, applyPayment, applyRefund } from "../ecosystem/pay/core.mjs";

test("ledger: balanced, integer, idempotent", () => {
  const l = new Ledger();
  assert.throws(() => l.post("a", [{ account: "x", amount: 100 }, { account: "y", amount: -99 }]), /unbalanced/);
  assert.throws(() => l.post("b", [{ account: "x", amount: 1.5 }, { account: "y", amount: -1.5 }]), /integer/);
  l.post("c", [{ account: "x", amount: 100 }, { account: "y", amount: -100 }]);
  const r = l.post("c", [{ account: "x", amount: 100 }, { account: "y", amount: -100 }]);
  assert.equal(r.duplicate, true);
  assert.equal(l.balance("x"), 100);
});

test("kaspi manual: no auto-confirm, webhook never trusted, admin needs receipt", async () => {
  const k = new ManualKaspiLink({ payLink: "https://pay.kaspi.kz/pay/example" });
  const c = await k.createCheckout({ id: "o1", amount: 500000, currency: "KZT" });
  assert.equal(c.autoConfirm, false);
  assert.equal(await k.verifyWebhook("{}", {}), false);
  assert.throws(() => k.confirmByAdmin({ id: "o1", amount: 1 }, { adminId: "a" }), /receipt/);
  await assert.rejects(k.createCheckout({ id: "o2", amount: 1, currency: "USD" }), /KZT/);
});

test("paddle: valid signature passes, tampered/old fails", async () => {
  const secret = "pdl_ntfset_test", body = '{"event_id":"evt_1","event_type":"transaction.completed","data":{"currency_code":"USD","custom_data":{"order_id":"o1"},"details":{"totals":{"grand_total":"990"}}}}';
  const ts = 1766000000, h1 = createHmac("sha256", secret).update(`${ts}:${body}`).digest("hex");
  const p = new PaddleProvider({ webhookSecret: secret });
  assert.equal(await p.verifyWebhook(body, { "paddle-signature": `ts=${ts};h1=${h1}` }, ts * 1000), true);
  assert.equal(await p.verifyWebhook(body + " ", { "paddle-signature": `ts=${ts};h1=${h1}` }, ts * 1000), false);
  assert.equal(await p.verifyWebhook(body, { "paddle-signature": `ts=${ts};h1=${h1}` }, (ts + 3600) * 1000), false);
  const ev = p.parseEvent(body);
  assert.deepEqual([ev.type, ev.amount, ev.orderId], ["payment.succeeded", 990, "o1"]);
});

test("standard webhooks: v1 signature", async () => {
  const raw = Buffer.from("test-secret-key-32-bytes-long!!!");
  const secret = "whsec_" + raw.toString("base64"), id = "msg_1", ts = 1766000000, body = '{"a":1}';
  const sig = createHmac("sha256", raw).update(`${id}.${ts}.${body}`).digest("base64");
  const v = new StandardWebhooks(secret);
  const h = { "webhook-id": id, "webhook-timestamp": String(ts), "webhook-signature": `v1,${sig}` };
  assert.equal(await v.verify(body, h, ts * 1000), true);
  assert.equal(await v.verify('{"a":2}', h, ts * 1000), false);
});

test("choose provider", () => {
  assert.equal(choose({ country: "KZ", productType: "service", currency: "KZT", enabled: ["kaspi_manual", "paddle"] }), "kaspi_manual");
  assert.equal(choose({ country: "KZ", productType: "tool", currency: "KZT", enabled: ["kaspi_manual", "paddle"] }), "paddle");
  assert.equal(choose({ country: "VN", productType: "tool", currency: "USD", enabled: [] }), null);
});

test("apply payment: replayed webhook does not double credit; refund", () => {
  const l = new Ledger();
  const ev = { type: "payment.succeeded", provider: "paddle", eventId: "evt_1", orderId: "o1", amount: 990, currency: "USD" };
  applyPayment(l, ev, { userId: "u1", product: "images", credits: 100 });
  applyPayment(l, ev, { userId: "u1", product: "images", credits: 100 });
  assert.equal(l.balance("user:u1:credits"), 100);
  assert.equal(l.balance("revenue:images"), -990);
  applyRefund(l, { provider: "paddle", refundId: "r1", amount: 990, product: "images" });
  assert.equal(l.balance("revenue:images"), 0);
  assert.equal(l.balance("refunds"), -990);
});
