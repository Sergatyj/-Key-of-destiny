// Печатный планер «Маршрут к цели» (A4, пергамент + золото), до 25 страниц.
import type { Content, TDocumentDefinitions } from 'pdfmake/interfaces';
import type { Planner } from '../../shared/planner.js';
import { formatDateRu } from '../../shared/suicai.js';
import { tables } from '../../shared/tables.js';
import { pdfLang, quote, setPdfLang, t } from './i18n.js';
import { DARK, GOLD, INK, pageBackground, renderDoc, sealFor } from './pdf.js';
import { personalMonth } from './plannerAi.js';
import { guide, priorityDigits, type Recipe } from './plannerGuide.js';
import { monthArtSvg } from './monthArt.js';

const W = 495; // ширина рабочей области
const LIGHT = '#a88d5c'; // линии для письма — темнее, чтобы хорошо пропечатывались
const ACCENT = '#7a5716'; // подписи разделов — тёмное золото, контрастнее на пергаменте

const h1 = (text: string, extra: Record<string, unknown> = {}): Content => ({ text, font: 'Cormorant', bold: true, fontSize: 28, color: DARK, ...extra }) as Content;
const h2 = (text: string): Content => ({ text, font: 'Cormorant', bold: true, fontSize: 19, color: ACCENT, margin: [0, 12, 0, 4] });
/** Подзаголовок вместе с первым пунктом под ним: не остаётся внизу страницы один. */
const headed = (text: string, items: Content[]): Content[] => [{ stack: [h2(text), ...items.slice(0, 1)], unbreakable: true }, ...items.slice(1)];
const label = (text: string, m: [number, number, number, number] = [0, 10, 0, 3]): Content => ({ text: text.toUpperCase(), fontSize: 9, bold: true, color: ACCENT, characterSpacing: 1, margin: m });
const para = (text: string, extra: Record<string, unknown> = {}): Content => ({ text, fontSize: 11, lineHeight: 1.38, color: INK, ...extra }) as Content;
const rule = (m: [number, number, number, number] = [0, 8, 0, 8]): Content => ({ canvas: [{ type: 'line', x1: 0, y1: 0, x2: W, y2: 0, lineWidth: 0.6, lineColor: GOLD }], margin: m });

/** Линии для записей от руки. */
const lines = (n: number, gap = 20, width = W): Content => ({
  canvas: Array.from({ length: n }, (_, i) => ({ type: 'line' as const, x1: 0, y1: gap * (i + 1), x2: width, y2: gap * (i + 1), lineWidth: 0.6, lineColor: LIGHT })),
  margin: [0, 0, 0, 6],
});

const checkbox = (text: string): Content => ({
  columns: [
    { width: 14, canvas: [{ type: 'rect', x: 0, y: 2, w: 9, h: 9, lineWidth: 0.8, lineColor: GOLD }] },
    { width: '*', text, fontSize: 10.5, lineHeight: 1.3, color: INK },
  ],
  margin: [0, 2, 0, 4],
});

const box = (title: string, body: Content[], fill = '#fbf6ea'): Content => ({
  table: { widths: ['*'], body: [[{ stack: [label(title), ...body], margin: [10, 0, 10, 8], fillColor: fill }]] },
  layout: { hLineColor: () => GOLD, vLineColor: () => GOLD, hLineWidth: () => 0.6, vLineWidth: () => 0.6 },
  margin: [0, 6, 0, 6],
});

function habitTracker(): Content {
  const days = Array.from({ length: 31 }, (_, i) => ({ text: String(i + 1), fontSize: 7, color: ACCENT, alignment: 'center' as const }));
  const empty = () => Array.from({ length: 31 }, () => ({ text: ' ', fontSize: 7 }));
  return {
    table: {
      widths: [70, ...Array(31).fill('*')],
      body: [
        [{ text: t('Привычка'), fontSize: 8, bold: true, color: ACCENT }, ...days],
        [{ text: ' ', fontSize: 9 }, ...empty()],
        [{ text: ' ', fontSize: 9 }, ...empty()],
        [{ text: ' ', fontSize: 9 }, ...empty()],
      ],
    },
    layout: { hLineColor: () => LIGHT, vLineColor: () => LIGHT, hLineWidth: () => 0.4, vLineWidth: () => 0.4, paddingLeft: () => 1, paddingRight: () => 1 },
    margin: [0, 2, 0, 6],
  };
}


/** Квадратик-галочка: отмечен, если цифра есть. */
const tick = (n: number, on: boolean): any => ({
  width: 36,
  columns: [
    {
      width: 14,
      canvas: [
        { type: 'rect', x: 0, y: 2, w: 10, h: 10, lineWidth: 0.9, lineColor: GOLD },
        ...(on ? [{ type: 'polyline' as const, points: [{ x: 2, y: 7 }, { x: 4.5, y: 10 }, { x: 9, y: 3 }], lineWidth: 1.4, lineColor: DARK }] : []),
      ],
    },
    { width: '*', text: String(n), fontSize: 12.5, bold: true, color: on ? DARK : '#9a8a6a' },
  ],
});

/** Матрица в раскладке 3-6-9 / 2-5-8 / 1-4-7 с цифрами человека. */
function matrixFilled(counts: number[], cw = 80, big = 20): Content {
  const cell = (n: number): any => ({
    stack: [
      { text: counts[n] ? String(n).repeat(counts[n]) : '—', fontSize: counts[n] > 3 ? big - 6 : big, font: 'Lora', bold: true, color: counts[n] ? DARK : '#b8a888', alignment: 'center' },
      { text: String(n), fontSize: 9, color: ACCENT, alignment: 'right' },
    ],
    margin: [4, 6, 4, 2],
  });
  return {
    table: { widths: [cw, cw, cw], body: [[cell(3), cell(6), cell(9)], [cell(2), cell(5), cell(8)], [cell(1), cell(4), cell(7)]] },
    layout: { hLineColor: () => GOLD, vLineColor: () => GOLD, hLineWidth: () => 0.9, vLineWidth: () => 0.9 },
  };
}

const recipeBox = (r: Recipe, L: (ru: string, uk: string, pl: string) => string): Content =>
  ({
    ...(box(`${L('Нет', 'Немає', 'Brak')} ${r.n} — ${r.title}`, [
      para(r.why, { fontSize: 10, italics: true, lineHeight: 1.25 }),
      { ul: r.steps, fontSize: 10, lineHeight: 1.2, color: INK, markerColor: GOLD, margin: [4, 2, 0, 2] } as Content,
      para(`${L('Признак, что наработано', 'Ознака, що напрацьовано', 'Znak, że to już działa')}: ${r.sign}`, { fontSize: 9.5, color: ACCENT, lineHeight: 1.2 }),
    ]) as object),
    unbreakable: true,
  }) as Content;

export function buildPlannerDoc(p: Planner): TDocumentDefinitions {
  setPdfLang(p.lang);
  const { PERSONAL_YEAR } = tables(pdfLang());
  const G = guide(pdfLang());
  const L = (ru: string, uk: string, pl: string) => (pdfLang() === 'uk' ? uk : pdfLang() === 'pl' ? pl : ru);
  const c: Content[] = [];

  // 1. Обложка
  c.push(
    { image: 'seal', width: 190, alignment: 'center', margin: [0, 60, 0, 24] },
    { text: t('КОД СУДЬБЫ'), font: 'Cormorant', bold: true, fontSize: 14, color: GOLD, alignment: 'center', characterSpacing: 5 },
    h1(`${t('Маршрут к цели')} · ${p.year}`, { alignment: 'center', fontSize: 34, margin: [0, 6, 0, 6] }),
    { text: p.input.name, font: 'Cormorant', bold: true, fontSize: 22, color: GOLD, alignment: 'center' },
    { text: `${t('Дата рождения')} ${formatDateRu(p.input.birthDate)} · ${t('персональный год')} ${p.calc.personalYear} — ${PERSONAL_YEAR[p.calc.personalYear].title.toLowerCase()}`, fontSize: 9.5, color: INK, alignment: 'center', margin: [0, 6, 0, 30] },
    { text: p.goalStatement, font: 'Cormorant', bold: true, fontSize: 18, italics: true, color: DARK, alignment: 'center', margin: [30, 0, 30, 0] },
    { text: t('«Капитан без проложенного курса никогда не приходит в свою гавань».'), fontSize: 9, italics: true, color: GOLD, alignment: 'center', margin: [0, 60, 0, 0] },
  );

  // 2. Как пользоваться
  c.push(
    h1(L('Как пользоваться планером', 'Як користуватися планером', 'Jak korzystać z planera'), { pageBreak: 'before' }),
    rule(),
    ...G.howTo.flatMap(([title, text]) => [h2(title), para(text)]),
    box(G.ritualTitle, [para(G.ritual)]),
  );

  // 3. Пункт назначения — цель по 4 вопросам
  c.push(
    h1(t('Пункт назначения'), { pageBreak: 'before' }),
    para(L('Главная цель года — по 4 вопросам.', 'Головна мета року — за 4 питаннями.', 'Główny cel roku — według 4 pytań.'), { color: ACCENT, fontSize: 10.5 }),
    rule(),
    label(L('1. Что я хочу?', '1. Що я хочу?', '1. Czego chcę?')),
    para(p.goalStatement, { font: 'Cormorant', bold: true, fontSize: 17, color: DARK }),
    label(L('2. Когда?', '2. Коли?', '2. Kiedy?')),
    para(`31.12.${p.year}`, { bold: true }),
    label(L('3. Для чего мне это?', '3. Навіщо мені це?', '3. Po co mi to?')),
    para(p.why),
    label(L('4. Чтобы что?', '4. Щоб що?', '4. Co mi to da?')),
    para(p.finishLine),
    label(t('Кем я становлюсь')),
    para(p.identity, { italics: true }),
    label(t('Мои лучшие месяцы для рывка')),
    para(p.bestMonths.join(' · ') || '—', { font: 'Cormorant', bold: true, fontSize: 16, color: ACCENT }),
    box(t('Обязательство'), [
      para(t('Я, ____________________________, беру на себя обязательство идти по этому маршруту каждую неделю, даже когда трудно.')),
      { columns: [para(t('Подпись: ______________________')), para(`${t('Дата')}: ____ . ____ . ${p.year}`)], margin: [0, 10, 0, 0] },
    ]),
  );

  // 4. Мой код — зачем и что у человека
  const counts = p.calc.counts;
  const missing = p.calc.missing;
  const has = (n: number) => counts[n] > 0;
  const strong = [1, 2, 3, 4, 5, 6, 7, 8, 9].filter((n) => counts[n] >= 2);
  const habits = priorityDigits(missing).slice(0, 3);
  c.push(
    h1(L('Мой код: зачем это нужно', 'Мій код: навіщо це потрібно', 'Mój kod: po co to wiedzieć'), { pageBreak: 'before' }),
    rule(),
    ...G.codeWhy.map((x, i) => para(x, i ? { margin: [0, 6, 0, 0] } : {})),
    para(G.codeNote, { italics: true, color: ACCENT, margin: [0, 6, 0, 0] }),
    h2(L('Как читать матрицу', 'Як читати матрицю', 'Jak czytać matrycę')),
    para(L('Все цифры даты рождения, кроме нулей, вписаны в свои клетки столько раз, сколько встречаются.', 'Усі цифри дати народження, крім нулів, вписано у свої клітинки стільки разів, скільки трапляються.', 'Wszystkie cyfry daty urodzenia, oprócz zer, są wpisane w swoje pola tyle razy, ile razy występują.')),
    para(G.read, { margin: [0, 4, 0, 0] }),
    h2(L('Две главные линии', 'Дві головні лінії', 'Dwie główne linie')),
    para(G.moneyLine),
    para(G.millionLine, { margin: [0, 6, 0, 0] }),
  );

  c.push(
    h1(L('Мой код: моя матрица', 'Мій код: моя матриця', 'Mój kod: moja matryca'), { pageBreak: 'before' }),
    para(`${t('Дата рождения')} ${formatDateRu(p.input.birthDate)}: ${p.calc.digits.join(' ')}`, { color: ACCENT, fontSize: 10.5 }),
    rule(),
    {
      columns: [
        { width: 'auto', stack: [matrixFilled(counts)] },
        {
          width: '*',
          margin: [16, 0, 0, 0],
          stack: [
            label(L('Линия денег 1-4-7', 'Лінія грошей 1-4-7', 'Linia pieniędzy 1-4-7'), [0, 0, 0, 4]),
            { columns: [1, 4, 7].map((n) => tick(n, has(n))) },
            label(L('Линия миллионера 1-4-7 + 8-9', 'Лінія мільйонера 1-4-7 + 8-9', 'Linia milionera 1-4-7 + 8-9')),
            { columns: [1, 4, 7, 8, 9].map((n) => tick(n, has(n))) },
            label(L('Сильные стороны (2+ раза)', 'Сильні сторони (2+ рази)', 'Mocne strony (2 razy i więcej)')),
            para(strong.length ? strong.map((n) => `${String(n).repeat(counts[n])} — ${G.digits[n][0]}`).join('; ') : '—', { fontSize: 10 }),
          ],
        },
      ],
    },
    label(L('Чего не хватает', 'Чого бракує', 'Czego brakuje')),
    para(missing.length ? missing.map((n) => `${n} — ${G.digits[n][0]}`).join('; ') : L('В матрице есть все цифры от 1 до 9.', 'У матриці є всі цифри від 1 до 9.', 'W matrycy są wszystkie cyfry od 1 do 9.'), { fontSize: 10.5 }),
    box(L('Мои главные привычки на год', 'Мої головні звички на рік', 'Moje główne nawyki na rok'), [
      ...(habits.length
        ? habits.map((n, i) => para(`${i + 1}. ${L('Цифра', 'Цифра', 'Cyfra')} ${n}: ${G.digits[n][1]}`, { fontSize: 10.5 }))
        : [para(L('Все цифры на месте — держите сильные стороны в тонусе: цели по 4 вопросам и спорт.', 'Усі цифри на місці — тримайте сильні сторони в тонусі: цілі за 4 питаннями й спорт.', 'Wszystkie cyfry są na miejscu — dbaj o swoje mocne strony: cele według 4 pytań i sport.'))]),
      para(L('Перенесите их в трекер привычек каждого месяца.', 'Перенесіть їх у трекер звичок кожного місяця.', 'Przenieś je do trackera nawyków każdego miesiąca.'), { fontSize: 9.5, color: ACCENT, margin: [0, 4, 0, 0] }),
    ]),
  );

  c.push({ ...(box(L('Главные правила', 'Головні правила', 'Główne zasady'), [{ ul: G.rules, fontSize: 10, lineHeight: 1.3, color: INK, markerColor: GOLD } as Content]) as object), unbreakable: true } as Content);

  // 5. Рецепты — только по цифрам, которых нет
  const moneyMissing = [1, 4, 7].filter((n) => !has(n));
  const millionMissing = [8, 9].filter((n) => !has(n));
  const otherMissing = [2, 3, 5, 6].filter((n) => !has(n));
  if (moneyMissing.length) {
    c.push(
      h1(L('Как закрыть линию денег', 'Як закрити лінію грошей', 'Jak domknąć linię pieniędzy'), { pageBreak: 'before' }),
      para(L('Линия денег — 1, 4, 7. Начните с цифр, которых у вас нет: это главные привычки на год.', 'Лінія грошей — 1, 4, 7. Почніть із цифр, яких у вас немає: це головні звички на рік.', 'Linia pieniędzy to 1, 4, 7. Zacznij od cyfr, których Ci brakuje: to główne nawyki na rok.'), { color: ACCENT, fontSize: 10.5 }),
      rule(),
      ...moneyMissing.map((n) => recipeBox(G.recipes[n], L)),
    );
  }
  if (millionMissing.length) {
    c.push(
      h1(L('Линия миллионера', 'Лінія мільйонера', 'Linia milionera'), { pageBreak: 'before' }),
      para(L('Линия миллионера — 1, 4, 7, 8, 9: линия денег плюс труд (8) и действие (9).', 'Лінія мільйонера — 1, 4, 7, 8, 9: лінія грошей плюс праця (8) і дія (9).', 'Linia milionera to 1, 4, 7, 8, 9: linia pieniędzy oraz praca (8) i działanie (9).'), { color: ACCENT, fontSize: 10.5 }),
      rule(),
      ...millionMissing.map((n) => recipeBox(G.recipes[n], L)),
      box(L('Как работает линия миллионера', 'Як працює лінія мільйонера', 'Jak działa linia milionera'), [para(G.millionHow)]),
    );
  }
  if (otherMissing.length) {
    c.push(
      h1(L('Остальные цифры', 'Інші цифри', 'Pozostałe cyfry'), { pageBreak: 'before' }),
      para(L('Эти цифры помогают двигаться дальше: понимать себя, учиться, общаться и доводить дела до конца.', 'Ці цифри допомагають рухатися далі: розуміти себе, навчатися, спілкуватися й доводити справи до кінця.', 'Te cyfry pomagają iść dalej: rozumieć siebie, uczyć się, budować relacje i doprowadzać sprawy do końca.'), { color: ACCENT, fontSize: 10.5 }),
      rule(),
      ...otherMissing.map((n) => recipeBox(G.recipes[n], L)),
    );
  }

  // 3. Карта маршрута
  c.push(h1(t('Карта маршрута'), { pageBreak: 'before' }), para(L('Маршрут читается сверху вниз, от декабря к январю: так он и составлялся — от результата назад. Отмечайте галочкой каждый достигнутый результат.', 'Маршрут читається згори донизу, від грудня до січня: так він і складався — від результату назад. Позначайте галочкою кожен досягнутий результат.', 'Trasę czyta się z góry na dół, od grudnia do stycznia: tak właśnie powstawała — od rezultatu wstecz. Odhaczaj każdy osiągnięty wynik.'), { color: ACCENT, fontSize: 10.5 }), rule());
  c.push({
    table: {
      widths: [14, 70, '*'],
      body: [...p.months].reverse().map((m) => [
        { canvas: [{ type: 'rect', x: 0, y: 3, w: 9, h: 9, lineWidth: 0.8, lineColor: GOLD }] },
        { text: m.month, font: 'Cormorant', bold: true, fontSize: 12, color: DARK },
        { text: m.milestone, fontSize: 10, color: INK, lineHeight: 1.2 },
      ]),
    },
    layout: { hLineColor: () => LIGHT, vLineWidth: () => 0, hLineWidth: (i: number) => (i === 0 ? 0 : 0.4), paddingTop: () => 3, paddingBottom: () => 3 },
    margin: [0, 8, 0, 0],
  });
  c.push(
    h1(L('Четыре квартала', 'Чотири квартали', 'Cztery kwartały'), { pageBreak: 'before' }),
    para(L('Год делится на четыре этапа. Каждый квартал — один большой результат, к которому ведут три месяца.', 'Рік ділиться на чотири етапи. Кожен квартал — один великий результат, до якого ведуть три місяці.', 'Rok dzieli się na cztery etapy. Każdy kwartał to jeden duży rezultat, do którego prowadzą trzy miesiące.'), { color: ACCENT, fontSize: 10.5 }),
    rule(),
    ...[3, 2, 1, 0].map((i) => ({
      ...(box(p.quarters[i].name, [
        para(p.quarters[i].milestone, { bold: true, fontSize: 11, lineHeight: 1.3 }),
        para(`${t('Фокус')}: ${p.quarters[i].focus}`, { fontSize: 10, color: ACCENT, lineHeight: 1.25 }),
        { canvas: [{ type: 'rect', x: 0, y: 4, w: 10, h: 10, lineWidth: 0.8, lineColor: GOLD }], margin: [0, 2, 0, 0] } as Content,
      ]) as object),
      unbreakable: true,
    } as Content)),
  );

  // 4. Препятствия и ритуал
  c.push(h1(t('Шторма на пути'), { pageBreak: 'before' }), para(t('Метод WOOP: заранее назвать препятствие и решить, что вы сделаете, когда оно появится. Так срыв превращается в план.'), { color: ACCENT, fontSize: 10.5 }), rule());
  p.obstacles.forEach((o) => c.push(box(o.obstacle, [para(o.ifThen, { fontSize: 9.5, lineHeight: 1.3 })])));
  c.push(...headed(t('Еженедельный ритуал капитана · 20 минут'), p.weeklyRitual.map((r) => checkbox(r))));
  c.push({ text: quote(p.affirmation), font: 'Cormorant', bold: true, italics: true, fontSize: 16, color: GOLD, alignment: 'center', margin: [0, 14, 0, 0] });

  // Пример заполнения под нишу человека — «рукописным» синим цветом, как ручкой.
  if (p.example) {
    const e = p.example;
    const PEN = '#2f4a8a';
    const hand = (text: string): Content => ({ text, italics: true, fontSize: 10.5, color: PEN, lineHeight: 1.3 });
    c.push(
      h1(t('Как заполнять планер'), { pageBreak: 'before' }),
      para(`${t('Пример на')} ${e.month.toLowerCase()}${p.input.niche ? ` ${t('для вашей сферы')}: ${p.input.niche}` : ''}. ${t('Синим — то, что вы пишете сами. Так же заполняйте каждый месяц.')}`, {
        color: GOLD,
        fontSize: 9.5,
      }),
      rule(),
      label(t('Мои задачи по неделям — пример')),
      ...e.weekTasks.map(
        (task, i) =>
          ({
            columns: [
              { width: 60, text: `${t('Неделя')} ${i + 1}`, fontSize: 10.5, bold: true, color: ACCENT, margin: [0, 1, 0, 0] },
              { width: '*', stack: [hand(task), { canvas: [{ type: 'line', x1: 0, y1: 2, x2: W - 60, y2: 2, lineWidth: 0.6, lineColor: LIGHT }] }] },
            ],
            margin: [0, 3, 0, 5],
          }) as Content,
      ),
      label(t('Трекер привычек — пример')),
      {
        table: {
          widths: [110, ...Array(14).fill('*')],
          body: [
            [{ text: t('Привычка'), fontSize: 8, bold: true, color: ACCENT }, ...Array.from({ length: 14 }, (_, i) => ({ text: String(i + 1), fontSize: 7, color: ACCENT, alignment: 'center' as const }))],
            ...e.habits.map((h, r) => [
              { text: h, fontSize: 8.5, italics: true, color: PEN },
              ...Array.from({ length: 14 }, (_, d) => ({ text: (d + r) % 5 === 3 ? '' : '×', fontSize: 9, bold: true, color: PEN, alignment: 'center' as const })),
            ]),
          ],
        },
        layout: { hLineColor: () => LIGHT, vLineColor: () => LIGHT, hLineWidth: () => 0.4, vLineWidth: () => 0.4 },
        margin: [0, 2, 0, 8],
      } as Content,
      box(t('Итоги месяца — пример'), [
        para(t('Что получилось:'), { fontSize: 10, bold: true, color: ACCENT }),
        hand(e.review.done),
        para(t('Что мешало и что я изменю:'), { fontSize: 10, bold: true, color: ACCENT, margin: [0, 6, 0, 0] }),
        hand(`${e.review.blocked} ${e.review.change}`),
        { text: [{ text: t('Прогресс к цели: '), fontSize: 9.5, color: INK }, { text: e.review.progress, italics: true, color: PEN, fontSize: 10.5 }], margin: [0, 6, 0, 0] },
      ]),
      ...headed(t('Советы для вашей сферы'), e.tips.map((x) => checkbox(x))),
    );
  }

  // 5–16. Месяцы
  p.months.forEach((m, i) => {
    const n = personalMonth(p.calc, i);
    c.push(
      { svg: monthArtSvg(i), width: 595, absolutePosition: { x: 0, y: 0 }, pageBreak: 'before' } as Content,
      {
        columns: [
          h1(m.month),
          { width: 'auto', stack: [{ text: String(n), font: 'Lora', bold: true, fontSize: 22, color: GOLD, alignment: 'right' }, { text: t('личный месяц'), fontSize: 7, color: GOLD, alignment: 'right' }] },
        ],
      },
      { text: m.theme, font: 'Cormorant', bold: true, fontSize: 15, color: GOLD, margin: [0, -4, 0, 0] },
      rule([0, 6, 0, 2]),
      label(t('Результат месяца')),
      para(m.milestone, { bold: true }),
      label(t('Ключевые действия')),
      ...m.actions.slice(0, 5).map(checkbox),
      { columns: [{ stack: [label(t('Измеряем')), para(m.metric, { fontSize: 9.5 })] }, { stack: [label(t('Энергия месяца')), para(m.energy, { fontSize: 9.5 })] }], columnGap: 16 },
      label(t('Мои задачи по неделям')),
      ...[1, 2, 3, 4].map((w) => ({ columns: [{ width: 60, text: `${t('Неделя')} ${w}`, fontSize: 10.5, bold: true, color: ACCENT, margin: [0, 6, 0, 0] }, { width: '*', stack: [lines(1, 16, W - 60)] }] }) as Content),
      label(t('Трекер привычек')),
      habitTracker(),
      box(t('Итоги месяца'), [
        para(t('Что получилось:'), { fontSize: 10, bold: true, color: ACCENT }),
        lines(1, 16, W - 24),
        para(t('Что мешало и что я изменю:'), { fontSize: 10, bold: true, color: ACCENT }),
        lines(1, 16, W - 24),
        para(t('Прогресс к цели:  ____ %'), { fontSize: 9.5 }),
      ]),
    );
  });

  // 17. Итоги года
  c.push(
    { text: '', pageBreak: 'before' },
    h1(t('Итоги года')),
    rule(),
    label(t('Чего я достиг')),
    lines(4),
    label(t('Чему я научился')),
    lines(3),
    label(t('Кем я стал')),
    lines(3),
    label(`${t('Моя цель на')} ${p.year + 1}`),
    lines(3),
    { text: t('Поздравляем — вы прошли свой маршрут.'), font: 'Cormorant', bold: true, fontSize: 18, color: GOLD, alignment: 'center', margin: [0, 24, 0, 0] },
  );

  return {
    pageSize: 'A4',
    pageMargins: [50, 50, 50, 56],
    info: { title: p.title, author: t('Код судьбы'), subject: `${t('Маршрут к цели')} ${p.year}` },
    defaultStyle: { font: 'Lora', fontSize: 10.5 },
    images: { seal: sealFor() },
    background: pageBackground,
    footer: (page: number, pages: number) => ({ text: `${t('Код судьбы')} · ${t('Маршрут к цели')} ${p.year} · ${page} / ${pages}`, fontSize: 7.5, color: GOLD, alignment: 'center', margin: [0, 22, 0, 0] }),
    content: c,
  };
}

export const renderPlannerPdf = (p: Planner) => renderDoc(buildPlannerDoc(p));

export function plannerFileName(p: Planner): string {
  return `${p.lang === 'pl' ? 'Droga-do-celu' : 'Marshrut-k-celi'}-${p.year}.pdf`;
}
