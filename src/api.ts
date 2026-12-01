import type { Report } from '../shared/report';
import type { ReportKind } from '../shared/suicai';

export const PAYMENT_LINK: string = import.meta.env.VITE_STRIPE_PAYMENT_LINK || '';
export const PRICE_LABEL: string = import.meta.env.VITE_PRICE_LABEL || '5 €';

async function call<T>(url: string, init?: RequestInit): Promise<T> {
  const res = await fetch(url, init);
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || `Ошибка ${res.status}`);
  return data as T;
}

export interface SessionInfo {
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

export const emailReport = (token: string, email: string) =>
  call<{ ok: true }>('/api/email', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ token, email }),
  });

export async function downloadPdf(token: string, fileName: string) {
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
const K_SESSION = 'kod.session';
const K_REPORTS = 'kod.reports';

export const saveSessionId = (id: string) => localStorage.setItem(K_SESSION, id);
export const loadSessionId = () => localStorage.getItem(K_SESSION);

export function loadReports(): SavedReport[] {
  try {
    return JSON.parse(localStorage.getItem(K_REPORTS) || '[]');
  } catch {
    return [];
  }
}
export function saveReport(r: SavedReport) {
  const all = [r, ...loadReports().filter((x) => x.report.id !== r.report.id)].slice(0, 12);
  try {
    localStorage.setItem(K_REPORTS, JSON.stringify(all));
  } catch {
    /* хранилище переполнено — не критично */
  }
}

export function paymentUrl(): string {
  return PAYMENT_LINK;
}

export { pdfFileName as pdfName } from '../shared/report';
