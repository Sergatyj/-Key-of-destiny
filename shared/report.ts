import type { Lang } from './lang.js';
import { formatDateRu, type ReportKind, type SuicaiCalc } from './suicai.js';
import { tables } from './tables.js';

export interface ReportSection {
  title: string;
  paragraphs: string[];
  bullets?: string[];
}

export interface Report {
  id: string;
  /** Язык документа (по умолчанию русский). */
  lang?: Lang;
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
export function buildBaseReport(calc: SuicaiCalc, name: string, kind: ReportKind, id: string, lang: Lang = 'ru'): Omit<Report, 'generatedAt' | 'source'> {
  const L = (ru: string, uk: string, pl: string) => (lang === 'uk' ? uk : lang === 'pl' ? pl : ru);
  const { CONSCIOUSNESS, MISSION, PERSONAL_YEAR, PURPOSE, YEAR_AREAS, DIGIT, CHILD } = tables(lang);
  const c = CONSCIOUSNESS[calc.consciousness];
  const m = MISSION[calc.mission];
  const y = PERSONAL_YEAR[calc.personalYear];
  const pu = PURPOSE[calc.mission];
  const ya = YEAR_AREAS[calc.personalYear];
  const date = formatDateRu(calc.birthDate);
  const Y = calc.targetYear;
  const strong = calc.strong.map((d) => `${d} — ${DIGIT[d].name}: ${DIGIT[d].strong}`);
  const present = [1, 2, 3, 4, 5, 6, 7, 8, 9]
    .filter((d) => calc.counts[d] === 1)
    .map((d) => `${d} — ${DIGIT[d].name}: ${DIGIT[d].present}`);
  const missing = calc.missing.map((d) => `${d} — ${DIGIT[d].name}: ${DIGIT[d].missing}`);

  if (kind === 'child') {
    const ch = CHILD[calc.consciousness];
    return {
      id,
      lang,
      kind,
      name,
      calc,
      title: L(`Код судьбы ребёнка: ${name}`, `Код долі дитини: ${name}`, `Kod przeznaczenia dziecka: ${name}`),
      intro: L(
        `Разбор по методике Сюцай для даты рождения ${date}. Число сознания ${calc.consciousness} — «${c.title}», число миссии ${calc.mission} — «${m.title}». Ниже — природные таланты ребёнка и подсказки для родителей.`,
        `Розбір за методикою Сюцай для дати народження ${date}. Число свідомості ${calc.consciousness} — «${c.title}», число місії ${calc.mission} — «${m.title}». Нижче — природні таланти дитини та підказки для батьків.`, `Analiza metodą Syucai dla daty urodzenia ${date}. Liczba świadomości ${calc.consciousness} — „${c.title}”, liczba misji ${calc.mission} — „${m.title}”. Poniżej — naturalne talenty dziecka i wskazówki dla rodziców.`,
      ),
      sections: [
        { title: L('Характер и природные таланты', 'Характер і природні таланти', 'Charakter i naturalne talenty'), paragraphs: [lang === 'pl' ? `${c.title}: ${c.short}` : lang === 'uk' ? c.text : c.text.replace(/Вы /g, 'Ребёнок ').replace(/вы /g, 'он '), `${L('Главные таланты', 'Головні таланти', 'Główne talenty')}: ${ch.talents}.`] },
        { title: L('Миссия и предназначение', 'Місія та призначення', 'Misja i przeznaczenie'), paragraphs: [`${L('Миссия ребёнка', 'Місія дитини', 'Misja dziecka')} — ${m.title.toLowerCase()}. ${pu.purpose}`] },
        { title: L('Что развивать', 'Що розвивати', 'Co rozwijać'), paragraphs: [L('Занятия, которые помогут раскрыть потенциал:', 'Заняття, які допоможуть розкрити потенціал:', 'Zajęcia, które pomogą rozwinąć potencjał:')], bullets: [...ch.develop, ...missing.map((x) => `${L('Добрать', 'Добрати', 'Do uzupełnienia')}: ${x}`)] },
        { title: L('Как общаться и мотивировать', 'Як спілкуватися й мотивувати', 'Jak rozmawiać i motywować'), paragraphs: [ch.approach] },
        { title: L('Сильные стороны по матрице', 'Сильні сторони за матрицею', 'Mocne strony według matrycy'), paragraphs: [`${L('Цифры даты', 'Цифри дати', 'Cyfry daty')}: ${calc.digits.join(' ')}.`], bullets: [...strong, ...present] },
        { title: L('Профессии будущего', 'Професії майбутнього', 'Zawody przyszłości'), paragraphs: [`${L('Миссия ребёнка', 'Місія дитини', 'Misja dziecka')} — ${m.title.toLowerCase()}. ${m.text}`, `${L('Подходящие направления', 'Відповідні напрями', 'Odpowiednie kierunki')}: ${ch.careers}; ${m.paths}.`] },
        { title: L(`Прогноз на ${Y} год`, `Прогноз на ${Y} рік`, `Prognoza na ${Y} rok`), paragraphs: [`${L('Для ребёнка это', 'Для дитини це', 'Dla dziecka to')} ${y.title.toLowerCase()} (${L('персональный год', 'персональний рік', 'rok osobisty')} ${calc.personalYear}). ${y.text}`], bullets: y.focus },
      ],
      affirmation: L('Я верю в тебя. Ты уже особенный — просто будь собой.', 'Я вірю в тебе. Ти вже особливий — просто будь собою.', 'Wierzę w Ciebie. Już teraz jesteś kimś wyjątkowym — po prostu bądź sobą.'),
    };
  }

  return {
    id,
    lang,
    kind,
    name,
    calc,
    title: L(`Код судьбы: ${name}`, `Код долі: ${name}`, `Kod przeznaczenia: ${name}`),
    intro: L(
      `Разбор по методике Сюцай для даты рождения ${date}. Ваше число сознания — ${calc.consciousness} («${c.title}», ${c.planet}), число миссии — ${calc.mission} («${m.title}»). ${Y} год для вас — ${y.title.toLowerCase()}.`,
      `Розбір за методикою Сюцай для дати народження ${date}. Ваше число свідомості — ${calc.consciousness} («${c.title}», ${c.planet}), число місії — ${calc.mission} («${m.title}»). ${Y} рік для вас — ${y.title.toLowerCase()}.`, `Analiza metodą Syucai dla daty urodzenia ${date}. Twoja liczba świadomości to ${calc.consciousness} („${c.title}”, ${c.planet}), liczba misji — ${calc.mission} („${m.title}”). Rok ${Y} to dla Ciebie ${y.title.toLowerCase()}.`,
    ),
    sections: [
      { title: L('Кто вы и в чём ваша суперсила', 'Хто ви і в чому ваша суперсила', 'Kim jesteś i na czym polega Twoja supermoc'), paragraphs: [c.text, `${L('Зона роста', 'Зона росту', 'Obszar rozwoju')}: ${c.shadow.charAt(0).toLowerCase()}${c.shadow.slice(1)}`] },
      {
        title: L('Ваша миссия', 'Ваша місія', 'Twoja misja'),
        paragraphs: [
          m.text,
          calc.missionActive
            ? L('Вам больше 33 лет — число миссии уже «включилось» и всё сильнее определяет ваш путь.', 'Вам більше 33 років — число місії вже «увімкнулося» й дедалі сильніше визначає ваш шлях.', 'Masz już skończone 33 lata — liczba misji jest już aktywna i coraz mocniej wyznacza Twoją drogę.')
            : L('Число миссии полностью «включается» к 33 годам — сейчас самое время готовить для неё почву.', 'Число місії повністю «вмикається» до 33 років — саме час готувати для неї ґрунт.', 'Liczba misji w pełni aktywuje się około 33. roku życia — teraz jest najlepszy czas, by przygotować dla niej grunt.'),
        ],
      },
      { title: L('Ваше предназначение', 'Ваше призначення', 'Twoje przeznaczenie'), paragraphs: [pu.purpose] },
      { title: L('Чем заниматься, чтобы самореализоваться', 'Чим займатися, щоб самореалізуватися', 'Czym się zajmować, aby się spełniać'), paragraphs: [pu.realize, `${L('Подходящие сферы', 'Відповідні сфери', 'Odpowiednie obszary')}: ${m.paths}.`] },
      {
        title: L('Какие навыки развивать', 'Які навички розвивати', 'Jakie umiejętności rozwijać'),
        paragraphs: [L('Эти навыки помогут раскрыть ваш код и исполнить миссию:', 'Ці навички допоможуть розкрити ваш код і виконати місію:', 'Te umiejętności pomogą rozwinąć Twój kod i wypełnić misję:')],
        bullets: [...pu.skills, ...calc.missing.slice(0, 3).map((d) => `${DIGIT[d].name}: ${DIGIT[d].missing}`)],
      },
      { title: L('Чему обучаться', 'Чого навчатися', 'Czego się uczyć'), paragraphs: [L('Направления обучения, которые быстрее всего приблизят вас к предназначению:', 'Напрями навчання, які найшвидше наблизять вас до призначення:', 'Kierunki nauki, które najszybciej przybliżą Cię do przeznaczenia:')], bullets: pu.learn },
      {
        title: L('Матрица: сильные стороны и что «добрать»', 'Матриця: сильні сторони і що «добрати»', 'Matryca: mocne strony i co warto uzupełnić'),
        paragraphs: [`${L('Цифры вашей даты', 'Цифри вашої дати', 'Cyfry Twojej daty')}: ${calc.digits.join(' ')}.${calc.missing.length ? ` ${L('Недостающие цифры', 'Відсутні цифри', 'Brakujące cyfry')}: ${list(calc.missing)}.` : ''}`],
        bullets: [...strong, ...present, ...missing],
      },
      {
        title: L(`Что вас ждёт в ${Y} году`, `Що на вас чекає у ${Y} році`, `Co czeka Cię w ${Y} roku`),
        paragraphs: [`${L('Персональный год', 'Персональний рік', 'Rok osobisty')} ${calc.personalYear} — ${y.title.toLowerCase()}. ${y.text}`],
        bullets: y.focus.map((f) => `${L('Фокус года', 'Фокус року', 'Fokus roku')}: ${f}`),
      },
      { title: L(`${Y}: деньги и карьера`, `${Y}: гроші та кар'єра`, `${Y}: pieniądze i kariera`), paragraphs: [ya.money, `${L('Опирайтесь на свою суперсилу', 'Спирайтеся на свою суперсилу', 'Opieraj się na swojej supermocy')} — ${c.short.toLowerCase()}`] },
      { title: L(`${Y}: отношения и любовь`, `${Y}: стосунки та кохання`, `${Y}: relacje i miłość`), paragraphs: [ya.love] },
      { title: L(`${Y}: здоровье и энергия`, `${Y}: здоров'я та енергія`, `${Y}: zdrowie i energia`), paragraphs: [ya.health] },
    ],
    affirmation: L('Я следую своему коду и открываю двери, предназначенные мне.', 'Я йду за своїм кодом і відчиняю двері, призначені мені.', 'Podążam za swoim kodem i otwieram drzwi, które są mi przeznaczone.'),
  };
}

/** Текстовая версия отчёта — для копирования. */
export function reportToText(r: Report): string {
  const lines: string[] = [];
  lines.push(r.title.toUpperCase(), '');
  const L = (ru: string, uk: string, pl: string) => (r.lang === 'uk' ? uk : r.lang === 'pl' ? pl : ru);
  lines.push(`${L('Дата рождения', 'Дата народження', 'Data urodzenia')}: ${formatDateRu(r.calc.birthDate)}`);
  lines.push(
    `${L('Число сознания', 'Число свідомості', 'Liczba świadomości')}: ${r.calc.consciousness} · ${L('Число миссии', 'Число місії', 'Liczba misji')}: ${r.calc.mission} · ${L('Персональный год', 'Персональний рік', 'Rok osobisty')} ${r.calc.targetYear}: ${r.calc.personalYear}`,
  );
  lines.push(`${L('Цифры даты', 'Цифри дати', 'Cyfry daty')}: ${r.calc.digits.join(' ')}`, '');
  lines.push(r.intro, '');
  for (const s of r.sections) {
    lines.push(`◆ ${s.title}`);
    s.paragraphs.forEach((p) => lines.push(p));
    s.bullets?.forEach((b) => lines.push(`  • ${b}`));
    lines.push('');
  }
  lines.push(r.lang === 'pl' ? `„${r.affirmation}”` : `«${r.affirmation}»`, '', `${L('Код судьбы', 'Код долі', 'Kod przeznaczenia')} · Prediction & Destiny`);
  return lines.join('\n');
}

const TR: Record<string, string> = { а: 'a', б: 'b', в: 'v', г: 'g', д: 'd', е: 'e', ё: 'e', ж: 'zh', з: 'z', и: 'i', й: 'y', к: 'k', л: 'l', м: 'm', н: 'n', о: 'o', п: 'p', р: 'r', с: 's', т: 't', у: 'u', ф: 'f', х: 'h', ц: 'ts', ч: 'ch', ш: 'sh', щ: 'sch', ъ: '', ы: 'y', ь: '', э: 'e', ю: 'yu', я: 'ya', і: 'i', ї: 'yi', є: 'ye', ґ: 'g', ą: 'a', ć: 'c', ę: 'e', ł: 'l', ń: 'n', ó: 'o', ś: 's', ź: 'z', ż: 'z' };

/** Имя PDF-файла латиницей — так его корректно сохраняют все браузеры и почтовые клиенты. */
export function pdfFileName(r: Pick<Report, 'name' | 'calc' | 'lang'>): string {
  const lat = r.name
    .toLowerCase()
    .split('')
    .map((ch) => TR[ch] ?? ch)
    .join('')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
  return `${r.lang === 'pl' ? 'Kod-przeznaczenia' : 'Kod-sudby'}-${lat || (r.lang === 'pl' ? 'analiza' : 'razbor')}-${r.calc.targetYear}.pdf`;
}
