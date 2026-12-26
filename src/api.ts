import type { Report } from '../shared/report';
import type { ReportKind } from '../shared/suicai';
import type { Lang } from '../shared/lang';

import type { Planner, PlannerInput } from '../shared/planner';
import { withAttribution } from './attribution';
import { getLang, tr } from './lang';
import type { Compat, CompatInput } from '../shared/compat';

export type Product = 'reports' | 'planner' | 'compat';
export const PAYMENT_LINK: string = import.meta.env.VITE_STRIPE_PAYMENT_LINK || 'https://buy.stripe.com/bJe7sE7nHadPaG84E81B602';
export const PLANNER_LINK: string = import.meta.env.VITE_STRIPE_PLANNER_LINK || 'https://buy.stripe.com/fZu3co4bvgCdcOgdaE1B603';
export const COMPAT_LINK: string = import.meta.env.VITE_STRIPE_COMPAT_LINK || 'https://buy.stripe.com/6oU6oAazT71D4hK5Ic1B605';
export const COMPAT_PRICE: string = import.meta.env.VITE_COMPAT_PRICE_LABEL || '9,90 €';
export const PRICE_LABEL: string = import.meta.env.VITE_PRICE_LABEL || '5 €';
export const PLANNER_PRICE: string = import.meta.env.VITE_PLANNER_PRICE_LABEL || '9,90 €';

async function call<T>(url: string, init?: RequestInit): Promise<T> {
  const res = await fetch(url, { ...init, headers: { ...init?.headers, 'X-Lang': getLang() } });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || `${tr(getLang(), 'Ошибка', 'Помилка', 'Błąd')} ${res.status}`);
  return data as T;
}

export interface SessionInfo {
  product: Product;
  limit: number;
  used: number;
  remaining: number;
  demo: boolean;
}

export const getSession = (id: string) => call<SessionInfo>(`/api/session?session_id=${encodeURIComponent(id)}`);

export const createReport = (sessionId: string, name: string, birthDate: string, kind: ReportKind, lang: Lang) =>
  call<{ report: Report; token: string; remaining: number }>('/api/report', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ sessionId, name, birthDate, kind, lang }),
  });

export const createPlanner = (sessionId: string, input: PlannerInput, lang: Lang) =>
  call<{ planner: Planner; token: string; remaining: number }>('/api/planner', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ sessionId, ...input, lang }),
  });

export const createCompat = (sessionId: string, input: CompatInput, lang: Lang) =>
  call<{ compat: Compat; token: string; remaining: number }>('/api/compat', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ sessionId, ...input, lang }),
  });

export async function downloadPdf(token: string, fileName: string) {
  // fileName — латиница (см. pdfFileName), иначе часть браузеров переименует файл в «download»
  const res = await fetch('/api/pdf', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'X-Lang': getLang() },
    body: JSON.stringify({ token }),
  });
  if (!res.ok) {
    const d = await res.json().catch(() => ({}));
    throw new Error(d.error || tr(getLang(), 'Не удалось создать PDF', 'Не вдалося створити PDF', 'Nie udało się utworzyć pliku PDF'));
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
const K_SESSION: Record<Product, string> = { reports: 'kod.session', planner: 'kod.planner.session', compat: 'kod.compat.session' };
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

export interface SavedCompat {
  compat: Compat;
  token: string;
}
export function loadCompats(): SavedCompat[] {
  try {
    return JSON.parse(ls.get('kod.compats') || '[]');
  } catch {
    return [];
  }
}
export function saveCompat(c: SavedCompat) {
  ls.set('kod.compats', JSON.stringify([c, ...loadCompats().filter((x) => x.compat.id !== c.compat.id)].slice(0, 5)));
}
/** Пара, введённая до оплаты совместимости. */
export const savePendingCompat = (c: Partial<CompatInput>) => ls.set('kod.pendingCompat', JSON.stringify(c));
export function loadPendingCompat(): Partial<CompatInput> {
  try {
    return JSON.parse(ls.get('kod.pendingCompat') || '{}') || {};
  } catch {
    return {};
  }
}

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
  return withAttribution(product === 'planner' ? PLANNER_LINK : product === 'compat' ? COMPAT_LINK : PAYMENT_LINK);
}

export { pdfFileName as pdfName } from '../shared/report';
export const compatPdfName = (c: Compat) => `Sovmestimost-${c.calc.targetYear}.pdf`;
export const plannerPdfName = (p: Planner) => `Marshrut-k-celi-${p.year}.pdf`;
