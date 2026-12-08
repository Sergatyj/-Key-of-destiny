import { timingSafeEqual } from 'node:crypto';
// Проверка оплаты через Stripe без SDK и без базы данных.
// Счётчики использования хранятся в metadata платежа (PaymentIntent).
// Нужен ограниченный ключ (rk_live_…) с правами: Checkout Sessions — Read, PaymentIntents — Write.

const API = 'https://api.stripe.com/v1';

export type Product = 'reports' | 'planner' | 'compat';

export const LIMITS: Record<Product, number> = {
  reports: Number(process.env.REPORTS_PER_PAYMENT || 2),
  planner: Number(process.env.PLANNERS_PER_PAYMENT || 1),
  compat: Number(process.env.COMPAT_PER_PAYMENT || 1),
};

export interface PaidSession {
  sessionId: string;
  product: Product;
  paymentIntentId: string | null;
  used: number;
  emails: number;
  limit: number;
  customerEmail: string | null;
  demo: boolean;
}

export class HttpError extends Error {
  constructor(
    public status: number,
    message: string,
  ) {
    super(message);
  }
}

/** Демо-режим (оплата не нужна) работает только локально, в продакшене Vercel он заблокирован. */
export const demoEnabled = () => process.env.DEMO_MODE === 'true' && process.env.VERCEL_ENV !== 'production';
const demoState: Record<string, { used: number; emails: number }> = {};

async function stripe(path: string, init?: { method?: string; form?: Record<string, string> }) {
  const key = process.env.STRIPE_SECRET_KEY;
  if (!key) throw new HttpError(500, 'Оплата не настроена');
  const res = await fetch(`${API}${path}`, {
    method: init?.method || 'GET',
    headers: {
      Authorization: `Bearer ${key}`,
      'Stripe-Version': '2024-06-20',
      ...(init?.form ? { 'Content-Type': 'application/x-www-form-urlencoded' } : {}),
    },
    body: init?.form ? new URLSearchParams(init.form).toString() : undefined,
    signal: AbortSignal.timeout(15_000),
  });
  const data: any = await res.json().catch(() => ({}));
  if (!res.ok) {
    if (res.status === 404) throw new HttpError(404, 'Платёж не найден');
    console.error('Stripe error', res.status, data?.error?.type, data?.error?.code);
    throw new HttpError(502, 'Не удалось проверить оплату, попробуйте через минуту');
  }
  return data;
}

/**
 * Закрытый тестовый вход для владельца (без оплаты): работает, только если в Vercel задан
 * TEST_ACCESS_CODE длиной от 32 символов. Ссылки: /success?session_id=test_<код> (разборы)
 * и /success?session_id=testplanner_<код> (планер). После проверки переменную удалить.
 */
function isTestAccess(id: string): boolean {
  const code = process.env.TEST_ACCESS_CODE || '';
  const m = /^test(?:planner|compat)?_([A-Za-z0-9]{32,128})$/.exec(id);
  if (!m || code.length < 32 || !/^[A-Za-z0-9]+$/.test(code)) return false;
  const a = Buffer.from(m[1]);
  const b = Buffer.from(code);
  return a.length === b.length && timingSafeEqual(a, b);
}

export function isValidSessionId(id: unknown): id is string {
  if (typeof id !== 'string') return false;
  if (demoEnabled() && /^demo(-planner|-compat)?$/.test(id)) return true;
  if (isTestAccess(id)) return true;
  return /^cs_(test|live)_[A-Za-z0-9]{10,250}$/.test(id);
}

/** Определяем, за что заплатили: по ID ссылки оплаты, иначе по сумме. */
function productOf(s: any): Product | null {
  // ID ссылок оплаты Stripe (не секретные). Переменные окружения в Vercel, если заданы, важнее.
  const links: [string | undefined, Product][] = [
    [process.env.STRIPE_PAYMENT_LINK_ID || 'plink_1Ui0V46OB53ufQz6atczSuX6', 'reports'], // 2 разбора — 5 €
    [process.env.STRIPE_PLANNER_LINK_ID || 'plink_1Ui1bU6OB53ufQz6CAVrJv7F', 'planner'], // планер — 9,90 €
    [process.env.STRIPE_COMPAT_LINK_ID || 'plink_1UkMSN6OB53ufQz6ezy21AP2', 'compat'], // совместимость — 9,90 €
  ];
  for (const [id, product] of links) if (id && s.payment_link === id) return product;
  // Запасной путь: по названию товара в Stripe и по сумме (планер и совместимость стоят одинаково).
  const names = (s.line_items?.data || []).map((li: any) => String(li.description || '')).join(' ');
  if (/совмест|сумісн|compat/i.test(names)) return 'compat';
  if (/планер|planner|маршрут/i.test(names)) return 'planner';
  if (links.some(([id]) => id)) return null;
  const amount = Number(s.amount_total);
  if (amount === Number(process.env.REPORTS_PRICE_CENTS || 500)) return 'reports';
  if (amount === Number(process.env.PLANNER_PRICE_CENTS || 990)) return 'planner';
  return null;
}

export async function getPaidSession(sessionId: unknown): Promise<PaidSession> {
  if (!isValidSessionId(sessionId)) throw new HttpError(400, 'Неверный идентификатор оплаты');
  if (sessionId.startsWith('demo') || sessionId.startsWith('test')) {
    const product: Product = sessionId === 'demo-planner' || sessionId.startsWith('testplanner_') ? 'planner' : sessionId === 'demo-compat' || sessionId.startsWith('testcompat_') ? 'compat' : 'reports';
    const st = (demoState[sessionId] ??= { used: 0, emails: 0 });
    return { sessionId, product, paymentIntentId: null, used: st.used, emails: st.emails, limit: LIMITS[product], customerEmail: null, demo: true };
  }
  const s = await stripe(`/checkout/sessions/${encodeURIComponent(sessionId)}?expand[]=payment_intent&expand[]=line_items`);
  if (s.status !== 'complete' || s.payment_status !== 'paid') throw new HttpError(402, 'Оплата ещё не подтверждена');
  const product = productOf(s);
  if (!product) throw new HttpError(403, 'Этот платёж не относится к сервису «Код судьбы»');
  const pi = s.payment_intent;
  if (!pi || typeof pi !== 'object' || pi.status !== 'succeeded') throw new HttpError(402, 'Платёж не завершён');
  const md = pi.metadata || {};
  if (md.kod_blocked === 'true') throw new HttpError(403, 'Доступ по этой оплате закрыт');
  return {
    sessionId,
    product,
    paymentIntentId: pi.id,
    used: Number(md.kod_used || 0),
    emails: Number(md.kod_emails || 0),
    limit: Number(md.kod_limit || LIMITS[product]),
    customerEmail: s.customer_details?.email || null,
    demo: false,
  };
}

export async function setCounters(p: PaidSession, patch: { used?: number; emails?: number }) {
  if (p.demo) {
    const st = (demoState[p.sessionId] ??= { used: 0, emails: 0 });
    if (patch.used !== undefined) st.used = patch.used;
    if (patch.emails !== undefined) st.emails = patch.emails;
    return;
  }
  const form: Record<string, string> = {};
  if (patch.used !== undefined) form['metadata[kod_used]'] = String(patch.used);
  if (patch.emails !== undefined) form['metadata[kod_emails]'] = String(patch.emails);
  await stripe(`/payment_intents/${p.paymentIntentId}`, { method: 'POST', form });
}

// Защита от двойного нажатия / параллельных запросов на одну оплату в пределах инстанса.
const inFlight = new Set<string>();
export async function withSessionLock<T>(sessionId: string, fn: () => Promise<T>): Promise<T> {
  if (inFlight.has(sessionId)) throw new HttpError(409, 'Разбор уже готовится — дождитесь результата');
  inFlight.add(sessionId);
  try {
    return await fn();
  } finally {
    inFlight.delete(sessionId);
  }
}
