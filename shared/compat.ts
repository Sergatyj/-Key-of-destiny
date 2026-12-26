// Совместимость пары по методике Сюцай.
// Числа 1–9 соответствуют планетам (1 Солнце, 2 Луна, 3 Юпитер, 4 Раху, 5 Меркурий, 6 Венера, 7 Кету, 8 Сатурн, 9 Марс).
// Отношения чисел — по классической «природной дружбе планет» ведической астрологии, на которой основана методика.
import type { Lang } from './lang.js';
import { cleanName } from './report.js';
import { calculate, defaultTargetYear, parseDate, reduce, type SuicaiCalc } from './suicai.js';

type Rel = 'friend' | 'neutral' | 'enemy';

// FRIENDSHIP[a][b] — как планета a относится к планете b.
const F: Record<number, { f: number[]; e: number[] }> = {
  1: { f: [2, 3, 9], e: [6, 8, 4, 7] },
  2: { f: [1, 5], e: [4, 7] },
  3: { f: [1, 2, 9], e: [5, 6] },
  4: { f: [5, 6, 8], e: [1, 2, 9] },
  5: { f: [1, 6, 4, 7], e: [2] },
  6: { f: [5, 8, 4, 7], e: [1, 2] },
  7: { f: [5, 6, 8], e: [1, 2, 9] },
  8: { f: [5, 6, 4, 7], e: [1, 2, 9] },
  9: { f: [1, 2, 3], e: [5] },
};
const rel = (a: number, b: number): Rel => (F[a].f.includes(b) ? 'friend' : F[a].e.includes(b) ? 'enemy' : 'neutral');

/** Итог пары чисел. */
export type PairTone = 'mirror' | 'harmony' | 'good' | 'work' | 'tension';

export function pairTone(a: number, b: number): PairTone {
  if (a === b) return 'mirror';
  const x = rel(a, b);
  const y = rel(b, a);
  if (x === 'enemy' || y === 'enemy') return x === 'friend' || y === 'friend' ? 'work' : 'tension';
  if (x === 'friend' && y === 'friend') return 'harmony';
  if (x === 'friend' || y === 'friend') return 'good';
  return 'work';
}

const TONE_SCORE: Record<PairTone, number> = { harmony: 95, mirror: 82, good: 80, work: 62, tension: 45 };

export const TONE_TEXT: Record<Lang, Record<PairTone, { title: string; short: string }>> = {
  ru: {
    harmony: { title: 'Гармония', short: 'Ваши энергии естественно поддерживают друг друга.' },
    mirror: { title: 'Зеркало', short: 'Вы очень похожи: легко понимаете друг друга, но усиливаете и общие слабости.' },
    good: { title: 'Хороший союз', short: 'Один из вас вдохновляет другого — союз крепнет, если отвечать взаимностью.' },
    work: { title: 'Рабочий союз', short: 'Отношения строятся на договорённостях и уважении к различиям.' },
    tension: { title: 'Зона роста', short: 'Энергии разные и могут конфликтовать — союз требует осознанности, но многому учит.' },
  },
  uk: {
    harmony: { title: 'Гармонія', short: 'Ваші енергії природно підтримують одна одну.' },
    mirror: { title: 'Дзеркало', short: 'Ви дуже схожі: легко розумієте одне одного, але й підсилюєте спільні слабкості.' },
    good: { title: 'Добрий союз', short: 'Один із вас надихає іншого — союз міцніє, якщо відповідати взаємністю.' },
    work: { title: 'Робочий союз', short: 'Стосунки будуються на домовленостях і повазі до відмінностей.' },
    tension: { title: 'Зона росту', short: 'Енергії різні й можуть конфліктувати — союз потребує усвідомленості, але багато чого вчить.' },
  },
  pl: {
    harmony: { title: 'Harmonia', short: 'Wasze energie naturalnie się wspierają.' },
    mirror: { title: 'Lustro', short: 'Jesteście bardzo podobni: łatwo się rozumiecie, ale wzmacniacie też wspólne słabości.' },
    good: { title: 'Dobry związek', short: 'Jedno z Was inspiruje drugie — związek się umacnia, gdy odpowiadacie wzajemnością.' },
    work: { title: 'Związek do wypracowania', short: 'Relacja opiera się na ustaleniach i szacunku dla różnic.' },
    tension: { title: 'Obszar rozwoju', short: 'Energie są różne i mogą się ścierać — związek wymaga świadomości, ale wiele uczy.' },
  },
};

export interface CompatInput {
  nameA: string; // он
  dateA: string;
  nameB: string; // она
  dateB: string;
}

export interface CompatPeriod {
  year: number;
  pyA: number;
  pyB: number;
  /** Число года пары. */
  coupleYear: number;
  tone: PairTone;
}

export interface CompatCalc {
  a: SuicaiCalc;
  b: SuicaiCalc;
  consciousness: PairTone;
  mission: PairTone;
  /** Цифры, которых нет у одного, но есть у другого. */
  aGivesB: number[];
  bGivesA: number[];
  coupleNumber: number;
  score: number;
  periods: CompatPeriod[];
  targetYear: number;
}

export function calcCompat(inp: CompatInput, targetYear = defaultTargetYear()): CompatCalc {
  const a = calculate(inp.dateA, targetYear);
  const b = calculate(inp.dateB, targetYear);
  const consciousness = pairTone(a.consciousness, b.consciousness);
  const mission = pairTone(a.mission, b.mission);
  const aGivesB = b.missing.filter((d) => a.counts[d] > 0);
  const bGivesA = a.missing.filter((d) => b.counts[d] > 0);
  const complement = Math.min(100, 50 + (aGivesB.length + bGivesA.length) * 10);
  const score = Math.round(TONE_SCORE[consciousness] * 0.5 + TONE_SCORE[mission] * 0.3 + complement * 0.2);
  const periods: CompatPeriod[] = Array.from({ length: 9 }, (_, i) => {
    const year = targetYear + i;
    const pyA = calculate(inp.dateA, year).personalYear;
    const pyB = calculate(inp.dateB, year).personalYear;
    return { year, pyA, pyB, coupleYear: reduce(pyA + pyB), tone: pairTone(pyA, pyB) };
  });
  return {
    a,
    b,
    consciousness,
    mission,
    aGivesB,
    bGivesA,
    coupleNumber: reduce(a.consciousness + b.consciousness),
    score: Math.max(40, Math.min(98, score)),
    periods,
    targetYear,
  };
}

export function validateCompatInput(b: Record<string, unknown>): CompatInput | string {
  const nameA = cleanName(b.nameA);
  const nameB = cleanName(b.nameB);
  const dateA = String(b.dateA || '');
  const dateB = String(b.dateB || '');
  if (!nameA || !nameB) return 'names';
  if (!parseDate(dateA) || !parseDate(dateB)) return 'dates';
  return { nameA, dateA, nameB, dateB };
}

export interface CompatSection {
  title: string;
  paragraphs: string[];
  bullets?: string[];
}

export interface CompatPeriodText {
  year: number;
  title: string;
  text: string;
  advice: string;
}

export interface Compat {
  id: string;
  lang?: Lang;
  input: CompatInput;
  calc: CompatCalc;
  title: string;
  intro: string;
  sections: CompatSection[];
  /** 2027 по сезонам. */
  seasons: { season: string; text: string }[];
  /** Девятилетний цикл пары — по годам. */
  periods: CompatPeriodText[];
  affirmation: string;
  generatedAt: string;
  source: 'ai' | 'base';
}

export function compatToText(c: Compat): string {
  const T = (ru: string, uk: string, pl: string) => (c.lang === 'uk' ? uk : c.lang === 'pl' ? pl : ru);
  const L: string[] = [];
  L.push(c.title.toUpperCase(), `${c.input.nameA} + ${c.input.nameB}`, `${T('Совместимость', 'Сумісність', 'Dopasowanie')}: ${c.calc.score}%`, '');
  L.push(c.intro, '');
  for (const s of c.sections) {
    L.push(`◆ ${s.title}`);
    s.paragraphs.forEach((p) => L.push(p));
    s.bullets?.forEach((b) => L.push(`  • ${b}`));
    L.push('');
  }
  L.push(`◆ ${T(`${c.calc.targetYear} по сезонам`, `${c.calc.targetYear} за сезонами`, `Rok ${c.calc.targetYear} według pór roku`)}`);
  c.seasons.forEach((s) => L.push(`${s.season}: ${s.text}`));
  L.push('', `◆ ${T('Периоды вашей пары', 'Періоди вашої пари', 'Okresy Waszego związku')}`);
  c.periods.forEach((p) => L.push(`${p.year} — ${p.title}. ${p.text} ${T('Совет', 'Порада', 'Rada')}: ${p.advice}`));
  L.push('', c.lang === 'pl' ? `„${c.affirmation}”` : `«${c.affirmation}»`, '', T('Код судьбы · Совместимость', 'Код долі · Сумісність', 'Kod przeznaczenia · Dopasowanie'));
  return L.join('\n');
}
