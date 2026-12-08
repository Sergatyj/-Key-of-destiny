// Подписанный токен документа (разбор или планер): скачать PDF / отправить письмо можно
// только для документа, который действительно сгенерировал наш сервер. Срок действия — 1 год.
import { createHmac, timingSafeEqual } from 'node:crypto';
import { HttpError, demoEnabled } from './stripe.js';

function secret(): string {
  const s = process.env.REPORT_SIGNING_SECRET;
  if (s && s.length >= 32) return s;
  if (demoEnabled()) return 'demo-secret-demo-secret-demo-secret';
  throw new Error('REPORT_SIGNING_SECRET не задан или короче 32 символов');
}

/** Проверка до списания разбора: без секрета подписи документ не выдать — значит, и списывать нельзя. */
export function assertSigningReady() {
  try {
    secret();
  } catch (e) {
    console.error(e);
    throw new HttpError(503, 'Сервис настраивается. Разбор не списан — попробуйте позже.');
  }
}

const sign = (data: string) => createHmac('sha256', secret()).update(data).digest('base64url');
const TTL_MS = 365 * 24 * 3600 * 1000;

export interface TokenPayload<T = unknown> {
  sessionId: string;
  type: 'report' | 'planner' | 'compat';
  doc: T;
  exp: number;
}

export function makeToken<T>(p: Omit<TokenPayload<T>, 'exp'>): string {
  const data = Buffer.from(JSON.stringify({ ...p, exp: Date.now() + TTL_MS }), 'utf8').toString('base64url');
  return `${data}.${sign(data)}`;
}

export function readToken(token: unknown): TokenPayload<any> | null {
  if (typeof token !== 'string' || token.length > 400_000) return null;
  const [data, sig, extra] = token.split('.');
  if (!data || !sig || extra !== undefined) return null;
  const expected = Buffer.from(sign(data));
  const got = Buffer.from(sig);
  if (expected.length !== got.length || !timingSafeEqual(expected, got)) return null;
  try {
    const p = JSON.parse(Buffer.from(data, 'base64url').toString('utf8'));
    if (!p || typeof p.exp !== 'number' || p.exp < Date.now()) return null;
    if (p.type !== 'report' && p.type !== 'planner' && p.type !== 'compat') return null;
    return p;
  } catch {
    return null;
  }
}
