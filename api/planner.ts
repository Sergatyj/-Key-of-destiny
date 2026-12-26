import { randomUUID } from 'node:crypto';
import { validatePlannerInput, type Planner } from '../shared/planner.js';
import { calculate } from '../shared/suicai.js';
import { toLang } from '../shared/lang.js';
import { body, route } from './_lib/http.js';
import { basePlanner, generateAiPlanner } from './_lib/plannerAi.js';
import { HttpError, getPaidSession, setCounters, withSessionLock } from './_lib/stripe.js';
import { assertSigningReady, makeToken } from './_lib/token.js';

// POST /api/planner { sessionId, name, birthDate, sphere, goal, metric, current, why }
export default route(
  'POST',
  async (req, res) => {
    assertSigningReady();
    const b = body(req);
    const input = validatePlannerInput(b);
    if (typeof input === 'string') throw new HttpError(400, input);

    const lang = toLang(b.lang);
    const paid = await getPaidSession(b.sessionId);
    if (paid.product !== 'planner') throw new HttpError(403, 'Эта оплата — за разборы, а не за планер');

    await withSessionLock(paid.sessionId, async () => {
      const fresh = await getPaidSession(paid.sessionId);
      if (fresh.used >= fresh.limit) throw new HttpError(402, 'Планер по этой оплате уже создан');
      await setCounters(fresh, { used: fresh.used + 1 });

      const calc = calculate(input.birthDate);
      let body_;
      let source: Planner['source'] = 'ai';
      try {
        body_ = await generateAiPlanner(input, calc, lang);
      } catch (e) {
        console.error('AI planner failed:', e);
        if (process.env.REQUIRE_AI === 'true') {
          await setCounters(fresh, { used: fresh.used }).catch(() => {});
          throw new HttpError(503, 'Сервис временно перегружен. Планер не списан — попробуйте через минуту.');
        }
        body_ = basePlanner(input, calc, lang);
        source = 'base';
      }
      const planner: Planner = { id: randomUUID(), lang, input, calc, year: calc.targetYear, ...body_, generatedAt: new Date().toISOString(), source };
      res.json({ planner, token: makeToken({ sessionId: paid.sessionId, type: 'planner', doc: planner }), remaining: Math.max(0, fresh.limit - fresh.used - 1) });
    });
  },
  { limit: 4, windowMs: 60_000 },
);
