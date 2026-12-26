import { randomUUID } from 'node:crypto';
import { calcCompat, validateCompatInput, type Compat } from '../shared/compat.js';
import { toLang } from '../shared/lang.js';
import { baseCompat, generateAiCompat } from './_lib/compatAi.js';
import { body, route } from './_lib/http.js';
import { HttpError, getPaidSession, setCounters, withSessionLock } from './_lib/stripe.js';
import { assertSigningReady, makeToken } from './_lib/token.js';

// POST /api/compat { sessionId, nameA, dateA, nameB, dateB, lang } — разбор совместимости пары.
export default route(
  'POST',
  async (req, res) => {
    assertSigningReady();
    const b = body(req);
    const lang = toLang(b.lang);
    const L = (ru: string, uk: string, pl: string) => (lang === 'uk' ? uk : lang === 'pl' ? pl : ru);
    const input = validateCompatInput(b);
    if (input === 'names') throw new HttpError(400, L('Укажите оба имени', "Вкажіть обидва імені", 'Podaj oba imiona'));
    if (input === 'dates') throw new HttpError(400, L('Укажите обе даты рождения', 'Вкажіть обидві дати народження', 'Podaj obie daty urodzenia'));
    if (typeof input === 'string') throw new HttpError(400, input);

    const paid = await getPaidSession(b.sessionId);
    if (paid.product !== 'compat') throw new HttpError(403, L('Эта оплата не за совместимость', 'Ця оплата не за сумісність', 'Ta płatność nie dotyczy analizy dopasowania'));

    await withSessionLock(paid.sessionId, async () => {
      const fresh = await getPaidSession(paid.sessionId);
      if (fresh.used >= fresh.limit) throw new HttpError(402, L('Разбор совместимости по этой оплате уже создан', 'Розбір сумісності за цією оплатою вже створено', 'Analiza dopasowania w ramach tej płatności została już przygotowana'));
      await setCounters(fresh, { used: fresh.used + 1 });

      const calc = calcCompat(input);
      let content;
      let source: Compat['source'] = 'ai';
      try {
        content = await generateAiCompat(input, calc, lang);
      } catch (e) {
        console.error('AI compat failed:', e);
        if (process.env.REQUIRE_AI === 'true') {
          await setCounters(fresh, { used: fresh.used }).catch(() => {});
          throw new HttpError(503, L('Сервис временно перегружен. Покупка не списана — попробуйте через минуту.', 'Сервіс тимчасово перевантажений. Покупку не списано — спробуйте за хвилину.', 'Serwis jest chwilowo przeciążony. Zakup nie został wykorzystany — spróbuj za minutę.'));
        }
        content = baseCompat(input, calc, lang);
        source = 'base';
      }
      const compat: Compat = { id: randomUUID(), lang, input, calc, ...content, generatedAt: new Date().toISOString(), source };
      res.json({ compat, token: makeToken({ sessionId: paid.sessionId, type: 'compat', doc: compat }), remaining: Math.max(0, fresh.limit - fresh.used - 1) });
    });
  },
  { limit: 4, windowMs: 60_000 },
);
