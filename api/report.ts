import { randomUUID } from 'node:crypto';
import { buildBaseReport, cleanName, type Report } from '../shared/report.js';
import { calculate, parseDate, type ReportKind } from '../shared/suicai.js';
import { generateAiReport } from './_lib/ai.js';
import { body, route } from './_lib/http.js';
import { HttpError, getPaidSession, setCounters } from './_lib/stripe.js';
import { makeToken } from './_lib/token.js';

// POST /api/report { sessionId, name, birthDate, kind } — сгенерировать один оплаченный разбор.
export default route('POST', async (req, res) => {
  const b = body(req);
  const name = cleanName(b.name);
  const kind: ReportKind = b.kind === 'child' ? 'child' : 'self';
  if (!name) throw new HttpError(400, 'Укажите имя');
  if (!parseDate(String(b.birthDate))) throw new HttpError(400, 'Укажите корректную дату рождения');

  const paid = await getPaidSession(b.sessionId);
  if (paid.used >= paid.limit) throw new HttpError(402, 'Все разборы по этой оплате уже использованы');

  // Резервируем разбор до генерации, чтобы не выдать больше оплаченного.
  await setCounters(paid, { used: paid.used + 1 });

  const calc = calculate(String(b.birthDate));
  const id = randomUUID();
  const base = buildBaseReport(calc, name, kind, id);
  let report: Report;
  try {
    const ai = await generateAiReport(calc, name, kind);
    report = { ...base, ...ai, title: ai.title || base.title, generatedAt: new Date().toISOString(), source: 'ai' };
  } catch (e) {
    console.error('AI generation failed, using base report:', e);
    if (process.env.REQUIRE_AI === 'true') {
      await setCounters(paid, { used: paid.used }).catch(() => {});
      throw new HttpError(503, 'Сервис временно перегружен. Разбор не списан — попробуйте через минуту.');
    }
    report = { ...base, generatedAt: new Date().toISOString(), source: 'base' };
  }

  const remaining = Math.max(0, paid.limit - paid.used - 1);
  res.json({ report, token: makeToken({ sessionId: paid.sessionId, report }), remaining });
});
