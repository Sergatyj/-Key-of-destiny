// Локальный сервер для /api/* (имитация Vercel Functions). Запуск: npm run dev
import { createServer } from 'node:http';
import { existsSync, readFileSync } from 'node:fs';

if (existsSync('.env.local')) {
  for (const line of readFileSync('.env.local', 'utf8').split('\n')) {
    const m = /^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/.exec(line);
    if (m && !process.env[m[1]]) process.env[m[1]] = m[2].replace(/^["']|["']$/g, '');
  }
}

process.env.SITE_URL ||= 'http://localhost:3000';

const routes: Record<string, () => Promise<any>> = {
  '/api/session': () => import('../api/session.ts'),
  '/api/report': () => import('../api/report.ts'),
  '/api/pdf': () => import('../api/pdf.ts'),
  '/api/planner': () => import('../api/planner.ts'),
  '/api/compat': () => import('../api/compat.ts'),
};

createServer(async (req, res: any) => {
  const url = new URL(req.url || '/', 'http://localhost');
  const load = routes[url.pathname];
  if (!load) return res.writeHead(404).end('not found');
  let raw = '';
  for await (const c of req) raw += c;
  (req as any).query = Object.fromEntries(url.searchParams);
  try {
    (req as any).body = raw ? JSON.parse(raw) : {};
  } catch {
    (req as any).body = raw;
  }
  res.status = (s: number) => ((res.statusCode = s), res);
  res.json = (o: unknown) => (res.setHeader('Content-Type', 'application/json; charset=utf-8'), res.end(JSON.stringify(o)));
  res.send = (b: any) => res.end(b);
  const mod = await load();
  await mod.default(req, res);
}).listen(3001, () => console.log('API: http://localhost:3001'));
