/// <reference types="vite/client" />

interface ImportMetaEnv {
  // Google OAuth Client ID — used both for one-tap sign-in and by the
  // /worker backend to verify ID tokens server-side. Must match the value
  // set as GOOGLE_CLIENT_ID in the worker's secrets.
  readonly VITE_GOOGLE_CLIENT_ID?: string;
  // URL of the deployed /worker (e.g. https://zhynor-resume-api.<sub>.workers.dev).
  // Payments and downloads are disabled until this is set — there is no
  // client-only fallback, since that would mean nothing is truly verified.
  readonly VITE_API_BASE_URL?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
