import React from 'react';
import { ShieldAlert, X } from 'lucide-react';
import { GoogleSignInButton } from './GoogleSignInButton';

interface Props {
  onSignedIn: (name: string, email: string, photoURL?: string, idToken?: string) => void;
  onDismiss: () => void;
}

// Google ID tokens expire (~1 hour). Since payment credits are only ever
// trusted from the server, and the server only trusts a fresh, verified
// token, a long-idle session needs to re-prove identity before it can pay
// or consume a download credit again. Building resumes still works without
// this — it's only required for anything that touches billing.
export function ReauthPrompt({ onSignedIn, onDismiss }: Props) {
  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl w-full max-w-sm p-5">
        <div className="flex items-start justify-between mb-3">
          <div className="flex items-center gap-2 text-slate-900 font-bold">
            <ShieldAlert size={16} className="text-amber-500" /> Please sign in again
          </div>
          <button onClick={onDismiss} className="text-slate-400 hover:text-slate-700">
            <X size={18} />
          </button>
        </div>
        <p className="text-[12px] text-slate-500 mb-4">
          Your sign-in has expired. Sign in with Google again to verify your
          identity before purchasing or downloading a resume.
        </p>
        <GoogleSignInButton onSignIn={onSignedIn} />
      </div>
    </div>
  );
}
