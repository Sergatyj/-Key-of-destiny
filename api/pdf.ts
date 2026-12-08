import { body, route } from './_lib/http.js';
import { pdfFileName, renderPdf } from './_lib/pdf.js';
import { plannerFileName, renderPlannerPdf } from './_lib/plannerPdf.js';
import { compatFileName, renderCompatPdf } from './_lib/compatPdf.js';
import { HttpError } from './_lib/stripe.js';
import { readToken } from './_lib/token.js';

// POST /api/pdf { token } — скачать PDF разбора, планера или совместимости.
export default route(
  'POST',
  async (req, res) => {
    const t = readToken(body(req).token);
    if (!t) throw new HttpError(403, 'Документ не найден. Обновите страницу.');
    const pdf = t.type === 'planner' ? await renderPlannerPdf(t.doc) : t.type === 'compat' ? await renderCompatPdf(t.doc) : await renderPdf(t.doc);
    const name = t.type === 'planner' ? plannerFileName(t.doc) : t.type === 'compat' ? compatFileName(t.doc) : pdfFileName(t.doc);
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename="${name}"`);
    res.status(200).send(pdf);
  },
  { limit: 15, windowMs: 60_000 },
);
