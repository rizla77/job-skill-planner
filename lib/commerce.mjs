const PRODUCT_KEY = "job-skill-planner-full-kit";
const DEFAULT_PRICE_CENTS = 700;

export async function createCheckoutSession({ stripe, origin, priceCents = DEFAULT_PRICE_CENTS }) {
  if (!stripe) throw new Error("Stripe is not configured.");
  const amount = Number(priceCents);
  if (!Number.isInteger(amount) || amount !== DEFAULT_PRICE_CENTS) {
    throw new Error("Job Skill Planner full download must be priced at $7.");
  }

  return stripe.checkout.sessions.create({
    mode: "payment",
    line_items: [{
      price_data: {
        currency: "usd",
        product_data: {
          name: "Job Skill Planner — Full Download",
          description: "Offline job-targeting workbook, skill-gap tracker, 30-day plan, resume prompts, and interview story bank."
        },
        unit_amount: DEFAULT_PRICE_CENTS
      },
      quantity: 1
    }],
    metadata: { product: PRODUCT_KEY },
    success_url: `${origin}/success.html?session_id={CHECKOUT_SESSION_ID}`,
    cancel_url: `${origin}/job-search-kit.html?checkout=cancelled`
  });
}

export async function verifyPaidDownload({ stripe, sessionId }) {
  if (!stripe) return { ok: false, status: 503, error: "Checkout is not configured." };
  if (!/^cs_(test_|live_)?[A-Za-z0-9_]+$/.test(String(sessionId || ""))) {
    return { ok: false, status: 400, error: "A valid checkout session is required." };
  }

  const session = await stripe.checkout.sessions.retrieve(sessionId);
  const validProduct = session.metadata?.product === PRODUCT_KEY;
  const paid = session.payment_status === "paid";
  if (!validProduct || !paid) {
    return { ok: false, status: 403, error: "Payment has not been verified for this download." };
  }
  return { ok: true, session };
}

export { DEFAULT_PRICE_CENTS, PRODUCT_KEY };
