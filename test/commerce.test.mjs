import test from "node:test";
import assert from "node:assert/strict";
import { createCheckoutSession, verifyPaidDownload } from "../lib/commerce.mjs";

test("checkout is fixed at $7 and uses a server-verifiable success URL", async () => {
  let captured;
  const stripe = { checkout: { sessions: { create: async (payload) => (captured = payload, { url: "https://checkout.stripe.test/session" }) } } };
  await createCheckoutSession({ stripe, origin: "https://planner.example" });
  assert.equal(captured.line_items[0].price_data.unit_amount, 700);
  assert.equal(captured.metadata.product, "job-skill-planner-full-kit");
  assert.match(captured.success_url, /session_id=\{CHECKOUT_SESSION_ID\}$/);
});

test("download verification rejects unpaid or wrong-product sessions", async () => {
  const stripe = { checkout: { sessions: { retrieve: async () => ({ payment_status: "unpaid", metadata: { product: "wrong" } }) } } };
  const result = await verifyPaidDownload({ stripe, sessionId: "cs_test_valid123" });
  assert.equal(result.ok, false);
  assert.equal(result.status, 403);
});

test("download verification accepts only the paid full-kit session", async () => {
  const stripe = { checkout: { sessions: { retrieve: async () => ({ payment_status: "paid", metadata: { product: "job-skill-planner-full-kit" } }) } } };
  const result = await verifyPaidDownload({ stripe, sessionId: "cs_test_valid123" });
  assert.equal(result.ok, true);
});
