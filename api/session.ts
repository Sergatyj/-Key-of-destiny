import { route } from './_lib/http.js';
import { getPaidSession } from './_lib/stripe.js';

// GET /api/session?session_id=cs_... — проверить оплату, продукт и остаток.
export default route(
  'GET',
  async (req, res) => {
    const p = await getPaidSession(req.query.session_id);
    res.json({ ok: true, product: p.product, limit: p.limit, used: p.used, remaining: Math.max(0, p.limit - p.used), email: p.customerEmail, demo: p.demo });
  },
  { limit: 20, windowMs: 60_000 },
);
