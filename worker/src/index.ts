// Zhynor Resume — payment & entitlement backend.
//
// Why this exists: a purely static frontend can never securely gate a
// download — anyone can open devtools and set `isPremium = true` in
// localStorage or call a JS function directly. The only way to make
// "you must actually pay ₹49 before you can download" true is to have a
// server hold two secrets the browser never sees (the Razorpay key secret,
// used to cryptographically verify a payment really happened) and be the
// single source of truth for "has this person paid" (Workers KV), which the
// frontend can only read, never write to directly.
//
// Runs on Cloudflare Workers' free tier (100k requests/day) + Workers KV
// free tier (100k reads/day, 1k writes/day) — no monthly cost at small
// scale. See ../README.md for deployment steps.

export interface Env {
  ENTITLEMENTS: KVNamespace;
  RAZORPAY_KEY_ID: string;
  RAZORPAY_KEY_SECRET: string;
  GOOGLE_CLIENT_ID: string;
  ALLOWED_ORIGIN: string;
}

const AMOUNT_PAISE = 4900; // ₹49
const CREDITS_PER_PURCHASE = 4;

function corsHeaders(env: Env): Record<string, string> {
  return {
    'Access-Control-Allow-Origin': env.ALLOWED_ORIGIN || '*',
    'Access-Control-Allow-Methods': 'GET,POST,OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
  };
}

function json(data: unknown, env: Env, status = 200): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: { 'Content-Type': 'application/json', ...corsHeaders(env) },
  });
}

// ---------- Google ID token verification (no library, just Web Crypto) ----------

function base64UrlToUint8Array(b64url: string): Uint8Array {
  const b64 = b64url.replace(/-/g, '+').replace(/_/g, '/').padEnd(Math.ceil(b64url.length / 4) * 4, '=');
  const bin = atob(b64);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  return bytes;
}

function base64UrlDecodeJson(b64url: string): any {
  return JSON.parse(new TextDecoder().decode(base64UrlToUint8Array(b64url)));
}

let cachedCerts: { keys: any[]; fetchedAt: number } | null = null;

async function getGoogleJwk(kid: string): Promise<any> {
  const ONE_HOUR = 60 * 60 * 1000;
  if (!cachedCerts || Date.now() - cachedCerts.fetchedAt > ONE_HOUR) {
    const res = await fetch('https://www.googleapis.com/oauth2/v3/certs');
    const data = await res.json<{ keys: any[] }>();
    cachedCerts = { keys: data.keys, fetchedAt: Date.now() };
  }
  const jwk = cachedCerts.keys.find((k) => k.kid === kid);
  if (!jwk) {
    // Cache miss could mean Google rotated keys — refetch once before giving up.
    cachedCerts = null;
    const res = await fetch('https://www.googleapis.com/oauth2/v3/certs');
    const data = await res.json<{ keys: any[] }>();
    cachedCerts = { keys: data.keys, fetchedAt: Date.now() };
    return cachedCerts.keys.find((k) => k.kid === kid) || null;
  }
  return jwk;
}

/** Verifies a Google Identity Services ID token and returns the trusted email, or null if invalid. */
async function verifyGoogleIdToken(idToken: string, expectedAudience: string): Promise<string | null> {
  try {
    const [headerB64, payloadB64, sigB64] = idToken.split('.');
    if (!headerB64 || !payloadB64 || !sigB64) return null;

    const header = base64UrlDecodeJson(headerB64);
    const payload = base64UrlDecodeJson(payloadB64);

    if (payload.aud !== expectedAudience) return null;
    if (payload.iss !== 'https://accounts.google.com' && payload.iss !== 'accounts.google.com') return null;
    if (typeof payload.exp !== 'number' || payload.exp * 1000 < Date.now()) return null;
    if (payload.email_verified !== true && payload.email_verified !== 'true') return null;
    if (!payload.email) return null;

    const jwk = await getGoogleJwk(header.kid);
    if (!jwk) return null;

    const key = await crypto.subtle.importKey(
      'jwk',
      jwk,
      { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' },
      false,
      ['verify']
    );
    const signature = base64UrlToUint8Array(sigB64);
    const signedData = new TextEncoder().encode(`${headerB64}.${payloadB64}`);
    const valid = await crypto.subtle.verify('RSASSA-PKCS1-v1_5', key, signature, signedData);

    return valid ? payload.email : null;
  } catch {
    return null;
  }
}

// ---------- Razorpay signature verification ----------

async function hmacSha256Hex(message: string, secret: string): Promise<string> {
  const key = await crypto.subtle.importKey(
    'raw',
    new TextEncoder().encode(secret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign']
  );
  const sig = await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(message));
  return Array.from(new Uint8Array(sig))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

// ---------- Entitlement ledger (Workers KV) ----------

interface Entitlement {
  premium: boolean;
  credits: number;
}

async function getEntitlement(env: Env, email: string): Promise<Entitlement> {
  const raw = await env.ENTITLEMENTS.get(`user:${email}`);
  return raw ? JSON.parse(raw) : { premium: false, credits: 0 };
}

async function saveEntitlement(env: Env, email: string, ent: Entitlement): Promise<void> {
  await env.ENTITLEMENTS.put(`user:${email}`, JSON.stringify(ent));
}

// ---------- Handlers ----------

async function handleCreateOrder(req: Request, env: Env): Promise<Response> {
  const { idToken } = await req.json<{ idToken?: string }>();
  if (!idToken) return json({ error: 'missing-id-token' }, env, 401);

  const email = await verifyGoogleIdToken(idToken, env.GOOGLE_CLIENT_ID);
  if (!email) return json({ error: 'invalid-id-token' }, env, 401);

  const auth = 'Basic ' + btoa(`${env.RAZORPAY_KEY_ID}:${env.RAZORPAY_KEY_SECRET}`);
  const orderRes = await fetch('https://api.razorpay.com/v1/orders', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: auth },
    body: JSON.stringify({
      amount: AMOUNT_PAISE,
      currency: 'INR',
      receipt: `zr_${Date.now()}`,
      notes: { email, product: 'zhynor-resume-premium' },
    }),
  });

  if (!orderRes.ok) {
    const errBody = await orderRes.text();
    return json({ error: 'razorpay-order-failed', detail: errBody }, env, 502);
  }
  const order = await orderRes.json<{ id: string; amount: number; currency: string }>();

  // Remember which email this order belongs to, so verify-payment can trust
  // *this*, not whatever email the client claims at verification time.
  await env.ENTITLEMENTS.put(`order:${order.id}`, email, { expirationTtl: 60 * 60 });

  return json({ orderId: order.id, amount: order.amount, currency: order.currency, keyId: env.RAZORPAY_KEY_ID }, env);
}

async function handleVerifyPayment(req: Request, env: Env): Promise<Response> {
  const body = await req.json<{
    razorpay_order_id?: string;
    razorpay_payment_id?: string;
    razorpay_signature?: string;
  }>();
  const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = body;
  if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
    return json({ error: 'missing-fields' }, env, 400);
  }

  // The email is whatever was recorded when the order was created — never
  // trust a client-supplied email at this step, or someone could claim
  // credits for an order they didn't actually pay for under a different name.
  const email = await env.ENTITLEMENTS.get(`order:${razorpay_order_id}`);
  if (!email) return json({ error: 'unknown-or-expired-order' }, env, 400);

  const expectedSignature = await hmacSha256Hex(`${razorpay_order_id}|${razorpay_payment_id}`, env.RAZORPAY_KEY_SECRET);
  if (expectedSignature !== razorpay_signature) {
    return json({ error: 'invalid-signature' }, env, 400);
  }

  // Idempotency: a payment_id can only ever grant credits once, even if this
  // endpoint gets called twice (retry, replay, etc).
  const alreadyProcessed = await env.ENTITLEMENTS.get(`payment:${razorpay_payment_id}`);
  if (alreadyProcessed) {
    const ent = await getEntitlement(env, email);
    return json({ success: true, ...ent, note: 'already-processed' }, env);
  }

  const ent = await getEntitlement(env, email);
  const updated: Entitlement = { premium: true, credits: ent.credits + CREDITS_PER_PURCHASE };
  await saveEntitlement(env, email, updated);
  await env.ENTITLEMENTS.put(`payment:${razorpay_payment_id}`, email, { expirationTtl: 60 * 60 * 24 * 90 });
  await env.ENTITLEMENTS.delete(`order:${razorpay_order_id}`);

  return json({ success: true, ...updated }, env);
}

async function handleGetEntitlement(req: Request, env: Env): Promise<Response> {
  const idToken = new URL(req.url).searchParams.get('idToken');
  if (!idToken) return json({ error: 'missing-id-token' }, env, 401);

  const email = await verifyGoogleIdToken(idToken, env.GOOGLE_CLIENT_ID);
  if (!email) return json({ error: 'invalid-id-token' }, env, 401);

  const ent = await getEntitlement(env, email);
  return json(ent, env);
}

async function handleConsumeCredit(req: Request, env: Env): Promise<Response> {
  const { idToken } = await req.json<{ idToken?: string }>();
  if (!idToken) return json({ error: 'missing-id-token' }, env, 401);

  const email = await verifyGoogleIdToken(idToken, env.GOOGLE_CLIENT_ID);
  if (!email) return json({ error: 'invalid-id-token' }, env, 401);

  const ent = await getEntitlement(env, email);
  if (!ent.premium || ent.credits <= 0) {
    return json({ success: false, ...ent }, env, 402);
  }
  const updated: Entitlement = { premium: ent.premium, credits: ent.credits - 1 };
  await saveEntitlement(env, email, updated);
  return json({ success: true, ...updated }, env);
}

export default {
  async fetch(req: Request, env: Env): Promise<Response> {
    if (req.method === 'OPTIONS') {
      return new Response(null, { headers: corsHeaders(env) });
    }

    const url = new URL(req.url);
    try {
      if (req.method === 'POST' && url.pathname === '/api/create-order') return await handleCreateOrder(req, env);
      if (req.method === 'POST' && url.pathname === '/api/verify-payment') return await handleVerifyPayment(req, env);
      if (req.method === 'GET' && url.pathname === '/api/entitlement') return await handleGetEntitlement(req, env);
      if (req.method === 'POST' && url.pathname === '/api/consume-credit') return await handleConsumeCredit(req, env);
      return json({ error: 'not-found' }, env, 404);
    } catch (err) {
      return json({ error: 'internal-error', detail: String(err) }, env, 500);
    }
  },
};
