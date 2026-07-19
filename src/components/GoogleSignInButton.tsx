import React, { useEffect, useRef, useState } from 'react';

declare global {
  interface Window {
    google?: any;
  }
}

interface Props {
  onSignIn: (name: string, email: string, photoURL?: string, idToken?: string) => void;
}

function decodeJwt(token: string): any {
  const base64Url = token.split('.')[1];
  const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
  const json = decodeURIComponent(
    atob(base64)
      .split('')
      .map((c) => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2))
      .join('')
  );
  return JSON.parse(json);
}

// Google Identity Services (GSI) is a free client-side script — the ID token
// it returns is decoded right here in the browser, so no backend is needed
// to know who signed in.
export function GoogleSignInButton({ onSignIn }: Props) {
  const buttonRef = useRef<HTMLDivElement>(null);
  const [scriptReady, setScriptReady] = useState(false);
  const [scriptFailed, setScriptFailed] = useState(false);
  const clientId = import.meta.env.VITE_GOOGLE_CLIENT_ID;

  useEffect(() => {
    if (!clientId) return;
    const existing = document.getElementById('gsi-script');
    if (existing) {
      setScriptReady(true);
      return;
    }
    const script = document.createElement('script');
    script.id = 'gsi-script';
    script.src = 'https://accounts.google.com/gsi/client';
    script.async = true;
    script.defer = true;
    script.onload = () => setScriptReady(true);
    script.onerror = () => setScriptFailed(true);
    document.body.appendChild(script);
  }, [clientId]);

  useEffect(() => {
    if (!scriptReady || !clientId || !window.google || !buttonRef.current) return;

    window.google.accounts.id.initialize({
      client_id: clientId,
      callback: (response: any) => {
        try {
          const payload = decodeJwt(response.credential);
          onSignIn(payload.name, payload.email, payload.picture, response.credential);
        } catch {
          setScriptFailed(true);
        }
      },
    });
    window.google.accounts.id.renderButton(buttonRef.current, {
      theme: 'outline',
      size: 'large',
      width: 320,
      text: 'continue_with',
    });
  }, [scriptReady, clientId, onSignIn]);

  if (!clientId || scriptFailed) {
    return <ManualSignInFallback onSignIn={onSignIn} configured={!!clientId} />;
  }

  return <div ref={buttonRef} className="flex justify-center" />;
}

// Shown when VITE_GOOGLE_CLIENT_ID hasn't been configured yet, or the Google
// script can't load (e.g. offline). Keeps the app fully usable at ₹0 cost
// without forcing a Google Cloud setup before anyone can try it.
function ManualSignInFallback({ onSignIn, configured }: { onSignIn: Props['onSignIn']; configured: boolean }) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');

  return (
    <div className="w-full max-w-xs mx-auto space-y-2">
      {!configured && (
        <p className="text-[11px] text-amber-600 bg-amber-50 border border-amber-200 rounded-md px-2 py-1.5">
          Add VITE_GOOGLE_CLIENT_ID to enable one-tap Google Sign-In. Using quick sign-in for now.
        </p>
      )}
      <input
        className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm"
        placeholder="Full name"
        value={name}
        onChange={(e) => setName(e.target.value)}
      />
      <input
        className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm"
        placeholder="Email address"
        type="email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
      />
      <button
        className="w-full bg-slate-900 text-white rounded-lg py-2 text-sm font-medium disabled:opacity-40"
        disabled={!name.trim() || !/\S+@\S+\.\S+/.test(email)}
        onClick={() => onSignIn(name.trim(), email.trim())}
      >
        Continue
      </button>
    </div>
  );
}
