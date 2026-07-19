// Talks to the Cloudflare Worker in /worker — the only place credits and
// Premium status are actually decided. The frontend never sets those
// itself; it only ever asks the server and shows what comes back.

const API_BASE = import.meta.env.VITE_API_BASE_URL || '';

export interface Entitlement {
  premium: boolean;
  credits: number;
}

function apiConfigured(): boolean {
  return Boolean(API_BASE);
}

async function post<T>(path: string, body: unknown): Promise<T> {
  const res = await fetch(`${API_BASE}${path}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  const data = await res.json();
  if (!res.ok) throw new ApiError(data?.error || 'request-failed', res.status, data);
  return data as T;
}

export class ApiError extends Error {
  status: number;
  data: any;
  constructor(message: string, status: number, data: any) {
    super(message);
    this.status = status;
    this.data = data;
  }
}

export async function fetchEntitlement(idToken: string): Promise<Entitlement> {
  const res = await fetch(`${API_BASE}/api/entitlement?idToken=${encodeURIComponent(idToken)}`);
  const data = await res.json();
  if (!res.ok) throw new ApiError(data?.error || 'request-failed', res.status, data);
  return data as Entitlement;
}

export function createOrder(idToken: string) {
  return post<{ orderId: string; amount: number; currency: string; keyId: string }>('/api/create-order', { idToken });
}

export function verifyPayment(payload: {
  razorpay_order_id: string;
  razorpay_payment_id: string;
  razorpay_signature: string;
}) {
  return post<{ success: boolean } & Entitlement>('/api/verify-payment', payload);
}

export function consumeCredit(idToken: string) {
  return post<{ success: boolean } & Entitlement>('/api/consume-credit', { idToken });
}

export { apiConfigured };
