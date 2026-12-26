import type { VercelRequest, VercelResponse } from '@vercel/node';
import { errorText } from './errors.js';
import { HttpError } from './stripe.js';

type Handler = (req: VercelRequest, res: VercelResponse) => Promise<unknown>;

interface Options {
  /** Сколько запросов с одного IP разрешено за окно. */
  limit: number;
  windowMs: number;
}

// Ограничение частоты запросов (в памяти инстанса; против перебора и спама — достаточно,
// для жёсткого лимита на все инстансы подключите Vercel Firewall rate limiting).
const hits = new Map<string, number[]>();
function rateLimited(key: string, o: Options): boolean {
  const now = Date.now();
  const arr = (hits.get(key) || []).filter((t) => now - t < o.windowMs);
  arr.push(now);
  hits.set(key, arr);
  if (hits.size > 5000) for (const [k, v] of hits) if (!v.some((t) => now - t < o.windowMs)) hits.delete(k);
  return arr.length > o.limit;
}

export function clientIp(req: VercelRequest): string {
  const xf = String(req.headers['x-forwarded-for'] || '').split(',')[0].trim();
  return xf || String(req.headers['x-real-ip'] || req.socket?.remoteAddress || 'unknown');
}

/** Запросы с чужих сайтов (CSRF) отклоняем: Origin должен совпадать с нашим доменом. */
function sameOrigin(req: VercelRequest): boolean {
  const origin = req.headers.origin;
  if (!origin) return true; // не браузер или тот же источник без Origin
  try {
    const o = new URL(String(origin));
    const host = String(req.headers['x-forwarded-host'] || req.headers.host || '');
    const allowed = [host, process.env.SITE_URL ? new URL(process.env.SITE_URL).host : ''].filter(Boolean);
    return allowed.includes(o.host);
  } catch {
    return false;
  }
}

/** Общая обёртка: метод, origin, лимит частоты, JSON-ошибки без утечки внутренних деталей. */
export function route(method: 'GET' | 'POST', fn: Handler, rl: Options = { limit: 30, windowMs: 60_000 }) {
  return async (req: VercelRequest, res: VercelResponse) => {
    const msg = (s: string) => errorText(s, req.headers['x-lang']);
    res.setHeader('Cache-Control', 'no-store');
    res.setHeader('X-Content-Type-Options', 'nosniff');
    if (req.method !== method) {
      res.setHeader('Allow', method);
      return res.status(405).json({ error: 'Метод не поддерживается' });
    }
    if (method === 'POST') {
      if (!sameOrigin(req)) return res.status(403).json({ error: msg('Запрос отклонён') });
      if (!String(req.headers['content-type'] || '').includes('application/json')) return res.status(415).json({ error: 'Нужен JSON' });
    }
    const path = String(req.url || '').split('?')[0];
    if (rateLimited(`${path}:${clientIp(req)}`, rl)) {
      res.setHeader('Retry-After', String(Math.ceil(rl.windowMs / 1000)));
      return res.status(429).json({ error: msg('Слишком много запросов. Подождите минуту.') });
    }
    try {
      await fn(req, res);
    } catch (e: any) {
      const known = e instanceof HttpError;
      const status = known ? e.status : 500;
      if (!known) console.error(e);
      if (!res.headersSent) res.status(status).json({ error: msg(known ? e.message : 'Внутренняя ошибка. Попробуйте ещё раз.') });
    }
  };
}

export function body(req: VercelRequest): Record<string, any> {
  const b = typeof req.body === 'string' ? safeParse(req.body) : req.body;
  return b && typeof b === 'object' && !Array.isArray(b) ? b : {};
}
function safeParse(s: string) {
  try {
    return JSON.parse(s);
  } catch {
    return {};
  }
}
