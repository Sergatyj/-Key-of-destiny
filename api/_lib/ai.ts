// Генерация развёрнутого разбора через Gemini (REST, без SDK).
import { CHILD, CONSCIOUSNESS, DIGIT, MISSION, PERSONAL_YEAR, REPORT_QUESTIONS, formatDateRu, type ReportKind, type SuicaiCalc } from '../../shared/suicai.js';
import type { ReportSection } from '../../shared/report.js';

export interface AiReport {
  title: string;
  intro: string;
  sections: ReportSection[];
  affirmation: string;
}

const schema = {
  type: 'OBJECT',
  properties: {
    title: { type: 'STRING' },
    intro: { type: 'STRING' },
    sections: {
      type: 'ARRAY',
      items: {
        type: 'OBJECT',
        properties: {
          title: { type: 'STRING' },
          paragraphs: { type: 'ARRAY', items: { type: 'STRING' } },
          bullets: { type: 'ARRAY', items: { type: 'STRING' } },
        },
        required: ['title', 'paragraphs'],
      },
    },
    affirmation: { type: 'STRING' },
  },
  required: ['title', 'intro', 'sections', 'affirmation'],
};

function facts(calc: SuicaiCalc, kind: ReportKind): string {
  const c = CONSCIOUSNESS[calc.consciousness];
  const m = MISSION[calc.mission];
  const y = PERSONAL_YEAR[calc.personalYear];
  const digitLines = [1, 2, 3, 4, 5, 6, 7, 8, 9]
    .map((d) => {
      const n = calc.counts[d];
      const state = n === 0 ? `нет — ${DIGIT[d].missing}` : n === 1 ? `1 раз — ${DIGIT[d].present}` : `${n} раза — ${DIGIT[d].strong}`;
      return `  ${d} (${DIGIT[d].name}): ${state}`;
    })
    .join('\n');
  let s = `Дата рождения: ${formatDateRu(calc.birthDate)}
Число сознания (сумма цифр дня рождения): ${calc.consciousness} — «${c.title}», планета ${c.planet}. ${c.text} Тень: ${c.shadow}
Число миссии (сумма всех цифр даты): ${calc.mission} — «${m.title}». ${m.text} Сферы: ${m.paths}.
Число миссии «включается» в 33 года. Возраст на 1 января ${calc.targetYear}: ${calc.ageAtTarget} (миссия ${calc.missionActive ? 'уже активна' : 'ещё раскрывается'}).
Матрица — цифры даты: ${calc.digits.join(' ')}. Нули в матрице означают скрытый потенциал (их ${calc.counts[0]}).
${digitLines}
Персональный год ${calc.targetYear}: ${calc.personalYear} — «${y.title}». ${y.text}`;
  if (kind === 'child') {
    const ch = CHILD[calc.consciousness];
    s += `\nДля ребёнка с числом сознания ${calc.consciousness}: таланты — ${ch.talents}; развивать — ${ch.develop.join('; ')}; подход — ${ch.approach}; профессии — ${ch.careers}.`;
  }
  return s;
}

function prompt(calc: SuicaiCalc, name: string, kind: ReportKind): string {
  const who =
    kind === 'child'
      ? `Разбор делается для РЕБЁНКА по имени ${name}. Читает его родитель. Обращайся к родителю на «вы», о ребёнке говори по имени.`
      : `Разбор делается для взрослого по имени ${name}. Обращайся к человеку на «вы».`;
  return `Ты — опытный консультант по психологии цифр (методика Сюцай), пишешь тёплые, глубокие и практичные персональные разборы на русском языке.

${who}

Исходные данные расчёта (опирайся строго на них, числа не пересчитывай):
${facts(calc, kind)}

Сделай персональный разбор «Код судьбы». Разделы (ровно в этом порядке, каждый — отдельная секция):
${REPORT_QUESTIONS[kind].map((q, i) => `${i + 1}. ${q}`).join('\n')}

Требования:
- В каждой секции 2–3 абзаца по 2–4 предложения и, где уместно, 3–5 коротких пунктов (bullets) с конкретными действиями.
- Связывай выводы с числами: число сознания, миссии, конкретные цифры матрицы, персональный год.
- ${kind === 'child' ? 'Давай конкретные идеи кружков, игр, занятий и фраз, которые помогут родителю; учитывай возраст ребёнка.' : `В прогнозе на ${calc.targetYear} год распиши по сезонам (зима, весна, лето, осень) и назови 3 лучших месяца для важных дел.`}
- Тон: вдохновляющий, уважительный, без запугивания, без мистических угроз. Никаких медицинских, юридических и финансовых гарантий.
- Не используй Markdown, эмодзи и символы * # в тексте.
- title — короткий заголовок с именем (до 60 символов). intro — 2–3 предложения. affirmation — одна сильная фраза-аффирмация.`;
}

const clip = (s: unknown, n: number) => String(s ?? '').replace(/[*#`]/g, '').trim().slice(0, n);

function sanitize(raw: any): AiReport {
  const sections: ReportSection[] = Array.isArray(raw?.sections)
    ? raw.sections.slice(0, 10).map((s: any) => ({
        title: clip(s?.title, 120),
        paragraphs: (Array.isArray(s?.paragraphs) ? s.paragraphs : []).slice(0, 6).map((p: any) => clip(p, 1500)).filter(Boolean),
        bullets: (Array.isArray(s?.bullets) ? s.bullets : []).slice(0, 8).map((p: any) => clip(p, 400)).filter(Boolean),
      }))
    : [];
  const ok = sections.filter((s) => s.title && s.paragraphs.length);
  if (ok.length < 3) throw new Error('ИИ вернул неполный ответ');
  return {
    title: clip(raw.title, 100),
    intro: clip(raw.intro, 1200),
    sections: ok,
    affirmation: clip(raw.affirmation, 300),
  };
}

export async function generateAiReport(calc: SuicaiCalc, name: string, kind: ReportKind): Promise<AiReport> {
  const key = process.env.GEMINI_API_KEY;
  if (!key) throw new Error('Нет GEMINI_API_KEY');
  const model = process.env.GEMINI_MODEL || 'gemini-2.5-flash';
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 50_000);
  try {
    const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`, {
      method: 'POST',
      signal: ctrl.signal,
      headers: { 'Content-Type': 'application/json', 'x-goog-api-key': key },
      body: JSON.stringify({
        contents: [{ role: 'user', parts: [{ text: prompt(calc, name, kind) }] }],
        generationConfig: {
          temperature: 0.8,
          topP: 0.95,
          maxOutputTokens: 16384,
          ...(/2\.5-flash/.test(model) ? { thinkingConfig: { thinkingBudget: 0 } } : {}),
          responseMimeType: 'application/json',
          responseSchema: schema,
        },
      }),
    });
    const data: any = await res.json();
    if (!res.ok) throw new Error(`Gemini ${res.status}: ${data?.error?.message || ''}`);
    const text = data?.candidates?.[0]?.content?.parts?.map((p: any) => p.text || '').join('') || '';
    return sanitize(JSON.parse(text));
  } finally {
    clearTimeout(timer);
  }
}
