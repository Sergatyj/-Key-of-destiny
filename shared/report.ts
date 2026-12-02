import {
  CHILD,
  CONSCIOUSNESS,
  DIGIT,
  MISSION,
  PERSONAL_YEAR,
  PURPOSE,
  YEAR_AREAS,
  formatDateRu,
  type ReportKind,
  type SuicaiCalc,
} from './suicai.js';

export interface ReportSection {
  title: string;
  paragraphs: string[];
  bullets?: string[];
}

export interface Report {
  id: string;
  kind: ReportKind;
  name: string;
  calc: SuicaiCalc;
  title: string;
  intro: string;
  sections: ReportSection[];
  affirmation: string;
  generatedAt: string;
  source: 'ai' | 'base';
}

export const MAX_NAME = 60;

export function cleanName(raw: unknown): string {
  return String(raw ?? '')
    .replace(/[\u0000-\u001f<>{}\[\]`]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, MAX_NAME);
}

const list = (arr: number[]) => arr.join(', ');

/** Базовый отчёт по таблицам трактовок. Используется, если ИИ недоступен. */
export function buildBaseReport(calc: SuicaiCalc, name: string, kind: ReportKind, id: string): Omit<Report, 'generatedAt' | 'source'> {
  const c = CONSCIOUSNESS[calc.consciousness];
  const m = MISSION[calc.mission];
  const y = PERSONAL_YEAR[calc.personalYear];
  const pu = PURPOSE[calc.mission];
  const ya = YEAR_AREAS[calc.personalYear];
  const date = formatDateRu(calc.birthDate);
  const strong = calc.strong.map((d) => `${d} — ${DIGIT[d].name}: ${DIGIT[d].strong}`);
  const present = [1, 2, 3, 4, 5, 6, 7, 8, 9]
    .filter((d) => calc.counts[d] === 1)
    .map((d) => `${d} — ${DIGIT[d].name}: ${DIGIT[d].present}`);
  const missing = calc.missing.map((d) => `${d} — ${DIGIT[d].name}: ${DIGIT[d].missing}`);

  if (kind === 'child') {
    const ch = CHILD[calc.consciousness];
    return {
      id,
      kind,
      name,
      calc,
      title: `Код судьбы ребёнка: ${name}`,
      intro: `Разбор по методике Сюцай для даты рождения ${date}. Число сознания ${calc.consciousness} — «${c.title}», число миссии ${calc.mission} — «${m.title}». Ниже — природные таланты ребёнка и подсказки для родителей.`,
      sections: [
        { title: 'Характер и природные таланты', paragraphs: [c.text.replace(/Вы /g, 'Ребёнок ').replace(/вы /g, 'он '), `Главные таланты: ${ch.talents}.`] },
        { title: 'Миссия и предназначение', paragraphs: [`Миссия ребёнка — ${m.title.toLowerCase()}. ${pu.purpose}`] },
        { title: 'Что развивать', paragraphs: ['Занятия, которые помогут раскрыть потенциал:'], bullets: [...ch.develop, ...missing.map((s) => `Добрать: ${s}`)] },
        { title: 'Как общаться и мотивировать', paragraphs: [ch.approach] },
        { title: 'Сильные стороны по матрице', paragraphs: [`Цифры даты: ${calc.digits.join(' ')}.`], bullets: [...strong, ...present] },
        { title: 'Профессии будущего', paragraphs: [`Миссия ребёнка — ${m.title.toLowerCase()}. ${m.text}`, `Подходящие направления: ${ch.careers}; ${m.paths}.`] },
        { title: `Прогноз на ${calc.targetYear} год`, paragraphs: [`Для ребёнка это ${y.title.toLowerCase()} (персональный год ${calc.personalYear}). ${y.text}`], bullets: y.focus },
      ],
      affirmation: 'Я верю в тебя. Ты уже особенный — просто будь собой.',
    };
  }

  return {
    id,
    kind,
    name,
    calc,
    title: `Код судьбы: ${name}`,
    intro: `Разбор по методике Сюцай для даты рождения ${date}. Ваше число сознания — ${calc.consciousness} («${c.title}», ${c.planet}), число миссии — ${calc.mission} («${m.title}»). ${calc.targetYear} год для вас — ${y.title.toLowerCase()}.`,
    sections: [
      { title: 'Кто вы и в чём ваша суперсила', paragraphs: [c.text, `Зона роста: ${c.shadow.charAt(0).toLowerCase()}${c.shadow.slice(1)}`] },
      {
        title: 'Ваша миссия',
        paragraphs: [
          m.text,
          calc.missionActive
            ? 'Вам больше 33 лет — число миссии уже «включилось» и всё сильнее определяет ваш путь.'
            : 'Число миссии полностью «включается» к 33 годам — сейчас самое время готовить для неё почву.',
        ],
      },
      { title: 'Ваше предназначение', paragraphs: [pu.purpose] },
      { title: 'Чем заниматься, чтобы самореализоваться', paragraphs: [pu.realize, `Подходящие сферы: ${m.paths}.`] },
      { title: 'Какие навыки развивать', paragraphs: ['Эти навыки помогут раскрыть ваш код и исполнить миссию:'], bullets: [...pu.skills, ...calc.missing.slice(0, 3).map((d) => `${DIGIT[d].name}: ${DIGIT[d].missing}`)] },
      { title: 'Чему обучаться', paragraphs: ['Направления обучения, которые быстрее всего приблизят вас к предназначению:'], bullets: pu.learn },
      {
        title: 'Матрица: сильные стороны и что «добрать»',
        paragraphs: [`Цифры вашей даты: ${calc.digits.join(' ')}.${calc.missing.length ? ` Недостающие цифры: ${list(calc.missing)}.` : ''}`],
        bullets: [...strong, ...present, ...missing],
      },
      { title: `Что вас ждёт в ${calc.targetYear} году`, paragraphs: [`Персональный год ${calc.personalYear} — ${y.title.toLowerCase()}. ${y.text}`], bullets: y.focus.map((f) => `Фокус года: ${f}`) },
      { title: `${calc.targetYear}: деньги и карьера`, paragraphs: [ya.money, `Опирайтесь на свою суперсилу — ${c.short.toLowerCase()}`] },
      { title: `${calc.targetYear}: отношения и любовь`, paragraphs: [ya.love] },
      { title: `${calc.targetYear}: здоровье и энергия`, paragraphs: [ya.health] },
    ],
    affirmation: 'Я следую своему коду и открываю двери, предназначенные мне.',
  };
}

/** Текстовая версия отчёта — для копирования. */
export function reportToText(r: Report): string {
  const lines: string[] = [];
  lines.push(r.title.toUpperCase(), '');
  lines.push(`Дата рождения: ${formatDateRu(r.calc.birthDate)}`);
  lines.push(`Число сознания: ${r.calc.consciousness} · Число миссии: ${r.calc.mission} · Персональный год ${r.calc.targetYear}: ${r.calc.personalYear}`);
  lines.push(`Цифры даты: ${r.calc.digits.join(' ')}`, '');
  lines.push(r.intro, '');
  for (const s of r.sections) {
    lines.push(`◆ ${s.title}`);
    s.paragraphs.forEach((p) => lines.push(p));
    s.bullets?.forEach((b) => lines.push(`  • ${b}`));
    lines.push('');
  }
  lines.push(`«${r.affirmation}»`, '', 'Код судьбы · Prediction & Destiny');
  return lines.join('\n');
}

const TR: Record<string, string> = { а: 'a', б: 'b', в: 'v', г: 'g', д: 'd', е: 'e', ё: 'e', ж: 'zh', з: 'z', и: 'i', й: 'y', к: 'k', л: 'l', м: 'm', н: 'n', о: 'o', п: 'p', р: 'r', с: 's', т: 't', у: 'u', ф: 'f', х: 'h', ц: 'ts', ч: 'ch', ш: 'sh', щ: 'sch', ъ: '', ы: 'y', ь: '', э: 'e', ю: 'yu', я: 'ya', і: 'i', ї: 'yi', є: 'ye', ґ: 'g' };

/** Имя PDF-файла латиницей — так его корректно сохраняют все браузеры и почтовые клиенты. */
export function pdfFileName(r: Pick<Report, 'name' | 'calc'>): string {
  const lat = r.name
    .toLowerCase()
    .split('')
    .map((ch) => TR[ch] ?? ch)
    .join('')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
  return `Kod-sudby-${lat || 'razbor'}-${r.calc.targetYear}.pdf`;
}
