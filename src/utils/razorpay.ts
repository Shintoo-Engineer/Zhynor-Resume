// Loads Razorpay's Checkout.js (free to embed — Razorpay only charges a
// per-transaction fee when a payment actually succeeds, no monthly cost).
//
// This checkout is opened with a real `order_id` created server-side (see
// utils/api.ts + /worker), which is what makes the payment verifiable: the
// order and the eventual payment signature are both anchored to a specific
// order Razorpay knows about, so the signature returned here can be checked
// against Razorpay's key secret on the server — something a browser can
// never do trustworthily on its own. Razorpay's checkout also surfaces UPI
// (GPay/PhonePe/Paytm/BHIM) as one-tap payment options automatically on
// phones, alongside cards and netbanking.

declare global {
  interface Window {
    Razorpay: any;
  }
}

let scriptPromise: Promise<void> | null = null;

function loadRazorpayScript(): Promise<void> {
  if (window.Razorpay) return Promise.resolve();
  if (!scriptPromise) {
    scriptPromise = new Promise((resolve, reject) => {
      const script = document.createElement('script');
      script.src = 'https://checkout.razorpay.com/v1/checkout.js';
      script.onload = () => resolve();
      script.onerror = () => reject(new Error('Could not load Razorpay checkout.'));
      document.body.appendChild(script);
    });
  }
  return scriptPromise;
}

export interface RazorpayCheckoutResult {
  success: boolean;
  razorpay_order_id?: string;
  razorpay_payment_id?: string;
  razorpay_signature?: string;
}

export async function openRazorpayCheckout(opts: {
  orderId: string;
  amount: number; // paise, as returned by the server
  currency: string;
  keyId: string;
  name: string;
  description: string;
  prefillName?: string;
  prefillEmail?: string;
}): Promise<RazorpayCheckoutResult> {
  await loadRazorpayScript();

  return new Promise((resolve) => {
    const rzp = new window.Razorpay({
      key: opts.keyId,
      order_id: opts.orderId,
      amount: opts.amount,
      currency: opts.currency,
      name: opts.name,
      description: opts.description,
      prefill: {
        name: opts.prefillName || '',
        email: opts.prefillEmail || '',
      },
      theme: { color: '#4338CA' },
      handler: function (response: any) {
        resolve({
          success: true,
          razorpay_order_id: response.razorpay_order_id,
          razorpay_payment_id: response.razorpay_payment_id,
          razorpay_signature: response.razorpay_signature,
        });
      },
      modal: {
        ondismiss: function () {
          resolve({ success: false });
        },
      },
    });
    rzp.on('payment.failed', function () {
      resolve({ success: false });
    });
    rzp.open();
  });
}
