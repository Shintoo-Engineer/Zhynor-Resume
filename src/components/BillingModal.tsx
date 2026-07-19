import React, { useState } from 'react';
import { X, Zap, Loader2, ShieldCheck } from 'lucide-react';
import { UserProfile } from '../types';
import { openRazorpayCheckout } from '../utils/razorpay';
import { createOrder, verifyPayment, apiConfigured, Entitlement } from '../utils/api';

interface Props {
  user: UserProfile;
  idToken: string | null;
  onClose: () => void;
  onUpgradeSuccess: (entitlement: Entitlement, reference: string) => void;
}

const AMOUNT = 49;

export function BillingModal({ user, idToken, onClose, onUpgradeSuccess }: Props) {
  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState('');

  const handlePay = async () => {
    setError('');
    setProcessing(true);
    try {
      const order = await createOrder(idToken!);
      const result = await openRazorpayCheckout({
        orderId: order.orderId,
        amount: order.amount,
        currency: order.currency,
        keyId: order.keyId,
        name: 'Zhynor Resume',
        description: '4 resume credits',
        prefillName: user.name,
        prefillEmail: user.email,
      });

      if (!result.success) {
        setProcessing(false);
        return; // user closed the checkout — not an error, just no-op
      }

      // The frontend never decides "payment succeeded" on its own — it hands
      // Razorpay's response to the server, which re-verifies the signature
      // with the key secret (never exposed to the browser) before granting
      // anything. Only what the server returns here is trusted.
      const verified = await verifyPayment({
        razorpay_order_id: result.razorpay_order_id!,
        razorpay_payment_id: result.razorpay_payment_id!,
        razorpay_signature: result.razorpay_signature!,
      });

      if (verified.success) {
        onUpgradeSuccess({ premium: verified.premium, credits: verified.credits }, result.razorpay_payment_id!);
      } else {
        setError('Payment could not be verified. If money was deducted, it will be auto-refunded by Razorpay within a few days — please contact support.');
      }
    } catch (err: any) {
      setError(
        err?.message === 'missing-id-token' || err?.message === 'invalid-id-token'
          ? 'Please sign in with Google again to verify your identity before paying.'
          : 'Something went wrong starting the payment. Please try again.'
      );
    } finally {
      setProcessing(false);
    }
  };

  const canPay = apiConfigured() && !!idToken;

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl w-full max-w-sm overflow-hidden max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100 sticky top-0 bg-white">
          <h2 className="font-bold text-slate-900 flex items-center gap-1.5">
            <Zap size={16} className="text-amber-500" /> Unlock Premium
          </h2>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-700">
            <X size={18} />
          </button>
        </div>

        <div className="p-5">
          <div className="bg-indigo-50 rounded-xl p-4 text-center mb-5">
            <div className="text-3xl font-extrabold text-indigo-800">₹{AMOUNT}</div>
            <p className="text-[12px] text-indigo-600 mt-1">
              4 resume downloads (PDF or DOCX) · credits never expire
            </p>
          </div>

          <p className="text-[12px] text-slate-500 text-center mb-4">
            Resumes are free to build and preview. Downloading requires payment —
            there's no free or watermarked download, so a paid download is
            always the real, final file.
          </p>

          {!apiConfigured() && (
            <p className="text-[11px] text-amber-700 bg-amber-50 border border-amber-200 rounded-lg px-3 py-2 mb-3">
              Payments aren't connected on this deployment yet. Set{' '}
              <code className="font-mono">VITE_API_BASE_URL</code> to your deployed
              worker (see <code className="font-mono">/worker/README.md</code>).
            </p>
          )}
          {apiConfigured() && !idToken && (
            <p className="text-[11px] text-amber-700 bg-amber-50 border border-amber-200 rounded-lg px-3 py-2 mb-3">
              Sign in with Google to purchase Premium — payment is tied to a
              verified identity so it can't be spoofed.
            </p>
          )}

          <button
            onClick={handlePay}
            disabled={processing || !canPay}
            className="w-full flex items-center justify-center gap-2 bg-[#0b2447] text-white rounded-lg py-3 text-sm font-semibold hover:opacity-90 disabled:opacity-50"
          >
            {processing ? <Loader2 size={16} className="animate-spin" /> : null}
            Pay ₹{AMOUNT} securely
          </button>
          <p className="text-[10.5px] text-slate-400 text-center mt-2">
            Opens Razorpay's checkout — pay via GPay, PhonePe, Paytm, any UPI
            app, card, or netbanking.
          </p>

          {error && <p className="text-[11px] text-red-600 mt-3 text-center">{error}</p>}

          <div className="flex items-start gap-1.5 mt-4 text-[10.5px] text-slate-400">
            <ShieldCheck size={13} className="shrink-0 mt-0.5" />
            <span>
              Every payment is verified on our server before any credits are
              granted — this can't be bypassed by editing the app in your
              browser.
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
