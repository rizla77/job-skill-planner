import { readFile } from "node:fs/promises";
import Stripe from "stripe";
import { verifyPaidDownload } from "../../lib/commerce.mjs";

export default async function download(request) {
  if (request.method !== "GET") return new Response("Method not allowed.", { status: 405 });
  if (!process.env.STRIPE_SECRET_KEY) return new Response("Checkout is not configured.", { status: 503 });

  try {
    const sessionId = new URL(request.url).searchParams.get("session_id");
    const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);
    const verification = await verifyPaidDownload({ stripe, sessionId });
    if (!verification.ok) return new Response(verification.error, { status: verification.status });

    const kit = await readFile(new URL("../../paid/job-skill-planner-full-kit.html", import.meta.url));
    return new Response(kit, {
      headers: {
        "Content-Type": "text/html; charset=utf-8",
        "Content-Disposition": "attachment; filename=job-skill-planner-full-kit.html",
        "Cache-Control": "private, no-store"
      }
    });
  } catch (error) {
    console.error("Paid download failed", error);
    return new Response("The paid download could not be verified.", { status: 403 });
  }
}
