// Проверка оплаты через Stripe без SDK и без базы данных.
// Счётчик использованных разборов хранится в metadata платежа (PaymentIntent).

const API = 'https://api.stripe.com/v1';

export const REPORTS_PER_PAYMENT = Number(process.env.REPORTS_PER_PAYMENT || 2);
export const EMAILS_PER_PAYMENT = Number(process.env.EMAILS_PER_PAYMENT || 10);

export interface PaidSession {
  sessionId: string;
  paymentIntentId: string | null;
  used: number;
  emails: number;
  limit: number;
  customerEmail: string | null;
  demo: boolean;
}

export class HttpError extends Error {
  constructor(public status: number, message: string) {
    super(message);
  }
}

const demoEnabled = () => process.env.DEMO_MODE === 'true';
// Демо-режим только для проверки — память процесса, без оплаты.
const demoState = { used: 0, emails: 0 };

async function stripe(path: string, init?: { method?: string; form?: Record<string, string> }) {
  const key = process.env.STRIPE_SECRET_KEY;
  if (!key) throw new HttpError(500, 'Оплата не настроена: нет STRIPE_SECRET_KEY');
  const res = await fetch(`${API}${path}`, {
    method: init?.method || 'GET',
    headers: {
      Authorization: `Bearer ${key}`,
      ...(init?.form ? { 'Content-Type': 'application/x-www-form-urlencoded' } : {}),
    },
    body: init?.form ? new URLSearchParams(init.form).toString() : undefined,
  });
  const data: any = await res.json();
  if (!res.ok) {
    if (res.status === 404) throw new HttpError(404, 'Платёж не найден');
    throw new HttpError(502, `Stripe: ${data?.error?.message || res.status}`);
  }
  return data;
}

export function isValidSessionId(id: unknown): id is string {
  return typeof id === 'string' && (/^cs_(test|live)_[A-Za-z0-9]{10,200}$/.test(id) || (demoEnabled() && id === 'demo'));
}

export async function getPaidSession(sessionId: unknown): Promise<PaidSession> {
  if (!isValidSessionId(sessionId)) throw new HttpError(400, 'Неверный идентификатор оплаты');
  if (sessionId === 'demo') {
    return { sessionId, paymentIntentId: null, used: demoState.used, emails: demoState.emails, limit: REPORTS_PER_PAYMENT, customerEmail: null, demo: true };
  }
  const s = await stripe(`/checkout/sessions/${encodeURIComponent(sessionId)}?expand[]=payment_intent`);
  if (s.payment_status !== 'paid') throw new HttpError(402, 'Оплата ещё не подтверждена');
  const linkId = process.env.STRIPE_PAYMENT_LINK_ID;
  if (linkId && s.payment_link !== linkId) throw new HttpError(403, 'Этот платёж не относится к сервису «Код судьбы»');
  const pi = s.payment_intent;
  if (!pi || typeof pi !== 'object') throw new HttpError(500, 'У платежа нет PaymentIntent');
  if (pi.status === 'canceled' || (pi.amount_received ?? 0) <= 0) throw new HttpError(402, 'Платёж не завершён');
  const md = pi.metadata || {};
  return {
    sessionId,
    paymentIntentId: pi.id,
    used: Number(md.kod_used || 0),
    emails: Number(md.kod_emails || 0),
    limit: Number(md.kod_limit || REPORTS_PER_PAYMENT),
    customerEmail: s.customer_details?.email || null,
    demo: false,
  };
}

export async function setCounters(p: PaidSession, patch: { used?: number; emails?: number }) {
  if (p.demo) {
    if (patch.used !== undefined) demoState.used = patch.used;
    if (patch.emails !== undefined) demoState.emails = patch.emails;
    return;
  }
  const form: Record<string, string> = {};
  if (patch.used !== undefined) form['metadata[kod_used]'] = String(patch.used);
  if (patch.emails !== undefined) form['metadata[kod_emails]'] = String(patch.emails);
  await stripe(`/payment_intents/${p.paymentIntentId}`, { method: 'POST', form });
}
