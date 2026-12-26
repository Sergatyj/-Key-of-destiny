// Вызов Claude со структурированным JSON-ответом.
import Anthropic from '@anthropic-ai/sdk';
import type { z } from 'zod';

let client: Anthropic | null = null;
function getClient(): Anthropic {
  if (!process.env.ANTHROPIC_API_KEY) throw new Error('Нет ANTHROPIC_API_KEY');
  // 2 повтора SDK на 429/5xx, общий лимит времени — чтобы уложиться в лимит функции Vercel.
  client ??= new Anthropic({ maxRetries: 2, timeout: 240_000 });
  return client;
}

// Имя автора методики не должно попасть в документ покупателя, даже если ИИ вспомнит его сам.
const AUTHOR = /капуст[иі]н|kapustin/i;

/** Убирает из ответа предложения с именем автора. Если это имя самого покупателя — ничего не трогает. */
export function withoutAuthor(v: unknown, input: string): unknown {
  if (AUTHOR.test(input)) return v;
  if (typeof v === 'string') return AUTHOR.test(v) ? v.split(/(?<=[.!?…])\s+/).filter((s) => !AUTHOR.test(s)).join(' ') : v;
  if (Array.isArray(v)) return v.map((x) => withoutAuthor(x, input)).filter((x) => x !== '');
  if (v && typeof v === 'object') return Object.fromEntries(Object.entries(v).map(([k, x]) => [k, withoutAuthor(x, input)]));
  return v;
}

export const MODEL = process.env.CLAUDE_MODEL || 'claude-opus-5-5';

type Effort = 'low' | 'medium' | 'high';

export async function generateJson<T>(opts: {
  system: string;
  user: string;
  jsonSchema: Record<string, unknown>;
  zod: z.ZodType<T>;
  maxTokens?: number;
  effort?: Effort;
}): Promise<T> {
  const stream = getClient().beta.messages.stream({
    model: MODEL,
    max_tokens: opts.maxTokens ?? 32000,
    // Если модель отклонит запрос по политике безопасности — сервер Anthropic сам повторит его на подходящей модели.
    betas: ['server-side-fallback-2026-07-01'],
    fallbacks: 'default',
    output_config: {
      effort: (process.env.CLAUDE_EFFORT as Effort) || opts.effort || 'medium',
      format: { type: 'json_schema', schema: opts.jsonSchema },
    },
    system: opts.system,
    messages: [{ role: 'user', content: opts.user }],
  });
  const msg = await stream.finalMessage();
  if (msg.stop_reason === 'refusal') throw new Error('Claude отклонил запрос');
  if (msg.stop_reason === 'max_tokens') throw new Error('Ответ Claude обрезан по max_tokens');
  const text = msg.content.map((b) => (b.type === 'text' ? b.text : '')).join('');
  return opts.zod.parse(withoutAuthor(JSON.parse(text), opts.user));
}
