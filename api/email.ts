import type { VercelRequest } from '@vercel/node';
import { body, route } from './_lib/http.js';
import { isEmail, sendDocEmail } from './_lib/mail.js';
import { pdfFileName, renderPdf } from './_lib/pdf.js';
import { plannerFileName, renderPlannerPdf } from './_lib/plannerPdf.js';
import { EMAILS_PER_PAYMENT, HttpError, getPaidSession, setCounters } from './_lib/stripe.js';
import { readToken } from './_lib/token.js';

const siteUrl = (req: VercelRequest) => {
  if (process.env.SITE_URL) return process.env.SITE_URL.replace(/\/$/, '');
  const host = String(req.headers['x-forwarded-host'] || req.headers.host || '');
  if (!/^[a-z0-9.-]+(:\d+)?$/i.test(host)) throw new HttpError(400, 'Некорректный адрес сайта');
  return `https://${host}`;
};

// POST /api/email { token, email } — отправить PDF на почту.
export default route(
  'POST',
  async (req, res) => {
    const b = body(req);
    const t = readToken(b.token);
    if (!t) throw new HttpError(403, 'Документ не найден. Обновите страницу.');
    const email = String(b.email || '').trim();
    if (!isEmail(email)) throw new HttpError(400, 'Проверьте адрес почты');

    const paid = await getPaidSession(t.sessionId);
    if (paid.emails >= EMAILS_PER_PAYMENT) throw new HttpError(429, 'Лимит писем по этой оплате исчерпан. Скачайте PDF.');
    await setCounters(paid, { emails: paid.emails + 1 }); // считаем до отправки — против спама параллельными запросами

    const isPlanner = t.type === 'planner';
    const pdf = isPlanner ? await renderPlannerPdf(t.doc) : await renderPdf(t.doc);
    await sendDocEmail(email, t.type, t.doc, pdf, isPlanner ? plannerFileName(t.doc) : pdfFileName(t.doc), siteUrl(req));
    res.json({ ok: true });
  },
  { limit: 5, windowMs: 60_000 },
);
