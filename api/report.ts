import { randomUUID } from 'node:crypto';
import { buildBaseReport, cleanName, type Report } from '../shared/report.js';
import { calculate, parseDate, type ReportKind } from '../shared/suicai.js';
import { toLang } from '../shared/lang.js';
import { generateAiReport } from './_lib/ai.js';
import { body, route } from './_lib/http.js';
import { HttpError, getPaidSession, setCounters, withSessionLock } from './_lib/stripe.js';
import { assertSigningReady, makeToken } from './_lib/token.js';

// POST /api/report { sessionId, name, birthDate, kind } — сгенерировать один оплаченный разбор.
export default route(
  'POST',
  async (req, res) => {
    assertSigningReady();
    const b = body(req);
    const name = cleanName(b.name);
    const kind: ReportKind = b.kind === 'child' ? 'child' : 'self';
    const lang = toLang(b.lang);
    if (!name) throw new HttpError(400, 'Укажите имя');
    if (!parseDate(String(b.birthDate))) throw new HttpError(400, 'Укажите корректную дату рождения');

    const paid = await getPaidSession(b.sessionId);
    if (paid.product !== 'reports') throw new HttpError(403, 'Эта оплата — за планер, а не за разборы');

    await withSessionLock(paid.sessionId, async () => {
      const fresh = await getPaidSession(paid.sessionId); // перечитываем счётчик под замком
      if (fresh.used >= fresh.limit) throw new HttpError(402, 'Все разборы по этой оплате уже использованы');
      await setCounters(fresh, { used: fresh.used + 1 }); // резервируем до генерации

      const calc = calculate(String(b.birthDate));
      const base = buildBaseReport(calc, name, kind, randomUUID(), lang);
      let report: Report;
      try {
        const ai = await generateAiReport(calc, name, kind, lang);
        report = { ...base, ...ai, title: ai.title || base.title, generatedAt: new Date().toISOString(), source: 'ai' };
      } catch (e) {
        console.error('AI generation failed:', e);
        if (process.env.REQUIRE_AI === 'true') {
          await setCounters(fresh, { used: fresh.used }).catch(() => {});
          throw new HttpError(503, lang === 'pl' ? 'Serwis jest chwilowo przeciążony. Analiza nie została wykorzystana — spróbuj za minutę.' : lang === 'uk' ? 'Сервіс тимчасово перевантажений. Розбір не списано — спробуйте за хвилину.' : 'Сервис временно перегружен. Разбор не списан — попробуйте через минуту.');
        }
        report = { ...base, generatedAt: new Date().toISOString(), source: 'base' };
      }
      res.json({ report, token: makeToken({ sessionId: paid.sessionId, type: 'report', doc: report }), remaining: Math.max(0, fresh.limit - fresh.used - 1) });
    });
  },
  { limit: 6, windowMs: 60_000 },
);
