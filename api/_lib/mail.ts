// Отправка PDF на почту через Resend (https://resend.com).
import type { Planner } from '../../shared/planner.js';
import type { Report } from '../../shared/report.js';
import { CONSCIOUSNESS, MISSION, PERSONAL_YEAR } from '../../shared/suicai.js';
import { HttpError } from './stripe.js';

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);

export const isEmail = (e: unknown): e is string =>
  typeof e === 'string' && e.length <= 254 && /^[^\s@<>"',;]+@[^\s@<>"',;]+\.[^\s@<>"',;]{2,}$/.test(e);

function html(r: Report, siteUrl: string): string {
  const c = CONSCIOUSNESS[r.calc.consciousness];
  const m = MISSION[r.calc.mission];
  const y = PERSONAL_YEAR[r.calc.personalYear];
  const badge = (n: number, l: string, s: string) =>
    `<td align="center" style="padding:10px;width:33%"><div style="font:700 34px Georgia,serif;color:#d9b35b">${n}</div><div style="font:11px Arial,sans-serif;letter-spacing:1px;color:#b9a27a;text-transform:uppercase">${l}</div><div style="font:15px Georgia,serif;color:#f3e7c9">${esc(s)}</div></td>`;
  return `<!doctype html><html><body style="margin:0;background:#0d0a07;padding:24px 12px">
<table width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;margin:0 auto;background:#17110b;border:1px solid #6b5326;border-radius:16px">
<tr><td align="center" style="padding:28px 20px 8px"><img src="${siteUrl}/seal-256.png" width="120" height="120" alt="Код судьбы" style="display:block;border-radius:50%"></td></tr>
<tr><td align="center" style="padding:6px 24px;font:700 26px Georgia,serif;color:#f3e7c9">${esc(r.title)}</td></tr>
<tr><td style="padding:8px 28px 4px;font:15px/1.6 Georgia,serif;color:#d8c8a6">${esc(r.intro)}</td></tr>
<tr><td style="padding:8px 16px"><table width="100%"><tr>${badge(r.calc.consciousness, 'сознание', c.title)}${badge(r.calc.mission, 'миссия', m.title)}${badge(r.calc.personalYear, `год ${r.calc.targetYear}`, y.title)}</tr></table></td></tr>
<tr><td style="padding:8px 28px 24px;font:14px/1.6 Arial,sans-serif;color:#b9a27a">Полный разбор — во вложении (PDF). Его можно распечатать или сохранить.<br><br><i style="color:#d9b35b">«${esc(r.affirmation)}»</i></td></tr>
<tr><td align="center" style="padding:14px;border-top:1px solid #3a2c15;font:12px Arial,sans-serif;color:#7d6a4a">Код судьбы · Prediction &amp; Destiny<br><a href="${siteUrl}" style="color:#d9b35b">${esc(siteUrl.replace(/^https?:\/\//, ''))}</a></td></tr>
</table></body></html>`;
}

function plannerHtml(p: Planner, siteUrl: string): string {
  return `<!doctype html><html><body style="margin:0;background:#0d0a07;padding:24px 12px">
<table width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;margin:0 auto;background:#17110b;border:1px solid #6b5326;border-radius:16px">
<tr><td align="center" style="padding:28px 20px 8px"><img src="${siteUrl}/seal-256.png" width="120" height="120" alt="Код судьбы" style="display:block;border-radius:50%"></td></tr>
<tr><td align="center" style="padding:6px 24px;font:700 26px Georgia,serif;color:#f3e7c9">${esc(p.title)}</td></tr>
<tr><td style="padding:8px 28px;font:16px/1.6 Georgia,serif;color:#d9b35b"><b>${esc(p.goalStatement)}</b></td></tr>
<tr><td style="padding:4px 28px 24px;font:14px/1.6 Arial,sans-serif;color:#b9a27a">Ваш маршрут на ${p.year} год — во вложении (PDF, около 17 страниц). Распечатайте его, подпишите обязательство на второй странице и уделяйте плану 20 минут каждое воскресенье.<br><br><i style="color:#d9b35b">«${esc(p.affirmation)}»</i></td></tr>
<tr><td align="center" style="padding:14px;border-top:1px solid #3a2c15;font:12px Arial,sans-serif;color:#7d6a4a">Код судьбы · Prediction &amp; Destiny</td></tr>
</table></body></html>`;
}

export async function sendDocEmail(to: string, type: 'report' | 'planner', doc: any, pdf: Buffer, filename: string, siteUrl: string) {
  const key = process.env.RESEND_API_KEY;
  if (!key) throw new HttpError(503, 'Отправка на почту пока не настроена. Скачайте PDF кнопкой выше.');
  const from = process.env.EMAIL_FROM || 'Код судьбы <onboarding@resend.dev>';
  const isPlanner = type === 'planner';
  const res = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      from,
      to: [to],
      subject: isPlanner ? `Ваш маршрут к цели на ${doc.year} год — «Код судьбы»` : `${doc.title} — ваш разбор «Код судьбы»`,
      html: isPlanner ? plannerHtml(doc as Planner, siteUrl) : html(doc as Report, siteUrl),
      attachments: [{ filename, content: pdf.toString('base64') }],
      ...(process.env.EMAIL_REPLY_TO ? { reply_to: process.env.EMAIL_REPLY_TO } : {}),
    }),
    signal: AbortSignal.timeout(20_000),
  });
  if (!res.ok) {
    console.error('Resend error', res.status, (await res.text()).slice(0, 300));
    throw new HttpError(502, 'Не удалось отправить письмо. Попробуйте позже или скачайте PDF.');
  }
}
