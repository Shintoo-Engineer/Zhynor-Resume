# Zhynor Resume — payment API

This is the piece that makes payment verification real instead of
"trust the frontend." It's a small Cloudflare Worker — free up to 100,000
requests/day, with Workers KV (also free up to its own daily limits) storing
who has actually paid. No monthly cost at typical early-stage volume.

**Why you need this at all:** in a purely static site, *any* "you're
Premium now" state lives in the browser, and a browser is something the user
fully controls — they can open devtools and set it themselves. The only fix
is a server holding a secret the browser never sees (Razorpay's key secret)
that verifies a payment really happened, and a server-side record of
entitlement that the frontend can only read.

## What it does

- `POST /api/create-order` — creates a real Razorpay order server-side and
  remembers which signed-in email it belongs to.
- `POST /api/verify-payment` — cryptographically verifies Razorpay's payment
  signature (HMAC using your key secret, which never reaches the browser).
  Only on a valid signature does it grant 4 credits + Premium — this is the
  step that can't be faked by editing frontend JS.
- `GET /api/entitlement` — the frontend calls this to find out the *real*
  premium/credits state for the signed-in user. It's the source of truth,
  not localStorage.
- `POST /api/consume-credit` — called right before every PDF/DOCX export;
  atomically decrements one credit server-side and only allows the export to
  proceed if that succeeds.

Every one of these requires a valid Google ID token, verified here against
Google's public keys — so a request can't claim to be a different user.

## Deploy (one-time, ~10 minutes)

1. **Install Wrangler & log in**
   ```bash
   cd worker
   npm install
   npx wrangler login
   ```

2. **Create the KV namespace**
   ```bash
   npx wrangler kv namespace create ENTITLEMENTS
   ```
   Copy the `id` it prints into `wrangler.toml`'s `kv_namespaces` entry.

3. **Get a Razorpay account** (free to create, they only charge a small fee
   per successful payment) at https://dashboard.razorpay.com — grab your
   **Key ID** and **Key Secret** from Settings → API Keys.

4. **Get a Google OAuth Client ID** (free) at
   https://console.cloud.google.com/apis/credentials — create an "OAuth
   client ID" of type "Web application" and add your deployed frontend's URL
   under "Authorized JavaScript origins". This is the *same* client ID you'll
   put in the frontend's `.env.local` as `VITE_GOOGLE_CLIENT_ID`.

5. **Set secrets** (these never go in a file, only in Cloudflare's encrypted
   secret store):
   ```bash
   npx wrangler secret put RAZORPAY_KEY_ID
   npx wrangler secret put RAZORPAY_KEY_SECRET
   npx wrangler secret put GOOGLE_CLIENT_ID
   ```

6. **Set `ALLOWED_ORIGIN`** in `wrangler.toml` to your deployed frontend's
   URL (e.g. `https://zhynor-resume.pages.dev`), so only your site can call
   this API.

7. **Deploy**
   ```bash
   npx wrangler deploy
   ```
   It prints a URL like `https://zhynor-resume-api.<your-subdomain>.workers.dev`
   — put that in the frontend's `.env.local` as `VITE_API_BASE_URL`.

## Local testing

```bash
npx wrangler dev
```
Runs the API on `http://localhost:8787`. Point the frontend's
`VITE_API_BASE_URL` at that while developing.
