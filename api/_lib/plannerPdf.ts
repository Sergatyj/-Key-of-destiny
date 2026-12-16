// Печатный планер «Маршрут к цели» (A4, пергамент + золото), ~18 страниц.
import type { Content, TDocumentDefinitions } from 'pdfmake/interfaces';
import type { Planner } from '../../shared/planner.js';
import { formatDateRu } from '../../shared/suicai.js';
import { tables } from '../../shared/tables.js';
import { pdfLang, setPdfLang, t } from './i18n.js';
import { DARK, GOLD, INK, pageBackground, renderDoc, sealImage } from './pdf.js';
import { personalMonth } from './plannerAi.js';

const W = 495; // ширина рабочей области
const LIGHT = '#c9b48a';

const h1 = (text: string, extra: Record<string, unknown> = {}): Content => ({ text, font: 'Cormorant', bold: true, fontSize: 28, color: DARK, ...extra }) as Content;
const h2 = (text: string): Content => ({ text, font: 'Cormorant', bold: true, fontSize: 17, color: GOLD, margin: [0, 12, 0, 4] });
const label = (text: string): Content => ({ text: text.toUpperCase(), fontSize: 7.5, color: GOLD, characterSpacing: 1.4, margin: [0, 10, 0, 3] });
const para = (text: string, extra: Record<string, unknown> = {}): Content => ({ text, fontSize: 10.5, lineHeight: 1.38, color: INK, ...extra }) as Content;
const rule = (m: [number, number, number, number] = [0, 8, 0, 8]): Content => ({ canvas: [{ type: 'line', x1: 0, y1: 0, x2: W, y2: 0, lineWidth: 0.6, lineColor: GOLD }], margin: m });

/** Линии для записей от руки. */
const lines = (n: number, gap = 20, width = W): Content => ({
  canvas: Array.from({ length: n }, (_, i) => ({ type: 'line' as const, x1: 0, y1: gap * (i + 1), x2: width, y2: gap * (i + 1), lineWidth: 0.4, lineColor: LIGHT })),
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
  const days = Array.from({ length: 31 }, (_, i) => ({ text: String(i + 1), fontSize: 6, color: GOLD, alignment: 'center' as const }));
  const empty = () => Array.from({ length: 31 }, () => ({ text: ' ', fontSize: 7 }));
  return {
    table: {
      widths: [70, ...Array(31).fill('*')],
      body: [
        [{ text: t('Привычка'), fontSize: 7, color: GOLD }, ...days],
        [{ text: ' ', fontSize: 9 }, ...empty()],
        [{ text: ' ', fontSize: 9 }, ...empty()],
        [{ text: ' ', fontSize: 9 }, ...empty()],
      ],
    },
    layout: { hLineColor: () => LIGHT, vLineColor: () => LIGHT, hLineWidth: () => 0.4, vLineWidth: () => 0.4, paddingLeft: () => 1, paddingRight: () => 1 },
    margin: [0, 2, 0, 6],
  };
}

export function buildPlannerDoc(p: Planner): TDocumentDefinitions {
  setPdfLang(p.lang);
  const { PERSONAL_YEAR } = tables(pdfLang());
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

  // 2. Пункт назначения
  c.push(
    h1(t('Пункт назначения'), { pageBreak: 'before' }),
    para(t('Метод: обратное планирование. Мы начали с результата 31 декабря и шли назад — к сегодняшнему дню. Так становится видно каждый шаг и каждое препятствие на пути.'), { color: GOLD, fontSize: 9.5 }),
    rule(),
    label(t('Моя цель (SMART)')),
    para(p.goalStatement, { font: 'Cormorant', bold: true, fontSize: 16, color: DARK }),
    label(t('Зачем мне это')),
    para(p.why),
    label(t('Кем я становлюсь')),
    para(p.identity, { italics: true }),
    label(`${pdfLang() === 'uk' ? '31 грудня' : '31 декабря'} ${p.year}`),
    para(p.finishLine),
    label(t('Мои лучшие месяцы для рывка')),
    para(p.bestMonths.join(' · ') || '—', { font: 'Cormorant', bold: true, fontSize: 15, color: GOLD }),
    box(t('Обязательство'), [
      para(t('Я, ____________________________, беру на себя обязательство идти по этому маршруту каждую неделю, даже когда трудно.')),
      { columns: [para(t('Подпись: ______________________')), para(`${t('Дата')}: ____ . ____ . ${p.year}`)], margin: [0, 10, 0, 0] },
    ]),
  );

  // 3. Карта маршрута
  c.push(h1(t('Карта маршрута'), { pageBreak: 'before' }), para(t('Четыре квартала и двенадцать результатов месяцев. Отмечайте галочкой каждый достигнутый результат.'), { color: GOLD, fontSize: 9.5 }), rule());
  c.push({
    table: {
      widths: ['*', '*'],
      body: [
        [0, 1].map((i) => box(p.quarters[i].name, [para(p.quarters[i].milestone, { bold: true, fontSize: 9, lineHeight: 1.25 }), para(`${t('Фокус')}: ${p.quarters[i].focus}`, { fontSize: 8, color: GOLD, lineHeight: 1.2 })])),
        [2, 3].map((i) => box(p.quarters[i].name, [para(p.quarters[i].milestone, { bold: true, fontSize: 9, lineHeight: 1.25 }), para(`${t('Фокус')}: ${p.quarters[i].focus}`, { fontSize: 8, color: GOLD, lineHeight: 1.2 })])),
      ],
    },
    layout: 'noBorders',
  });
  c.push({
    table: {
      widths: [14, 70, '*'],
      body: p.months.map((m) => [
        { canvas: [{ type: 'rect', x: 0, y: 3, w: 9, h: 9, lineWidth: 0.8, lineColor: GOLD }] },
        { text: m.month, font: 'Cormorant', bold: true, fontSize: 12, color: DARK },
        { text: m.milestone, fontSize: 8.5, color: INK, lineHeight: 1.2 },
      ]),
    },
    layout: { hLineColor: () => LIGHT, vLineWidth: () => 0, hLineWidth: (i: number) => (i === 0 ? 0 : 0.4), paddingTop: () => 2.5, paddingBottom: () => 2.5 },
    margin: [0, 8, 0, 0],
  });

  // 4. Препятствия и ритуал
  c.push(h1(t('Шторма на пути'), { pageBreak: 'before' }), para(t('Метод WOOP: заранее назвать препятствие и решить, что вы сделаете, когда оно появится. Так срыв превращается в план.'), { color: GOLD, fontSize: 9.5 }), rule());
  p.obstacles.forEach((o) => c.push(box(o.obstacle, [para(o.ifThen, { fontSize: 9.5, lineHeight: 1.3 })])));
  c.push(h2(t('Еженедельный ритуал капитана · 20 минут')));
  p.weeklyRitual.forEach((r) => c.push(checkbox(r)));
  c.push({ text: `«${p.affirmation}»`, font: 'Cormorant', bold: true, italics: true, fontSize: 16, color: GOLD, alignment: 'center', margin: [0, 14, 0, 0] });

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
              { width: 60, text: `${t('Неделя')} ${i + 1}`, fontSize: 9, color: GOLD, margin: [0, 1, 0, 0] },
              { width: '*', stack: [hand(task), { canvas: [{ type: 'line', x1: 0, y1: 2, x2: W - 60, y2: 2, lineWidth: 0.4, lineColor: LIGHT }] }] },
            ],
            margin: [0, 3, 0, 5],
          }) as Content,
      ),
      label(t('Трекер привычек — пример')),
      {
        table: {
          widths: [110, ...Array(14).fill('*')],
          body: [
            [{ text: t('Привычка'), fontSize: 7, color: GOLD }, ...Array.from({ length: 14 }, (_, i) => ({ text: String(i + 1), fontSize: 6, color: GOLD, alignment: 'center' as const }))],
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
        para(t('Что получилось:'), { fontSize: 9, color: GOLD }),
        hand(e.review.done),
        para(t('Что мешало и что я изменю:'), { fontSize: 9, color: GOLD, margin: [0, 6, 0, 0] }),
        hand(`${e.review.blocked} ${e.review.change}`),
        { text: [{ text: t('Прогресс к цели: '), fontSize: 9.5, color: INK }, { text: e.review.progress, italics: true, color: PEN, fontSize: 10.5 }], margin: [0, 6, 0, 0] },
      ]),
      h2(t('Советы для вашей сферы')),
      ...e.tips.map(checkbox),
    );
  }

  // 5–16. Месяцы
  p.months.forEach((m, i) => {
    const n = personalMonth(p.calc, i);
    c.push(
      {
        pageBreak: 'before',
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
      ...[1, 2, 3, 4].map((w) => ({ columns: [{ width: 60, text: `${t('Неделя')} ${w}`, fontSize: 9, color: GOLD, margin: [0, 6, 0, 0] }, { width: '*', stack: [lines(1, 16, W - 60)] }] }) as Content),
      label(t('Трекер привычек')),
      habitTracker(),
      box(t('Итоги месяца'), [
        para(t('Что получилось:'), { fontSize: 9, color: GOLD }),
        lines(1, 16, W - 24),
        para(t('Что мешало и что я изменю:'), { fontSize: 9, color: GOLD }),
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
    images: { seal: sealImage },
    background: pageBackground,
    footer: (page: number, pages: number) => ({ text: `${t('Код судьбы')} · ${t('Маршрут к цели')} ${p.year} · ${page} / ${pages}`, fontSize: 7.5, color: GOLD, alignment: 'center', margin: [0, 22, 0, 0] }),
    content: c,
  };
}

export const renderPlannerPdf = (p: Planner) => renderDoc(buildPlannerDoc(p));

export function plannerFileName(p: Planner): string {
  return `Marshrut-k-celi-${p.year}.pdf`;
}
