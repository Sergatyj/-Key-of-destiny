import type { Report } from '../shared/report';
import type { ReportKind } from '../shared/suicai';

import type { Planner, PlannerInput } from '../shared/planner';

export type Product = 'reports' | 'planner';
export const PAYMENT_LINK: string = import.meta.env.VITE_STRIPE_PAYMENT_LINK || 'https://buy.stripe.com/bJe7sE7nHadPaG84E81B602';
export const PLANNER_LINK: string = import.meta.env.VITE_STRIPE_PLANNER_LINK || 'https://buy.stripe.com/fZu3co4bvgCdcOgdaE1B603';
export const PRICE_LABEL: string = import.meta.env.VITE_PRICE_LABEL || '5 €';
export const PLANNER_PRICE: string = import.meta.env.VITE_PLANNER_PRICE_LABEL || '9,90 €';

async function call<T>(url: string, init?: RequestInit): Promise<T> {
  const res = await fetch(url, init);
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || `Ошибка ${res.status}`);
  return data as T;
}

export interface SessionInfo {
  product: Product;
  limit: number;
  used: number;
  remaining: number;
  email: string | null;
  demo: boolean;
}

export const getSession = (id: string) => call<SessionInfo>(`/api/session?session_id=${encodeURIComponent(id)}`);

export const createReport = (sessionId: string, name: string, birthDate: string, kind: ReportKind) =>
  call<{ report: Report; token: string; remaining: number }>('/api/report', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ sessionId, name, birthDate, kind }),
  });

export const createPlanner = (sessionId: string, input: PlannerInput) =>
  call<{ planner: Planner; token: string; remaining: number }>('/api/planner', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ sessionId, ...input }),
  });

export const emailReport = (token: string, email: string) =>
  call<{ ok: true }>('/api/email', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ token, email }),
  });

export async function downloadPdf(token: string, fileName: string) {
  // fileName — латиница (см. pdfFileName), иначе часть браузеров переименует файл в «download»
  const res = await fetch('/api/pdf', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ token }),
  });
  if (!res.ok) {
    const d = await res.json().catch(() => ({}));
    throw new Error(d.error || 'Не удалось создать PDF');
  }
  const blob = await res.blob();
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = fileName;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 30_000);
}

// ── Локальное хранилище: доступ и готовые разборы остаются на устройстве ──
export interface SavedReport {
  report: Report;
  token: string;
}
export interface SavedPlanner {
  planner: Planner;
  token: string;
}
const K_SESSION: Record<Product, string> = { reports: 'kod.session', planner: 'kod.planner.session' };
const K_REPORTS = 'kod.reports';
const K_PLANNERS = 'kod.planners';
const K_LAST = 'kod.last';

const ls = {
  get: (k: string) => {
    try {
      return localStorage.getItem(k);
    } catch {
      return null;
    }
  },
  set: (k: string, v: string) => {
    try {
      localStorage.setItem(k, v);
    } catch {
      /* приватный режим / переполнено — не критично */
    }
  },
};

export const saveSessionId = (id: string, product: Product) => ls.set(K_SESSION[product], id);
export const loadSessionId = (product: Product) => ls.get(K_SESSION[product]);
/** Дата, введённая на главной до оплаты, — подставим её после возврата из Stripe. */
export const savePendingDate = (d: string) => ls.set('kod.pending', d);
export const loadPendingDate = () => ls.get('kod.pending') || '';

/** Анкета планера, заполненная до оплаты (сфера, ниша, цель). */
export type PendingPlanner = Partial<Pick<PlannerInput, 'sphere' | 'niche' | 'goal'>>;
export const savePendingPlanner = (p: PendingPlanner) => ls.set('kod.pendingPlanner', JSON.stringify(p));
export function loadPendingPlanner(): PendingPlanner {
  try {
    return JSON.parse(ls.get('kod.pendingPlanner') || '{}') || {};
  } catch {
    return {};
  }
}
export const pendingPlannerReady = (p = loadPendingPlanner()) => (p.niche || '').trim().length >= 2 && (p.goal || '').trim().length >= 5;

export const saveLastSession = (id: string) => ls.set(K_LAST, id);
export const loadLastSession = () => ls.get(K_LAST);

export function loadPlanners(): SavedPlanner[] {
  try {
    return JSON.parse(ls.get(K_PLANNERS) || '[]');
  } catch {
    return [];
  }
}
export function savePlanner(p: SavedPlanner) {
  ls.set(K_PLANNERS, JSON.stringify([p, ...loadPlanners().filter((x) => x.planner.id !== p.planner.id)].slice(0, 5)));
}

export function loadReports(): SavedReport[] {
  try {
    return JSON.parse(ls.get(K_REPORTS) || '[]');
  } catch {
    return [];
  }
}
export function saveReport(r: SavedReport) {
  const all = [r, ...loadReports().filter((x) => x.report.id !== r.report.id)].slice(0, 12);
  ls.set(K_REPORTS, JSON.stringify(all));
}

export function paymentUrl(product: Product = 'reports'): string {
  return product === 'planner' ? PLANNER_LINK : PAYMENT_LINK;
}

export { pdfFileName as pdfName } from '../shared/report';
export const plannerPdfName = (p: Planner) => `Marshrut-k-celi-${p.year}.pdf`;
