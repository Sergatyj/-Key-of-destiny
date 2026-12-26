// PDF разбора совместимости пары (пергамент + золото).
import type { Content, TDocumentDefinitions } from 'pdfmake/interfaces';
import { TONE_TEXT, type Compat, type PairTone } from '../../shared/compat.js';
import { formatDateRu } from '../../shared/suicai.js';
import { tables } from '../../shared/tables.js';
import { pdfLang, quote, setPdfLang } from './i18n.js';
import { DARK, GOLD, INK, pageBackground, renderDoc, sealFor } from './pdf.js';

const TONE_COLOR: Record<PairTone, string> = { harmony: '#4f7a3a', mirror: '#6a5a9a', good: '#7a8a2a', work: '#9a7328', tension: '#a5532f' };

export function buildCompatDoc(c: Compat): TDocumentDefinitions {
  setPdfLang(c.lang);
  const lang = pdfLang();
  const L = (ru: string, uk: string, pl: string) => (lang === 'uk' ? uk : lang === 'pl' ? pl : ru);
  const T = tables(lang);
  const TT = TONE_TEXT[lang];
  const k = c.calc;

  const person = (name: string, p: typeof k.a): Content => ({
    stack: [
      { text: name, font: 'Cormorant', bold: true, fontSize: 18, color: DARK, alignment: 'center' },
      { text: formatDateRu(p.birthDate), fontSize: 9, color: INK, alignment: 'center', margin: [0, 0, 0, 4] },
      { text: `${L('Сознание', 'Свідомість', 'Świadomość')} ${p.consciousness} · ${T.CONSCIOUSNESS[p.consciousness].title}`, fontSize: 9, color: GOLD, alignment: 'center' },
      { text: `${L('Миссия', 'Місія', 'Misja')} ${p.mission} · ${T.MISSION[p.mission].title}`, fontSize: 9, color: GOLD, alignment: 'center' },
    ],
  });

  const badge = (label: string, tone: PairTone): Content => ({
    stack: [
      { text: label.toUpperCase(), fontSize: 7, color: INK, alignment: 'center', characterSpacing: 1 },
      { text: TT[tone].title, font: 'Cormorant', bold: true, fontSize: 15, color: TONE_COLOR[tone], alignment: 'center' },
    ],
  });

  const content: Content[] = [
    { image: 'seal', width: 100, alignment: 'center', margin: [0, 0, 0, 8] },
    { text: L('КОД СУДЬБЫ · СОВМЕСТИМОСТЬ', 'КОД ДОЛІ · СУМІСНІСТЬ', 'KOD PRZEZNACZENIA · DOPASOWANIE'), font: 'Cormorant', bold: true, fontSize: 12, color: GOLD, alignment: 'center', characterSpacing: 3 },
    { text: c.title, font: 'Cormorant', bold: true, fontSize: 24, color: DARK, alignment: 'center', margin: [0, 4, 0, 12] },
    {
      columns: [
        person(c.input.nameA, k.a),
        {
          width: 120,
          stack: [
            { text: `${k.score}%`, font: 'Lora', bold: true, fontSize: 34, color: GOLD, alignment: 'center' },
            { text: L('совместимость', 'сумісність', 'dopasowanie'), fontSize: 8, color: INK, alignment: 'center', characterSpacing: 1 },
          ],
        },
        person(c.input.nameB, k.b),
      ],
      margin: [0, 0, 0, 12],
    },
    {
      columns: [badge(L('Характеры', 'Характери', 'Charaktery'), k.consciousness), badge(L('Жизненные пути', 'Життєві шляхи', 'Drogi życiowe'), k.mission), badge(L('Годы цикла', 'Роки циклу', 'Lata cyklu'), k.periods[0].tone)],
      margin: [0, 0, 0, 10],
    },
    { text: c.intro, fontSize: 10.5, lineHeight: 1.4, color: INK, alignment: 'justify', margin: [0, 0, 0, 4] },
  ];

  const h = (text: string): Content => ({
    stack: [
      { canvas: [{ type: 'line', x1: 0, y1: 0, x2: 495, y2: 0, lineWidth: 0.6, lineColor: GOLD }], margin: [0, 12, 0, 8] },
      { text: [{ text: '◆  ', color: GOLD }, { text }], font: 'Cormorant', bold: true, fontSize: 17, color: DARK, margin: [0, 0, 0, 6] },
    ],
    unbreakable: true,
  });

  c.sections.forEach((s) => {
    content.push(h(s.title));
    s.paragraphs.forEach((p) => content.push({ text: p, fontSize: 10.5, lineHeight: 1.4, color: INK, alignment: 'justify', margin: [0, 0, 0, 6] }));
    if (s.bullets?.length) content.push({ ul: s.bullets, fontSize: 10.5, lineHeight: 1.3, color: INK, markerColor: GOLD, margin: [6, 0, 0, 6] } as Content);
  });

  content.push(h(L(`${k.targetYear} год по сезонам`, `${k.targetYear} рік за сезонами`, `${k.targetYear} rok według pór roku`)));
  content.push({
    table: {
      widths: [70, '*'],
      body: c.seasons.map((s) => [
        { text: s.season, font: 'Cormorant', bold: true, fontSize: 13, color: GOLD },
        { text: s.text, fontSize: 10, lineHeight: 1.3, color: INK },
      ]),
    },
    layout: { hLineColor: () => '#c9b48a', vLineWidth: () => 0, hLineWidth: (i: number) => (i === 0 ? 0 : 0.4), paddingTop: () => 5, paddingBottom: () => 5 },
  });

  content.push(h(L('Периоды вашей пары: 9 лет вперёд', 'Періоди вашої пари: 9 років уперед', 'Okresy Waszego związku: 9 lat naprzód')));
  content.push({
    text: L(
      'Зелёный — гармоничный период, золотой — рабочий, терракотовый — время для внимания и бережности друг к другу.',
      'Зелений — гармонійний період, золотий — робочий, теракотовий — час для уваги й дбайливості одне до одного.', 'Zielony — okres harmonii, złoty — okres pracy nad związkiem, terakotowy — czas uważności i wzajemnej troski.',
    ),
    fontSize: 8.5,
    color: GOLD,
    margin: [0, 0, 0, 6],
  });
  c.periods.forEach((p, i) => {
    const tone = k.periods[i]?.tone ?? 'work';
    content.push({
      table: {
        widths: [46, '*'],
        body: [
          [
            {
              stack: [
                { text: String(p.year), font: 'Lora', bold: true, fontSize: 13, color: TONE_COLOR[tone] },
                { text: TT[tone].title, fontSize: 7, color: TONE_COLOR[tone] },
              ],
            },
            {
              stack: [
                { text: p.title, font: 'Cormorant', bold: true, fontSize: 13.5, color: DARK },
                { text: p.text, fontSize: 9.8, lineHeight: 1.3, color: INK, margin: [0, 2, 0, 2] },
                { text: [{ text: `${L('Совет', 'Порада', 'Rada')}: `, bold: true, color: GOLD }, { text: p.advice }], fontSize: 9.5, color: INK, lineHeight: 1.25 },
              ],
            },
          ],
        ],
      },
      layout: {
        hLineWidth: () => 0,
        vLineWidth: (j: number) => (j === 0 ? 3 : 0),
        vLineColor: () => TONE_COLOR[tone],
        paddingLeft: (j: number) => (j === 0 ? 8 : 6),
        paddingTop: () => 4,
        paddingBottom: () => 4,
      },
      margin: [0, 0, 0, 6],
      unbreakable: true,
    } as Content);
  });

  content.push({
    unbreakable: true,
    stack: [
      { canvas: [{ type: 'line', x1: 140, y1: 0, x2: 355, y2: 0, lineWidth: 0.6, lineColor: GOLD }], margin: [0, 14, 0, 10] },
      { text: quote(c.affirmation), font: 'Cormorant', bold: true, italics: true, fontSize: 18, color: GOLD, alignment: 'center', margin: [20, 0, 20, 8] },
      {
        text: L('Разбор носит информационно-развлекательный характер и не заменяет консультацию специалиста.', 'Розбір має інформаційно-розважальний характер і не замінює консультацію фахівця.', 'Analiza ma charakter informacyjno-rozrywkowy i nie zastępuje konsultacji ze specjalistą.'),
        fontSize: 7.5,
        color: '#8c7b62',
        alignment: 'center',
        margin: [0, 8, 0, 0],
      },
    ],
  });

  return {
    pageSize: 'A4',
    pageMargins: [50, 56, 50, 56],
    info: { title: c.title, author: L('Код судьбы', 'Код долі', 'Kod przeznaczenia'), subject: L('Совместимость пары', 'Сумісність пари', 'Dopasowanie pary') },
    defaultStyle: { font: 'Lora', fontSize: 10.5 },
    images: { seal: sealFor() },
    background: pageBackground,
    footer: (page: number, pages: number) => ({
      text: `${L('Код судьбы · Совместимость', 'Код долі · Сумісність', 'Kod przeznaczenia · Dopasowanie')} · ${page} / ${pages}`,
      fontSize: 7.5,
      color: GOLD,
      alignment: 'center',
      margin: [0, 22, 0, 0],
    }),
    content,
  };
}

export const renderCompatPdf = (c: Compat) => renderDoc(buildCompatDoc(c));
export const compatFileName = (c: Compat) => `${c.lang === 'pl' ? 'Dopasowanie' : 'Sovmestimost'}-${c.calc.targetYear}.pdf`;
