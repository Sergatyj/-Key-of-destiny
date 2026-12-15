// Чистый планер «Маршрут к цели» для печати и заполнения от руки.
// Запуск: npx tsx scripts/blank-planner.ts [год] [путь.pdf]
import { writeFileSync } from 'node:fs';
import type { Content } from 'pdfmake/interfaces';
import { DARK, GOLD, INK, pageBackground, renderDoc, sealImage } from '../api/_lib/pdf.ts';

const YEAR = Number(process.argv[2] || 2027);
const OUT = process.argv[3] || `Planer-${YEAR}-dlya-zapolneniya.pdf`;
const W = 495;
const LIGHT = '#c9b48a';
const MONTHS = ['Январь', 'Февраль', 'Март', 'Апрель', 'Май', 'Июнь', 'Июль', 'Август', 'Сентябрь', 'Октябрь', 'Ноябрь', 'Декабрь'];

const h1 = (text: string, extra: Record<string, unknown> = {}): Content => ({ text, font: 'Cormorant', bold: true, fontSize: 28, color: DARK, ...extra }) as Content;
const h2 = (text: string): Content => ({ text, font: 'Cormorant', bold: true, fontSize: 16, color: GOLD, margin: [0, 10, 0, 4] });
const label = (text: string, m: [number, number, number, number] = [0, 10, 0, 2]): Content => ({ text: text.toUpperCase(), fontSize: 7.5, color: GOLD, characterSpacing: 1.3, margin: m });
const para = (text: string, extra: Record<string, unknown> = {}): Content => ({ text, fontSize: 10, lineHeight: 1.35, color: INK, ...extra }) as Content;
const hint = (text: string): Content => para(text, { color: GOLD, fontSize: 9 });
const rule = (): Content => ({ canvas: [{ type: 'line', x1: 0, y1: 0, x2: W, y2: 0, lineWidth: 0.6, lineColor: GOLD }], margin: [0, 6, 0, 4] });
const lines = (n: number, gap = 20, width = W): Content => ({
  canvas: Array.from({ length: n }, (_, i) => ({ type: 'line' as const, x1: 0, y1: gap * (i + 1), x2: width, y2: gap * (i + 1), lineWidth: 0.4, lineColor: LIGHT })),
  margin: [0, 0, 0, 4],
});
const box = (title: string, body: Content[]): Content => ({
  table: { widths: ['*'], body: [[{ stack: [label(title, [0, 6, 0, 2]), ...body], margin: [10, 0, 10, 6], fillColor: '#fbf6ea' }]] },
  layout: { hLineColor: () => GOLD, vLineColor: () => GOLD, hLineWidth: () => 0.6, vLineWidth: () => 0.6 },
  margin: [0, 4, 0, 4],
});
const checkLine = (width = W): Content => ({
  columns: [
    { width: 14, canvas: [{ type: 'rect', x: 0, y: 8, w: 9, h: 9, lineWidth: 0.8, lineColor: GOLD }] },
    { width: '*', canvas: [{ type: 'line', x1: 0, y1: 17, x2: width - 14, y2: 17, lineWidth: 0.4, lineColor: LIGHT }] },
  ],
  margin: [0, 0, 0, 3],
});
const labeledLine = (lab: string, width = W, lw = 90): Content => ({
  columns: [
    { width: lw, text: lab, fontSize: 9.5, color: INK, margin: [0, 6, 0, 0] },
    { width: '*', canvas: [{ type: 'line', x1: 0, y1: 18, x2: width - lw, y2: 18, lineWidth: 0.4, lineColor: LIGHT }] },
  ],
  margin: [0, 0, 0, 2],
});

function habitTracker(): Content {
  const days = Array.from({ length: 31 }, (_, i) => ({ text: String(i + 1), fontSize: 6, color: GOLD, alignment: 'center' as const }));
  const empty = () => Array.from({ length: 31 }, () => ({ text: ' ', fontSize: 8 }));
  return {
    table: { widths: [80, ...Array(31).fill('*')], body: [[{ text: 'Привычка', fontSize: 7, color: GOLD }, ...days], ...[0, 1, 2].map(() => [{ text: ' ', fontSize: 10 }, ...empty()])] },
    layout: { hLineColor: () => LIGHT, vLineColor: () => LIGHT, hLineWidth: () => 0.4, vLineWidth: () => 0.4, paddingLeft: () => 1, paddingRight: () => 1 },
    margin: [0, 2, 0, 6],
  };
}

/** Ряд квадратиков-галочек с подписями (символа ☐ нет в шрифте — рисуем). */
const ticks = (nums: number[]): Content => ({
  columns: nums.map((n) => ({
    width: 34,
    columns: [
      { width: 13, canvas: [{ type: 'rect', x: 0, y: 2, w: 9, h: 9, lineWidth: 0.8, lineColor: GOLD }] },
      { width: '*', text: String(n), fontSize: 11, color: INK },
    ],
  })),
  margin: [0, 2, 0, 2],
});

function matrixGrid(): Content {
  const cell = (n: number) => ({ stack: [{ text: ' ', fontSize: 22 }, { text: String(n), fontSize: 8, color: GOLD, alignment: 'right' as const }], margin: [4, 4, 4, 2] });
  return {
    table: { widths: [80, 80, 80], body: [[cell(3), cell(6), cell(9)], [cell(2), cell(5), cell(8)], [cell(1), cell(4), cell(7)]] },
    layout: { hLineColor: () => GOLD, vLineColor: () => GOLD, hLineWidth: () => 0.8, vLineWidth: () => 0.8 },
  };
}

const c: Content[] = [];

// 1. Обложка
c.push(
  { image: 'seal', width: 190, alignment: 'center', margin: [0, 50, 0, 24] },
  { text: 'КОД СУДЬБЫ', font: 'Cormorant', bold: true, fontSize: 14, color: GOLD, alignment: 'center', characterSpacing: 5 },
  h1(`Маршрут к цели · ${YEAR}`, { alignment: 'center', fontSize: 34, margin: [0, 6, 0, 30] }),
  { columns: [{ width: '*', text: '' }, { width: 300, stack: [labeledLine('Имя', 300, 70), labeledLine('Дата рождения', 300, 110)] }, { width: '*', text: '' }] },
  { text: '«Капитан без проложенного курса никогда не приходит в свою гавань».', fontSize: 9.5, italics: true, color: GOLD, alignment: 'center', margin: [0, 70, 0, 0] },
);

// 2. Как пользоваться
c.push(
  h1('Как пользоваться планером', { pageBreak: 'before' }),
  rule(),
  ...[
    ['1. Пункт назначения', 'Запишите главную цель по 4 вопросам. Цель, записанная с датой, работает — «написано пером…».'],
    ['2. Ваш код', 'Впишите цифры своей даты рождения в матрицу и отметьте, чего не хватает. Это подскажет, какие привычки нарабатывать.'],
    ['3. Карта маршрута', 'Планируйте от конца: сначала результат к 31 декабря, потом что должно быть к концу ноября, октября… и так до января. Это обратное планирование.'],
    ['4. Шторма', 'Заранее запишите 5 главных препятствий и что вы сделаете, когда они появятся: «Если…, то я…».'],
    ['5. Месяцы', 'В начале месяца — веха и 3–5 действий. Каждое воскресенье — 20 минут: отметить сделанное и вписать задачи на неделю. В конце месяца — итоги.'],
    ['6. Привычки', 'Выберите 2–3 привычки (например: записывать цели, спорт, одно действие к цели в день) и отмечайте их каждый вечер.'],
  ].flatMap(([t, d]) => [h2(t), para(d)]),
  box('Ритуал капитана · каждое воскресенье, 20 минут', [
    para('1. Отметить, что сделано за неделю.   2. Сверить результат с вехой месяца.   3. Выбрать 3 главных действия на следующую неделю.   4. Вписать их в календарь с конкретным временем.   5. Поблагодарить себя за прогресс.'),
  ]),
);

// 3. Пункт назначения
c.push(
  h1('Пункт назначения', { pageBreak: 'before' }),
  hint('Главная цель года — по 4 вопросам Алексея Капустина.'),
  rule(),
  label('1. Что я хочу?'),
  lines(2),
  label(`2. Когда? (точная дата: __ . __ . ${YEAR})`),
  lines(1),
  label('3. Для чего мне это?'),
  lines(2),
  label('4. Чтобы что?'),
  lines(2),
  label(`Как я пойму, что цель достигнута (число)`),
  lines(1),
  label(`Картина 31 декабря ${YEAR} — как я живу, когда цель достигнута`),
  lines(3),
  label('Ещё цели года (по тем же 4 вопросам)'),
  lines(3),
  box('Обязательство', [
    para('Я, ____________________________, беру на себя обязательство идти по этому маршруту каждую неделю, даже когда трудно.'),
    { columns: [para('Подпись: ______________________'), para(`Дата: ____ . ____ . ${YEAR}`)], margin: [0, 10, 0, 0] },
  ]),
);

// 4. Мой код
c.push(
  h1('Мой код', { pageBreak: 'before' }),
  hint('Выпишите все цифры даты рождения (нули не считаются) и впишите каждую в свою клетку столько раз, сколько она встречается.'),
  rule(),
  {
    columns: [
      { width: 'auto', stack: [matrixGrid()] },
      {
        width: '*',
        margin: [16, 0, 0, 0],
        stack: [
          label('Значение цифр', [0, 0, 0, 4]),
          para('1 — «Я», стратегия   2 — понимание желаний   3 — анализ, знания   4 — цели, планирование   5 — общение   6 — доведение до результата   7 — энергия   8 — труд, детали   9 — действие', { fontSize: 9 }),
          label('Линия денег 1-4-7 (нижний ряд)'),
          ticks([1, 4, 7]),
          label('Линия миллионера 7-8-9 + 1-4'),
          ticks([7, 8, 9, 1, 4]),
        ],
      },
    ],
  },
  label('Каких цифр мне не хватает'),
  lines(1),
  label('Что я буду делать, чтобы их наработать'),
  {
    columns: [
      { stack: ['Нет 4 — цели по 4 вопросам', 'Нет 7 — спорт, движение', 'Нет 9 — одно действие к цели в день', 'Нет 8 — бюджет, «15 минут порядка»', 'Нет 5 — новые контакты каждую неделю'].map((t) => hint(t)) },
      { stack: ['Нет 6 — доводить дела до конца', 'Нет 1 — решения на бумаге со сроком', 'Нет 3 — учиться и объяснять другим', 'Нет 2 — режим сна, 3 главные задачи в день'].map((t) => hint(t)) },
    ],
    columnGap: 16,
    margin: [0, 0, 0, 4],
  },
  lines(4),
);

// 5. Карта маршрута
c.push(
  h1('Карта маршрута', { pageBreak: 'before' }),
  hint('Заполняйте снизу вверх: сначала декабрь (цель достигнута), потом ноябрь, октябрь… до января. Отмечайте галочкой каждую достигнутую веху.'),
  rule(),
  {
    table: {
      widths: ['*', '*'],
      body: [
        ['I квартал', 'II квартал'].map((q) => box(q, [lines(2, 16, 215)])),
        ['III квартал', 'IV квартал'].map((q) => box(q, [lines(2, 16, 215)])),
      ],
    },
    layout: 'noBorders',
  },
  {
    table: {
      widths: [14, 70, '*'],
      body: MONTHS.map((m) => [
        { canvas: [{ type: 'rect', x: 0, y: 4, w: 9, h: 9, lineWidth: 0.8, lineColor: GOLD }] },
        { text: m, font: 'Cormorant', bold: true, fontSize: 12.5, color: DARK, margin: [0, 2, 0, 0] },
        { text: ' ', fontSize: 12 },
      ]),
    },
    layout: { hLineColor: () => LIGHT, vLineWidth: () => 0, hLineWidth: (i: number) => (i === 0 ? 0 : 0.4), paddingTop: () => 3, paddingBottom: () => 3 },
    margin: [0, 6, 0, 0],
  },
);

// 6. Шторма на пути
c.push(h1('Шторма на пути', { pageBreak: 'before' }), hint('Препятствие случится — вопрос, что вы сделаете. Запишите заранее.'), rule());
for (let i = 1; i <= 5; i++) {
  c.push(box(`Препятствие ${i}`, [labeledLine('Если', W - 24, 40), labeledLine('то я', W - 24, 40)]));
}
c.push(h2('Мои привычки года'), hint('2–3 привычки, которые приближают к цели. Их же отмечайте в трекере каждого месяца.'), lines(3));

// 7–18. Месяцы
MONTHS.forEach((m) => {
  c.push(
    { columns: [h1(m), { width: 'auto', text: String(YEAR), font: 'Lora', bold: true, fontSize: 18, color: GOLD, alignment: 'right', margin: [0, 8, 0, 0] }], pageBreak: 'before' },
    rule(),
    label('Веха — результат к концу месяца'),
    lines(1),
    label('Ключевые действия'),
    ...[1, 2, 3, 4, 5].map(() => checkLine()),
    { columns: [{ stack: [label('Измеряю'), lines(1, 18, 230)] }, { stack: [label('Главный фокус месяца'), lines(1, 18, 230)] }], columnGap: 20 },
    label('Задачи по неделям'),
    ...[1, 2, 3, 4, 5].map((w) => ({ columns: [{ width: 60, text: `Неделя ${w}`, fontSize: 9, color: GOLD, margin: [0, 6, 0, 0] }, { width: '*', stack: [lines(1, 16, W - 60)] }] }) as Content),
    label('Трекер привычек'),
    habitTracker(),
    box('Итоги месяца', [
      para('Что получилось:', { fontSize: 9, color: GOLD }),
      lines(1, 16, W - 24),
      para('Что мешало и что я изменю:', { fontSize: 9, color: GOLD }),
      lines(1, 16, W - 24),
      para('Прогресс к цели:  ____ %', { fontSize: 9.5 }),
    ]),
  );
});

// 19. Итоги года
c.push(
  h1('Итоги года', { pageBreak: 'before' }),
  rule(),
  label('Чего я достиг'),
  lines(4),
  label('Чему я научился'),
  lines(3),
  label('Кем я стал'),
  lines(3),
  label(`Моя цель на ${YEAR + 1}`),
  lines(3),
  { text: 'Поздравляем — вы прошли свой маршрут.', font: 'Cormorant', bold: true, fontSize: 18, color: GOLD, alignment: 'center', margin: [0, 24, 0, 0] },
);

renderDoc({
  pageSize: 'A4',
  pageMargins: [50, 50, 50, 56],
  info: { title: `Маршрут к цели ${YEAR}`, author: 'Код судьбы' },
  defaultStyle: { font: 'Lora', fontSize: 10 },
  images: { seal: sealImage },
  background: pageBackground,
  footer: (page: number, pages: number) => ({ text: `Код судьбы · Маршрут к цели ${YEAR} · ${page} / ${pages}`, fontSize: 7.5, color: GOLD, alignment: 'center', margin: [0, 22, 0, 0] }),
  content: c,
}).then((b) => {
  writeFileSync(OUT, b);
  console.log(OUT, b.length);
});
