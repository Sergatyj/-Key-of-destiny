import { body, route } from './_lib/http.js';
import { pdfFileName, renderPdf } from './_lib/pdf.js';
import { HttpError } from './_lib/stripe.js';
import { readToken } from './_lib/token.js';

// POST /api/pdf { token } — скачать PDF разбора.
export default route('POST', async (req, res) => {
  const t = readToken(body(req).token);
  if (!t) throw new HttpError(403, 'Разбор не найден. Обновите страницу.');
  const pdf = await renderPdf(t.report);
  const name = pdfFileName(t.report);
  res.setHeader('Content-Type', 'application/pdf');
  res.setHeader('Content-Disposition', `attachment; filename="kod-sudby.pdf"; filename*=UTF-8''${encodeURIComponent(name)}`);
  res.status(200).send(pdf);
});
