// Откуда пришёл покупатель. Ссылки в соцсетях ведут на сайт с меткой:
//   https://key-of-destiny.vercel.app/?utm_source=threads&utm_campaign=d1207&utm_content=money
// Метка сохраняется на устройстве (последнее касание, 30 дней) и уходит в Stripe
// как client_reference_id — в Stripe видно, какой пост принёс продажу.

const KEY = 'kod.src';
const TTL_MS = 30 * 24 * 60 * 60 * 1000;

const clean = (v: string | null) => (v || '').replace(/[^A-Za-z0-9_-]/g, '').slice(0, 40);

export function captureAttribution(): void {
  try {
    const q = new URLSearchParams(window.location.search);
    const parts = [clean(q.get('utm_source')), clean(q.get('utm_campaign')), clean(q.get('utm_content'))];
    if (!parts[0]) return;
    localStorage.setItem(KEY, JSON.stringify({ ref: parts.filter(Boolean).join('__'), at: Date.now() }));
  } catch {
    /* приватный режим — не критично */
  }
}

export function attributionRef(): string {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY) || 'null') as { ref?: string; at?: number } | null;
    if (saved?.ref && typeof saved.at === 'number' && Date.now() - saved.at < TTL_MS) return saved.ref.slice(0, 200);
  } catch {
    /* повреждённое значение — считаем прямым заходом */
  }
  return 'direct';
}

export function withAttribution(link: string): string {
  try {
    const url = new URL(link);
    url.searchParams.set('client_reference_id', attributionRef());
    return url.toString();
  } catch {
    return link;
  }
}
