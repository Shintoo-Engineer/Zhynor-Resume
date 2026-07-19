# Zhynor Resume

Create ATS-friendly resumes in minutes — templates, ATS scoring, resume
review, job-description matching, and PDF/DOCX export.

Building and previewing a resume is free, with no account needed for the
first steps. **Downloading it (PDF or DOCX) requires a ₹49 payment**,
verified for real on a small server — there is no watermark and no free
download, so this is safe to run as an actual paid product, not a demo.

This repo has two parts:

- **`/` (this folder):** the React frontend.
- **`/worker`:** a small Cloudflare Worker that is the *only* thing that
  decides whether someone has paid. See **[`/worker/README.md`](./worker/README.md)**
  for why this exists and how to deploy it — the frontend won't let anyone
  pay or download until it's set up.

## Run the frontend locally

**Prerequisites:** Node.js 18+

```bash
npm install
npm run dev
```

Open the printed local URL (defaults to `http://localhost:3000`). Building
and previewing resumes works immediately. Paying and downloading won't work
until you've deployed `/worker` and set the two variables below.

## Configure

Copy `.env.example` to `.env.local`:

| Variable | Required for |
|---|---|
| `VITE_GOOGLE_CLIENT_ID` | Signing in — required before paying or downloading, since payment is tied to a verified identity. |
| `VITE_API_BASE_URL` | Your deployed `/worker` URL — required for paying and downloading. Without it, those are disabled with a clear message rather than silently faking success. |

## Why a server is required (not optional)

A purely static site can never make "you must pay before downloading" true.
Any "Premium" flag would live in the browser, and a browser is fully under
the user's control — they could open devtools and set it themselves, no
payment needed. The only real fix is a server that:

1. Holds Razorpay's key secret (never sent to the browser) to cryptographically
   verify a payment actually happened.
2. Is the *only* place that records who has paid — the frontend can only ask
   it "does this signed-in user have credits?", never assert it directly.

That's what `/worker` does — see its README for the full explanation, threat
model, and deploy steps (~10 minutes, free tier).

## Deploy the frontend

```bash
npm run build
```

Deploy the `dist/` folder to Cloudflare Pages, Netlify, or any static host.
Static hosting stays free at normal traffic; `/worker` runs separately on
Cloudflare Workers' free tier.

## Stack

React + Vite + TypeScript + Tailwind. `docx` and a maintained `html2canvas`
fork + `jsPDF` generate DOCX/PDF entirely in the browser. ATS scoring, resume
review, job-description matching, and content suggestions are all rule-based
— no Gemini/OpenAI/cloud AI API, so there's no per-request AI bill.

## Pricing

- **Free:** build, edit, and preview resumes; full ATS score & review.
- **Premium — ₹49:** 4 verified downloads (PDF or DOCX, any template).
  Credits never expire. Payment verified server-side before any credit is
  granted.
