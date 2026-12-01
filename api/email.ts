import type { VercelRequest } from '@vercel/node';
import { body, route } from './_lib/http.js';
import { isEmail, sendReportEmail } from './_lib/mail.js';
import { pdfFileName, renderPdf } from './_lib/pdf.js';
import { HttpError, getPaidSession, setCounters } from './_lib/stripe.js';
import { readToken } from './_lib/token.js';

const siteUrl = (req: VercelRequest) =>
  (process.env.SITE_URL || `https://${req.headers['x-forwarded-host'] || req.headers.host}`).replace(/\/$/, '');

// POST /api/email { token, email } — отправить PDF разбора на почту.
export default route('POST', async (req, res) => {
  const b = body(req);
  const t = readToken(b.token);
  if (!t) throw new HttpError(403, 'Разбор не найден. Обновите страницу.');
  const email = String(b.email || '').trim();
  if (!isEmail(email)) throw new HttpError(400, 'Проверьте адрес почты');

  const paid = await getPaidSession(t.sessionId);
  const max = Number(process.env.EMAILS_PER_PAYMENT || 10);
  if (paid.emails >= max) throw new HttpError(429, 'Лимит писем по этой оплате исчерпан. Скачайте PDF.');

  const pdf = await renderPdf(t.report);
  await sendReportEmail(email, t.report, pdf, pdfFileName(t.report), siteUrl(req));
  await setCounters(paid, { emails: paid.emails + 1 }).catch((e) => console.error(e));
  res.json({ ok: true });
});
