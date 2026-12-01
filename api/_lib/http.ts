import type { VercelRequest, VercelResponse } from '@vercel/node';
import { HttpError } from './stripe.js';

type Handler = (req: VercelRequest, res: VercelResponse) => Promise<unknown>;

/** Общая обёртка: только нужный метод, JSON-ошибки на русском. */
export function route(method: 'GET' | 'POST', fn: Handler) {
  return async (req: VercelRequest, res: VercelResponse) => {
    res.setHeader('Cache-Control', 'no-store');
    if (req.method !== method) {
      res.setHeader('Allow', method);
      return res.status(405).json({ error: 'Метод не поддерживается' });
    }
    try {
      await fn(req, res);
    } catch (e: any) {
      const status = e instanceof HttpError ? e.status : 500;
      if (status >= 500) console.error(e);
      if (!res.headersSent) res.status(status).json({ error: e?.message || 'Внутренняя ошибка' });
    }
  };
}

export function body(req: VercelRequest): any {
  if (typeof req.body === 'string') {
    try {
      return JSON.parse(req.body);
    } catch {
      return {};
    }
  }
  return req.body || {};
}
