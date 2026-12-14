const HEADERS = {
  "Cache-Control": "no-store",
  "X-Robots-Tag": "noindex",
};

const OFFER_LABELS = {
  compare: "Compare before you buy",
  "check-unit": "Check the exact unit",
  "find-sample": "Find a part or sample",
};

const RATE_WINDOW_MS = 10 * 60 * 1000;
const RATE_MAX = 5;
const MAX_BODY_BYTES = 16384;
const memoryBuckets = new Map();

const json = (data, status = 200, extra = {}) =>
  Response.json(data, { status, headers: { ...HEADERS, ...extra } });

const cleanLine = (value, max) =>
  typeof value === "string" ? value.replace(/[\r\n]+/g, " ").trim().slice(0, max) : "";

const isLocalPreviewHost = (url) =>
  url.hostname === "localhost" || url.hostname === "127.0.0.1";

const isProductionOpen = (env) =>
  env?.SHENZHEN_INTAKE_OPEN === "true" &&
  typeof env?.RESEND_API_KEY === "string" &&
  env.RESEND_API_KEY.trim().length > 0 &&
  typeof env?.SHENZHEN_INBOX_EMAIL === "string" &&
  env.SHENZHEN_INBOX_EMAIL.trim().length > 0 &&
  typeof env?.SHENZHEN_FROM_EMAIL === "string" &&
  env.SHENZHEN_FROM_EMAIL.trim().length > 0;

async function sha256Hex(value) {
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(value));
  return Array.from(new Uint8Array(digest), (b) => b.toString(16).padStart(2, "0")).join("");
}

async function checkRateLimit(request) {
  const rawIp = request.headers.get("CF-Connecting-IP") || "local";
  const key = await sha256Hex(`sz:${rawIp}`);
  const now = Date.now();

  if (memoryBuckets.size > 500) memoryBuckets.clear();
  const entry = memoryBuckets.get(key);
  if (!entry || now - entry.start > RATE_WINDOW_MS) {
    memoryBuckets.set(key, { start: now, count: 1 });
  } else {
    entry.count += 1;
    if (entry.count > RATE_MAX) {
      return Math.ceil((entry.start + RATE_WINDOW_MS - now) / 1000);
    }
  }

  try {
    const cache = globalThis.caches?.default;
    if (cache) {
      const cacheUrl = `https://rate-limit.internal/shenzhen-inquiry/${key}`;
      const cached = await cache.match(cacheUrl);
      let count = 1;
      let start = now;
      if (cached) {
        const parsed = await cached.json().catch(() => null);
        if (parsed && now - parsed.start <= RATE_WINDOW_MS) {
          start = parsed.start;
          count = parsed.count + 1;
        }
      }
      const ttl = Math.max(1, Math.ceil((start + RATE_WINDOW_MS - now) / 1000));
      await cache.put(
        cacheUrl,
        new Response(JSON.stringify({ start, count }), {
          headers: { "Cache-Control": `public, max-age=${ttl}` },
        }),
      );
      if (count > RATE_MAX) return ttl;
    }
  } catch {
    // Fall back to isolate-local rate limiting if Cache API is unavailable.
  }

  return 0;
}

export async function onRequestGet({ request, env }) {
  const url = new URL(request.url);
  if (isProductionOpen(env)) {
    return json({ ok: true, open: true, mode: "live" });
  }
  if (isLocalPreviewHost(url)) {
    return json({ ok: true, open: true, mode: "preview-mock" });
  }
  return json({ ok: true, open: false, mode: "closed" });
}

export async function onRequestPost({ request, env }) {
  const url = new URL(request.url);
  if (request.headers.get("Origin") !== url.origin) {
    return json({ ok: false, error: "Submit the form directly from the Shenzhen page." }, 403);
  }

  const live = isProductionOpen(env);
  const localPreview = !live && isLocalPreviewHost(url);

  if (!live && !localPreview) {
    return json(
      {
        ok: false,
        closed: true,
        error:
          "Requests aren’t open yet. Real submissions are closed until clearance and inbox activation are confirmed.",
      },
      503,
    );
  }

  const retryAfter = await checkRateLimit(request);
  if (retryAfter > 0) {
    return json(
      {
        ok: false,
        error: "Too many requests from this connection. Please wait a few minutes and try again.",
      },
      429,
      { "Retry-After": String(retryAfter) },
    );
  }

  const declaredLength = Number(request.headers.get("Content-Length") || 0);
  if (declaredLength > MAX_BODY_BYTES) {
    return json({ ok: false, error: "Request payload is too large." }, 413);
  }

  let rawText;
  try {
    rawText = await request.text();
  } catch {
    return json({ ok: false, error: "Could not read request body." }, 400);
  }

  if (rawText.length > MAX_BODY_BYTES) {
    return json({ ok: false, error: "Request payload is too large." }, 413);
  }

  let body;
  try {
    body = JSON.parse(rawText);
  } catch {
    return json({ ok: false, error: "Invalid request payload." }, 400);
  }

  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return json({ ok: false, error: "Invalid request payload." }, 400);
  }

  // Honeypot spam filter
  if (typeof body.company === "string" && body.company.trim().length > 0) {
    return json({ ok: false, error: "Unable to process request." }, 400);
  }

  // Minimum dwell check to filter automated instant posts
  if (body.startedAt !== undefined && body.startedAt !== "") {
    const startedAt = Number(body.startedAt);
    const now = Date.now();
    if (!Number.isFinite(startedAt) || startedAt > now + 60_000 || now - startedAt < 1200) {
      return json(
        { ok: false, error: "Please take a moment to review your request before sending." },
        400,
      );
    }
  }

  const offer = typeof body.offer === "string" ? body.offer.trim() : "compare";
  if (!Object.hasOwn(OFFER_LABELS, offer)) {
    return json({ ok: false, error: "Choose one of the listed request types." }, 400);
  }

  const rawEmail = typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
  if (
    !rawEmail ||
    rawEmail.length > 254 ||
    /[\r\n]/.test(rawEmail) ||
    !/^[^\s@]+@[^\s@.]+(?:\.[^\s@.]+)+$/.test(rawEmail)
  ) {
    return json({ ok: false, error: "Enter a valid email address." }, 400);
  }

  const brief = typeof body.brief === "string" ? body.brief.trim() : "";
  if (brief.length < 10) {
    return json(
      { ok: false, error: "Add a short note (at least 10 characters) describing what you’re looking for." },
      400,
    );
  }
  if (brief.length > 2000) {
    return json({ ok: false, error: "Keep your note under 2,000 characters." }, 400);
  }
  const urlMatches = brief.match(/https?:\/\//gi) || [];
  if (urlMatches.length > 4) {
    return json({ ok: false, error: "Include at most a few reference links in your note." }, 400);
  }

  const link = cleanLine(body.link, 500);
  if (link) {
    try {
      const parsed = new URL(link);
      if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
        return json({ ok: false, error: "Reference link must start with http:// or https://." }, 400);
      }
    } catch {
      return json({ ok: false, error: "Enter a valid reference link starting with https:// or http://." }, 400);
    }
  }

  const country = cleanLine(body.country, 80);
  const quantity = cleanLine(body.quantity, 60);
  const budget = cleanLine(body.budget, 60);
  const timing = cleanLine(body.timing, 80);

  if (localPreview) {
    return json({
      ok: true,
      mode: "preview-mock",
      message: "Got it. I’ll reply by email. Nothing has been ordered.",
    });
  }

  const lines = [
    `Request type: ${OFFER_LABELS[offer]} (${offer})`,
    `Reply-To: ${rawEmail}`,
    link ? `Link: ${link}` : null,
    country ? `Country: ${country}` : null,
    quantity ? `Quantity: ${quantity}` : null,
    budget ? `Budget: ${budget}` : null,
    timing ? `Timing: ${timing}` : null,
    "",
    "What they are looking for:",
    brief,
    "",
    "—",
    "Sent from himanshufr.me/shenzhen. No order has been placed and no payment was collected.",
  ]
    .filter((line) => line !== null)
    .join("\n");

  try {
    const resendRes = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${env.RESEND_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: env.SHENZHEN_FROM_EMAIL,
        to: [env.SHENZHEN_INBOX_EMAIL],
        reply_to: rawEmail,
        subject: `[Shenzhen] ${OFFER_LABELS[offer]} inquiry`,
        text: lines,
      }),
    });

    if (!resendRes.ok) {
      return json(
        { ok: false, error: "Could not deliver your request right now. Please try again shortly." },
        502,
      );
    }

    return json({
      ok: true,
      mode: "live",
      message: "Got it. I’ll reply by email. Nothing has been ordered.",
    });
  } catch {
    return json(
      { ok: false, error: "Could not deliver your request right now. Please try again shortly." },
      502,
    );
  }
}
