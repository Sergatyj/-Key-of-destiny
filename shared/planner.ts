import type { Lang } from './lang.js';
// «Маршрут к цели» — персональный план на год по методу обратного планирования
// (от результата в декабре назад к январю) + SMART-цель + планы «если… то…» (WOOP).
import { cleanName } from './report.js';
import { formatDateRu, parseDate, type SuicaiCalc } from './suicai.js';

export const SPHERES = {
  money: 'Деньги и доход',
  business: 'Свой бизнес',
  career: 'Карьера',
  relationships: 'Отношения и семья',
  health: 'Здоровье и тело',
  growth: 'Саморазвитие',
  other: 'Другое',
} as const;
export type Sphere = keyof typeof SPHERES;

export const MONTHS = ['Январь', 'Февраль', 'Март', 'Апрель', 'Май', 'Июнь', 'Июль', 'Август', 'Сентябрь', 'Октябрь', 'Ноябрь', 'Декабрь'];

export interface PlannerInput {
  name: string;
  birthDate: string;
  sphere: Sphere;
  /** Ниша / чем человек занимается — под неё строится пример заполнения. */
  niche: string;
  goal: string;
  metric: string;
  current: string;
  why: string;
}

export interface PlannerMonth {
  month: string;
  theme: string;
  milestone: string;
  actions: string[];
  metric: string;
  energy: string;
}

export interface PlannerExample {
  month: string;
  weekTasks: string[];
  habits: string[];
  review: { done: string; blocked: string; change: string; progress: string };
  tips: string[];
}

export interface Planner {
  id: string;
  /** Язык документа (по умолчанию русский). */
  lang?: Lang;
  input: PlannerInput;
  calc: SuicaiCalc;
  year: number;
  title: string;
  goalStatement: string;
  why: string;
  identity: string;
  finishLine: string;
  quarters: { name: string; milestone: string; focus: string }[];
  months: PlannerMonth[];
  obstacles: { obstacle: string; ifThen: string }[];
  weeklyRitual: string[];
  bestMonths: string[];
  affirmation: string;
  /** Пример заполнения планера под нишу человека. */
  example: PlannerExample;
  generatedAt: string;
  source: 'ai' | 'base';
}

const LIMITS = { niche: 150, goal: 300, metric: 150, current: 300, why: 300 };

/** Очищает свободный текст: без управляющих символов и разметки, с ограничением длины. */
export function cleanText(raw: unknown, max: number): string {
  return String(raw ?? '')
    .replace(/[\u0000-\u0008\u000b-\u001f\u007f<>{}`]/g, '')
    .replace(/[ \t]+/g, ' ')
    .replace(/\n{3,}/g, '\n\n')
    .trim()
    .slice(0, max);
}

export function validatePlannerInput(b: Record<string, unknown>): PlannerInput | string {
  const name = cleanName(b.name);
  const birthDate = String(b.birthDate || '');
  const sphere = String(b.sphere || '') as Sphere;
  const goal = cleanText(b.goal, LIMITS.goal);
  if (!name) return 'Укажите имя';
  if (!parseDate(birthDate)) return 'Укажите корректную дату рождения';
  if (!(sphere in SPHERES)) return 'Выберите сферу цели';
  if (goal.length < 5) return 'Опишите цель подробнее';
  return {
    name,
    birthDate,
    sphere,
    goal,
    niche: cleanText(b.niche, LIMITS.niche),
    metric: cleanText(b.metric, LIMITS.metric),
    current: cleanText(b.current, LIMITS.current),
    why: cleanText(b.why, LIMITS.why),
  };
}

export const PLANNER_LIMITS = LIMITS;

export function plannerToText(p: Planner): string {
  const T = (ru: string, uk: string, pl: string) => (p.lang === 'uk' ? uk : p.lang === 'pl' ? pl : ru);
  const L: string[] = [];
  L.push(`${p.title.toUpperCase()}`, `${p.input.name} · ${formatDateRu(p.input.birthDate)}`, '');
  L.push(T('ЦЕЛЬ', 'МЕТА', 'CEL'), p.goalStatement, '', T('ЗАЧЕМ', 'НАВІЩО', 'DLACZEGO'), p.why, '', T('КТО Я В КОНЦЕ ПУТИ', 'ХТО Я НАПРИКІНЦІ ШЛЯХУ', 'KIM JESTEM NA KOŃCU DROGI'), p.identity, '', T('31 ДЕКАБРЯ', '31 ГРУДНЯ', '31 GRUDNIA'), p.finishLine, '');
  L.push(T('КВАРТАЛЫ', 'КВАРТАЛИ', 'KWARTAŁY'));
  p.quarters.forEach((q) => L.push(`◆ ${q.name}: ${q.milestone} (${T('фокус', 'фокус', 'fokus')}: ${q.focus})`));
  L.push('');
  p.months.forEach((m) => {
    L.push(`${m.month.toUpperCase()} — ${m.theme}`, `${T('Результат месяца', 'Результат місяця', 'Wynik miesiąca')}: ${m.milestone}`);
    m.actions.forEach((a) => L.push(`  ☐ ${a}`));
    L.push(`${T('Измеряем', 'Вимірюємо', 'Mierzymy')}: ${m.metric}`, `${T('Энергия месяца', 'Енергія місяця', 'Energia miesiąca')}: ${m.energy}`, '');
  });
  if (p.example) {
    const e = p.example;
    L.push(`${T('КАК ЗАПОЛНЯТЬ — ПРИМЕР', 'ЯК ЗАПОВНЮВАТИ — ПРИКЛАД', 'JAK WYPEŁNIAĆ — PRZYKŁAD')} (${e.month.toUpperCase()})`);
    e.weekTasks.forEach((t, i) => L.push(`  ${T('Неделя', 'Тиждень', 'Tydzień')} ${i + 1}: ${t}`));
    L.push(`  ${T('Привычки для трекера', 'Звички для трекера', 'Nawyki do trackera')}: ${e.habits.join(', ')}`);
    L.push(
      `  ${T('Итоги месяца', 'Підсумки місяця', 'Podsumowanie miesiąca')}: ${T('что получилось', 'що вдалося', 'co się udało')} — ${e.review.done}; ${T('что мешало', 'що заважало', 'co przeszkadzało')} — ${e.review.blocked}; ${T('что изменю', 'що зміню', 'co zmienię')} — ${e.review.change}; ${T('прогресс', 'прогрес', 'postęp')} — ${e.review.progress}`,
    );
    e.tips.forEach((t) => L.push(`  • ${t}`));
    L.push('');
  }
  L.push(T('ПРЕПЯТСТВИЯ И ПЛАН «ЕСЛИ… ТО…»', 'ПЕРЕШКОДИ ТА ПЛАН «ЯКЩО… ТО…»', 'PRZESZKODY I PLAN „JEŚLI… TO…”'));
  p.obstacles.forEach((o) => L.push(`  • ${o.obstacle} → ${o.ifThen}`));
  L.push('', T('ЕЖЕНЕДЕЛЬНЫЙ РИТУАЛ', 'ЩОТИЖНЕВИЙ РИТУАЛ', 'COTYGODNIOWY RYTUAŁ'));
  p.weeklyRitual.forEach((r) => L.push(`  • ${r}`));
  L.push('', p.lang === 'pl' ? `„${p.affirmation}”` : `«${p.affirmation}»`, '', T('Код судьбы · Маршрут к цели', 'Код долі · Маршрут до мети', 'Kod przeznaczenia · Droga do celu'));
  return L.join('\n');
}

