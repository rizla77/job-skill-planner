import Stripe from "stripe";
import { createCheckoutSession } from "../../lib/commerce.mjs";

export default async function checkout(request) {
  if (request.method !== "POST") return json({ error: "Method not allowed." }, 405);
  if (!process.env.STRIPE_SECRET_KEY) return json({ error: "Checkout is being connected. Please try again soon." }, 503);

  try {
    const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);
    const origin = process.env.SITE_URL || new URL(request.url).origin;
    const session = await createCheckoutSession({ stripe, origin });
    return json({ url: session.url });
  } catch (error) {
    console.error("Checkout session failed", error);
    return json({ error: "Secure checkout could not be opened. Please try again." }, 500);
  }
}

function json(body, status = 200) {
  return Response.json(body, { status, headers: { "Cache-Control": "no-store" } });
}
