import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { existsSync, readFileSync } from "node:fs";
import { extname, join, normalize, resolve } from "node:path";
import { searchRapidApiJobs } from "./lib/rapidapi-jobs.mjs";
import { createCheckoutSession, verifyPaidDownload } from "./lib/commerce.mjs";

const root = resolve(".");
const port = Number(process.env.PORT || 4181);

loadLocalEnv();

const mimeTypes = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8"
};

createServer(async (request, response) => {
  const url = new URL(request.url || "/", `http://${request.headers.host || "127.0.0.1"}`);

  if (url.pathname === "/api/jobs") {
    const result = await searchRapidApiJobs({
      role: url.searchParams.get("role") || "",
      location: url.searchParams.get("location") || "United States",
      countryCode: url.searchParams.get("countryCode") || "",
      jobType: url.searchParams.get("jobType") || "any",
      keywords: url.searchParams.get("keywords") || ""
    });
    sendJson(response, result, result.error ? 502 : 200);
    return;
  }

  if (url.pathname === "/api/checkout" && request.method === "POST") {
    const result = await createLocalCheckout(url.origin);
    sendJson(response, result.body, result.statusCode);
    return;
  }

  if (url.pathname === "/api/download" && request.method === "GET") {
    await sendPaidDownload(url.searchParams.get("session_id"), response);
    return;
  }

  await sendStaticFile(url.pathname, response);
}).listen(port, "127.0.0.1", () => {
  console.log(`Job Skill Planner running at http://127.0.0.1:${port}/`);
});

async function sendStaticFile(pathname, response) {
  const requestedPath = pathname === "/" ? "/index.html" : decodeURIComponent(pathname);
  if (requestedPath === "/paid" || requestedPath.startsWith("/paid/")) {
    response.writeHead(404);
    response.end("Not found");
    return;
  }
  const filePath = normalize(join(root, requestedPath));

  if (!filePath.startsWith(root)) {
    response.writeHead(403);
    response.end("Forbidden");
    return;
  }

  try {
    const file = await readFile(filePath);
    response.writeHead(200, {
      "Content-Type": mimeTypes[extname(filePath)] || "application/octet-stream"
    });
    response.end(file);
  } catch {
    response.writeHead(404);
    response.end("Not found");
  }
}

function sendJson(response, body, statusCode = 200) {
  response.writeHead(statusCode, {
    "Content-Type": "application/json; charset=utf-8",
    "Cache-Control": "no-store"
  });
  response.end(JSON.stringify(body));
}

async function stripeClient() {
  const secretKey = process.env.STRIPE_SECRET_KEY;
  if (!secretKey || secretKey.includes("your_")) return null;
  const Stripe = (await import("stripe")).default;
  return new Stripe(secretKey);
}

async function createLocalCheckout(origin) {
  const stripe = await stripeClient();
  if (!stripe) return { statusCode: 503, body: { error: "Checkout is being connected. Please try again soon." } };

  try {
    const session = await createCheckoutSession({ stripe, origin });
    return { statusCode: 200, body: { url: session.url } };
  } catch (error) {
    return {
      statusCode: 500,
      body: { error: error.message || "Could not create Stripe Checkout session." }
    };
  }
}

async function sendPaidDownload(sessionId, response) {
  try {
    const stripe = await stripeClient();
    const verification = await verifyPaidDownload({ stripe, sessionId });
    if (!verification.ok) {
      response.writeHead(verification.status, { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "no-store" });
      response.end(verification.error);
      return;
    }
    const file = await readFile(resolve("paid/job-skill-planner-full-kit.html"));
    response.writeHead(200, {
      "Content-Type": "text/html; charset=utf-8",
      "Content-Disposition": "attachment; filename=job-skill-planner-full-kit.html",
      "Cache-Control": "private, no-store"
    });
    response.end(file);
  } catch {
    response.writeHead(403, { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "no-store" });
    response.end("The paid download could not be verified.");
  }
}

function loadLocalEnv() {
  for (const filename of [".env.local", ".env"]) {
    const filePath = resolve(filename);
    if (!existsSync(filePath)) continue;

    const lines = readFileSync(filePath, "utf8").split(/\r?\n/);
    for (const line of lines) {
      const trimmed = line.trim();
      if (!trimmed || trimmed.startsWith("#")) continue;
      const index = trimmed.indexOf("=");
      if (index === -1) continue;
      const key = trimmed.slice(0, index).trim();
      const value = trimmed.slice(index + 1).trim();
      if (key && !process.env[key]) process.env[key] = value;
    }
  }
}
