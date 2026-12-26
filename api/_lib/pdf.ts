// Красивый PDF-отчёт в стиле печати «Код судьбы» (пергамент + золото).
import { createRequire } from 'node:module';
import type { Content, TDocumentDefinitions } from 'pdfmake/interfaces';
import type { Report } from '../../shared/report.js';
import { formatDateRu } from '../../shared/suicai.js';
import { tables } from '../../shared/tables.js';
import { pdfLang, quote, setPdfLang, t } from './i18n.js';
import * as A from './assets.js';

const require = createRequire(import.meta.url);
const PdfPrinter = require('pdfmake/src/printer');

const buf = (b64: string) => Buffer.from(b64, 'base64');

let printer: any;
function getPrinter() {
  if (!printer) {
    printer = new PdfPrinter({
      Cormorant: { normal: buf(A.CormorantSemiBold), bold: buf(A.CormorantBold), italics: buf(A.CormorantSemiBold), bolditalics: buf(A.CormorantBold) },
      Lora: { normal: buf(A.LoraRegular), bold: buf(A.LoraSemiBold), italics: buf(A.LoraItalic), bolditalics: buf(A.LoraSemiBold) },
    });
  }
  return printer;
}

export const GOLD = '#9a7328';
export const DARK = '#2b2116';
export const INK = '#3d3123';
export const PAPER = '#f7f0e1';

function medallion(value: number, label: string, sub: string): Content {
  return {
    stack: [
      { text: String(value), font: 'Lora', bold: true, fontSize: 30, color: GOLD, alignment: 'center' },
      { text: label.toUpperCase(), fontSize: 7.5, color: INK, alignment: 'center', characterSpacing: 1.2, margin: [0, 2, 0, 2] },
      { text: sub, font: 'Cormorant', fontSize: 12, color: DARK, alignment: 'center' },
    ],
  };
}

function matrix(r: Report): Content {
  // Классическая раскладка цифр: столбцы 1-2-3 / 4-5-6 / 7-8-9
  const cell = (d: number): Content => {
    const n = r.calc.counts[d];
    return {
      stack: [
        { text: n ? String(d).repeat(n) : '—', font: 'Lora', bold: true, fontSize: n > 3 ? 14 : 18, color: n ? DARK : '#b8a888', alignment: 'center' },
        { text: `${t('цифра')} ${d}`, fontSize: 7, color: GOLD, alignment: 'center' },
      ],
      margin: [0, 8, 0, 6],
    };
  };
  return {
    table: {
      widths: [70, 70, 70],
      body: [
        [cell(1), cell(4), cell(7)],
        [cell(2), cell(5), cell(8)],
        [cell(3), cell(6), cell(9)],
      ],
    },
    layout: {
      hLineColor: () => GOLD,
      vLineColor: () => GOLD,
      hLineWidth: () => 0.7,
      vLineWidth: () => 0.7,
    },
  };
}

/** Абзацы и список раздела. */
export function sectionBody(s: { paragraphs: string[]; bullets?: string[] }): Content[] {
  const out: Content[] = s.paragraphs.map((p) => ({ text: p, fontSize: 10.5, lineHeight: 1.4, color: INK, alignment: 'justify', margin: [0, 0, 0, 6] }));
  if (s.bullets?.length) {
    out.push({ ul: s.bullets.map((b) => ({ text: b, margin: [0, 0, 0, 3] })), fontSize: 10.5, lineHeight: 1.3, color: INK, markerColor: GOLD, margin: [6, 0, 0, 6] } as Content);
  }
  return out;
}

export function buildDoc(r: Report): TDocumentDefinitions {
  setPdfLang(r.lang);
  const { CONSCIOUSNESS, MISSION, PERSONAL_YEAR } = tables(pdfLang());
  const c = CONSCIOUSNESS[r.calc.consciousness];
  const m = MISSION[r.calc.mission];
  const y = PERSONAL_YEAR[r.calc.personalYear];
  const content: Content[] = [
    { image: 'seal', width: 120, alignment: 'center', margin: [0, 0, 0, 10] },
    { text: t('КОД СУДЬБЫ'), font: 'Cormorant', bold: true, fontSize: 13, color: GOLD, alignment: 'center', characterSpacing: 4 },
    { text: r.title, font: 'Cormorant', bold: true, fontSize: 26, color: DARK, alignment: 'center', margin: [0, 4, 0, 2] },
    {
      text: `${r.kind === 'child' ? t('Разбор для ребёнка') : t('Персональный разбор')} ${t('по методике Сюцай · дата рождения')} ${formatDateRu(r.calc.birthDate)}`,
      fontSize: 9.5,
      color: INK,
      alignment: 'center',
      margin: [0, 0, 0, 14],
    },
    {
      columns: [
        medallion(r.calc.consciousness, t('Число сознания'), c.title),
        medallion(r.calc.mission, t('Число миссии'), m.title),
        medallion(r.calc.personalYear, `${t('Год')} ${r.calc.targetYear}`, y.title),
      ],
      margin: [0, 0, 0, 14],
    },
    {
      columns: [
        { width: 'auto', stack: [{ text: t('Матрица даты'), font: 'Cormorant', bold: true, fontSize: 14, color: GOLD, margin: [0, 0, 0, 6] }, matrix(r)] },
        {
          width: '*',
          margin: [18, 22, 0, 0],
          stack: [
            { text: r.intro, fontSize: 10.5, lineHeight: 1.35, color: INK, alignment: 'justify' },
            { text: `${t('Цифры даты')}: ${r.calc.digits.join(' ')}`, fontSize: 9, color: GOLD, margin: [0, 10, 0, 0] },
            r.calc.missing.length
              ? { text: `${t('Цифры, которые стоит «добрать»')}: ${r.calc.missing.join(', ')}`, fontSize: 9, color: GOLD, margin: [0, 2, 0, 0] }
              : { text: t('В матрице есть все цифры от 1 до 9'), fontSize: 9, color: GOLD, margin: [0, 2, 0, 0] },
          ],
        },
      ],
      margin: [0, 0, 0, 8],
    },
  ];

  r.sections.forEach((s) => {
    const [first, ...rest] = sectionBody(s);
    // Заголовок и первый абзац — одним блоком, чтобы заголовок не оставался внизу страницы без текста.
    content.push({
      stack: [
        { canvas: [{ type: 'line', x1: 0, y1: 0, x2: 495, y2: 0, lineWidth: 0.6, lineColor: GOLD }], margin: [0, 14, 0, 8] },
        { text: [{ text: '◆  ', color: GOLD }, { text: s.title }], font: 'Cormorant', bold: true, fontSize: 17, color: DARK, margin: [0, 0, 0, 6] },
        ...(first ? [first] : []),
      ],
      unbreakable: true,
    });
    content.push(...rest);
  });

  content.push(
    { canvas: [{ type: 'line', x1: 140, y1: 0, x2: 355, y2: 0, lineWidth: 0.6, lineColor: GOLD }], margin: [0, 18, 0, 12] },
    {
      unbreakable: true,
      stack: [
        { text: quote(r.affirmation), font: 'Cormorant', bold: true, fontSize: 18, italics: true, color: GOLD, alignment: 'center', margin: [20, 0, 20, 8] },
        { text: t('Разбор носит информационно-развлекательный характер и не заменяет консультацию специалиста.'), fontSize: 7.5, color: '#8c7b62', alignment: 'center', margin: [0, 10, 0, 0] },
      ],
    },
  );

  return {
    pageSize: 'A4',
    pageMargins: [50, 56, 50, 56],
    info: { title: r.title, author: t('Код судьбы'), subject: t('Разбор по методике Сюцай') },
    defaultStyle: { font: 'Lora', fontSize: 10.5 },
    images: { seal: sealFor() },
    background: (_page: number, size: any) => ({
      canvas: [
        { type: 'rect', x: 0, y: 0, w: size.width, h: size.height, color: PAPER },
        { type: 'rect', x: 18, y: 18, w: size.width - 36, h: size.height - 36, lineWidth: 1.6, lineColor: GOLD },
        { type: 'rect', x: 24, y: 24, w: size.width - 48, h: size.height - 48, lineWidth: 0.5, lineColor: GOLD },
      ],
    }),
    footer: (page: number, pages: number) => ({
      text: `${t('Код судьбы')} · Prediction & Destiny · ${page} / ${pages}`,
      fontSize: 7.5,
      color: GOLD,
      alignment: 'center',
      margin: [0, 22, 0, 0],
    }),
    content,
  };
}

export const pageBackground = (_page: number, size: any): any => ({
  canvas: [
    { type: 'rect', x: 0, y: 0, w: size.width, h: size.height, color: PAPER },
    { type: 'rect', x: 18, y: 18, w: size.width - 36, h: size.height - 36, lineWidth: 1.6, lineColor: GOLD },
    { type: 'rect', x: 24, y: 24, w: size.width - 48, h: size.height - 48, lineWidth: 0.5, lineColor: GOLD },
  ],
});

export const sealImage = `data:image/png;base64,${A.Seal}`;
/** Печать на языке документа (вызывать после setPdfLang). */
export const sealFor = () => (pdfLang() === 'pl' ? `data:image/png;base64,${A.SealPl}` : sealImage);

export function renderPdf(r: Report): Promise<Buffer> {
  return renderDoc(buildDoc(r));
}

export function renderDoc(def: TDocumentDefinitions): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    const doc = getPrinter().createPdfKitDocument(def);
    const chunks: Buffer[] = [];
    doc.on('data', (c: Buffer) => chunks.push(c));
    doc.on('end', () => resolve(Buffer.concat(chunks)));
    doc.on('error', reject);
    doc.end();
  });
}

export { pdfFileName } from '../../shared/report.js';
