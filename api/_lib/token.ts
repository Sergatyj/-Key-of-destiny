// Подписанный «токен отчёта»: позволяет скачать PDF / отправить письмо
// только для отчёта, который действительно сгенерировал наш сервер.
import { createHmac, timingSafeEqual } from 'node:crypto';
import type { Report } from '../../shared/report.js';

function secret(): string {
  const s = process.env.REPORT_SIGNING_SECRET || process.env.STRIPE_SECRET_KEY;
  if (!s) {
    if (process.env.DEMO_MODE === 'true') return 'demo-secret';
    throw new Error('Нет REPORT_SIGNING_SECRET');
  }
  return s;
}

const b64 = (s: string) => Buffer.from(s, 'utf8').toString('base64url');
const sign = (data: string) => createHmac('sha256', secret()).update(data).digest('base64url');

export interface TokenPayload {
  sessionId: string;
  report: Report;
}

export function makeToken(p: TokenPayload): string {
  const data = b64(JSON.stringify(p));
  return `${data}.${sign(data)}`;
}

export function readToken(token: unknown): TokenPayload | null {
  if (typeof token !== 'string' || token.length > 300_000) return null;
  const [data, sig] = token.split('.');
  if (!data || !sig) return null;
  const expected = Buffer.from(sign(data));
  const got = Buffer.from(sig);
  if (expected.length !== got.length || !timingSafeEqual(expected, got)) return null;
  try {
    return JSON.parse(Buffer.from(data, 'base64url').toString('utf8'));
  } catch {
    return null;
  }
}
