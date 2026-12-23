// Фоновые иллюстрации для страниц месяцев планера: векторная золотая графика (унисекс),
// мотив в правом верхнем углу + пейзажная полоса внизу. Размер — страница A4 (595×842 pt).

const PW = 595;
const PH = 842;
const C = '#a8843f'; // золото, как в планере

function rng(seed: number) {
  let s = seed;
  return () => (s = (s * 16807) % 2147483647) / 2147483647;
}
const f = (n: number) => n.toFixed(1);

// ── примитивы ──
const hills = (y: number, amp: number, seed: number, op: number, waves = 3) => {
  const r = rng(seed);
  let d = `M0 ${f(y)}`;
  const step = PW / waves;
  for (let i = 0; i < waves; i++) {
    const x0 = i * step;
    d += ` C${f(x0 + step * 0.3)} ${f(y - amp * (0.6 + r() * 0.6))} ${f(x0 + step * 0.7)} ${f(y - amp * (0.6 + r() * 0.6))} ${f(x0 + step)} ${f(y + (r() - 0.5) * amp * 0.5)}`;
  }
  d += ` L${PW} ${PH} L0 ${PH} Z`;
  return `<path d="${d}" fill="${C}" fill-opacity="${op}" stroke="${C}" stroke-opacity="${op * 2.2}" stroke-width="0.8"/>`;
};
const fir = (x: number, y: number, h: number, op = 0.22, snow = false) => {
  const w = h * 0.42;
  let s = `<line x1="${f(x)}" y1="${f(y)}" x2="${f(x)}" y2="${f(y - h * 0.12)}" stroke="${C}" stroke-opacity="${op * 2}" stroke-width="1.2"/>`;
  for (let k = 0; k < 3; k++) {
    const top = y - h * (0.35 + k * 0.28) - h * 0.1;
    const base = y - h * 0.1 - k * h * 0.26;
    const ww = w * (1 - k * 0.26);
    s += `<path d="M${f(x - ww)} ${f(base)} L${f(x)} ${f(top)} L${f(x + ww)} ${f(base)} Z" fill="${C}" fill-opacity="${op}" stroke="${C}" stroke-opacity="${op * 2}" stroke-width="0.8"/>`;
    if (snow) s += `<path d="M${f(x - ww * 0.55)} ${f(base - (base - top) * 0.25)} Q${f(x)} ${f(base - (base - top) * 0.4)} ${f(x + ww * 0.55)} ${f(base - (base - top) * 0.25)}" fill="none" stroke="#ffffff" stroke-opacity="0.9" stroke-width="1.6"/>`;
  }
  return s;
};
const bareTree = (x: number, y: number, h: number, seed: number, op = 0.4) => {
  const r = rng(seed);
  let s = '';
  const br = (x1: number, y1: number, len: number, ang: number, depth: number) => {
    const x2 = x1 + Math.cos(ang) * len;
    const y2 = y1 - Math.sin(ang) * len;
    s += `<line x1="${f(x1)}" y1="${f(y1)}" x2="${f(x2)}" y2="${f(y2)}" stroke="${C}" stroke-opacity="${op}" stroke-width="${f(Math.max(0.4, depth * 0.55))}" stroke-linecap="round"/>`;
    if (depth > 0) {
      br(x2, y2, len * (0.68 + r() * 0.1), ang + 0.35 + r() * 0.25, depth - 1);
      br(x2, y2, len * (0.68 + r() * 0.1), ang - 0.35 - r() * 0.25, depth - 1);
    }
  };
  br(x, y, h * 0.34, Math.PI / 2, 5);
  return s;
};
const leafTree = (x: number, y: number, h: number, op = 0.18) =>
  `<line x1="${f(x)}" y1="${f(y)}" x2="${f(x)}" y2="${f(y - h * 0.45)}" stroke="${C}" stroke-opacity="${op * 2.2}" stroke-width="1.4"/>` +
  `<ellipse cx="${f(x)}" cy="${f(y - h * 0.62)}" rx="${f(h * 0.3)}" ry="${f(h * 0.36)}" fill="${C}" fill-opacity="${op}" stroke="${C}" stroke-opacity="${op * 2.2}" stroke-width="0.8"/>`;
const leaf = (x: number, y: number, len: number, ang: number, op = 0.35) => {
  const dx = Math.cos(ang), dy = -Math.sin(ang);
  const nx = -dy, ny = dx;
  const x2 = x + dx * len, y2 = y + dy * len;
  const w = len * 0.32;
  const mx = x + dx * len * 0.5, my = y + dy * len * 0.5;
  return `<path d="M${f(x)} ${f(y)} Q${f(mx + nx * w)} ${f(my + ny * w)} ${f(x2)} ${f(y2)} Q${f(mx - nx * w)} ${f(my - ny * w)} ${f(x)} ${f(y)} Z" fill="${C}" fill-opacity="${op * 0.45}" stroke="${C}" stroke-opacity="${op}" stroke-width="0.8"/>` +
    `<line x1="${f(x)}" y1="${f(y)}" x2="${f(x2)}" y2="${f(y2)}" stroke="${C}" stroke-opacity="${op * 0.8}" stroke-width="0.5"/>`;
};
const flower = (x: number, y: number, r: number, op = 0.4) => {
  let s = '';
  for (let k = 0; k < 5; k++) {
    const a = (k / 5) * Math.PI * 2;
    s += `<circle cx="${f(x + Math.cos(a) * r * 0.62)}" cy="${f(y + Math.sin(a) * r * 0.62)}" r="${f(r * 0.48)}" fill="${C}" fill-opacity="${op * 0.3}" stroke="${C}" stroke-opacity="${op}" stroke-width="0.7"/>`;
  }
  return s + `<circle cx="${f(x)}" cy="${f(y)}" r="${f(r * 0.22)}" fill="${C}" fill-opacity="${op}"/>`;
};
const snowflake = (x: number, y: number, r: number, op = 0.45) => {
  let s = '';
  for (let k = 0; k < 6; k++) {
    const a = (k / 6) * Math.PI * 2;
    const ex = x + Math.cos(a) * r, ey = y + Math.sin(a) * r;
    s += `<line x1="${f(x)}" y1="${f(y)}" x2="${f(ex)}" y2="${f(ey)}" stroke="${C}" stroke-opacity="${op}" stroke-width="0.9" stroke-linecap="round"/>`;
    const mx = x + Math.cos(a) * r * 0.6, my = y + Math.sin(a) * r * 0.6;
    for (const sgn of [-1, 1]) {
      const b = a + sgn * 0.7;
      s += `<line x1="${f(mx)}" y1="${f(my)}" x2="${f(mx + Math.cos(b) * r * 0.3)}" y2="${f(my + Math.sin(b) * r * 0.3)}" stroke="${C}" stroke-opacity="${op}" stroke-width="0.7" stroke-linecap="round"/>`;
    }
  }
  return s;
};
const sun = (x: number, y: number, r: number, op = 0.35, rays = 16) => {
  let s = `<circle cx="${f(x)}" cy="${f(y)}" r="${f(r)}" fill="${C}" fill-opacity="${op * 0.35}" stroke="${C}" stroke-opacity="${op}" stroke-width="1"/>`;
  for (let k = 0; k < rays; k++) {
    const a = (k / rays) * Math.PI * 2;
    const r1 = r * 1.25, r2 = r * (k % 2 ? 1.6 : 1.85);
    s += `<line x1="${f(x + Math.cos(a) * r1)}" y1="${f(y + Math.sin(a) * r1)}" x2="${f(x + Math.cos(a) * r2)}" y2="${f(y + Math.sin(a) * r2)}" stroke="${C}" stroke-opacity="${op}" stroke-width="1" stroke-linecap="round"/>`;
  }
  return s;
};
const moon = (x: number, y: number, r: number, op = 0.4) =>
  `<path d="M${f(x)} ${f(y - r)} A${r} ${r} 0 1 0 ${f(x)} ${f(y + r)} A${f(r * 0.75)} ${r} 0 1 1 ${f(x)} ${f(y - r)} Z" fill="${C}" fill-opacity="${op * 0.4}" stroke="${C}" stroke-opacity="${op}" stroke-width="0.9"/>`;
const star = (x: number, y: number, r: number, op = 0.45) => {
  let d = '';
  for (let k = 0; k < 8; k++) {
    const a = (k / 8) * Math.PI * 2 - Math.PI / 2;
    const rr = k % 2 ? r * 0.35 : r;
    d += `${k ? 'L' : 'M'}${f(x + Math.cos(a) * rr)} ${f(y + Math.sin(a) * rr)} `;
  }
  return `<path d="${d}Z" fill="${C}" fill-opacity="${op * 0.6}" stroke="${C}" stroke-opacity="${op}" stroke-width="0.6"/>`;
};
const bird = (x: number, y: number, s: number, op = 0.45) =>
  `<path d="M${f(x - s)} ${f(y)} Q${f(x - s / 2)} ${f(y - s * 0.6)} ${f(x)} ${f(y)} Q${f(x + s / 2)} ${f(y - s * 0.6)} ${f(x + s)} ${f(y)}" fill="none" stroke="${C}" stroke-opacity="${op}" stroke-width="1" stroke-linecap="round"/>`;
const waves = (y: number, n: number, op: number) => {
  let s = '';
  for (let row = 0; row < n; row++) {
    const yy = y + row * 16;
    let d = `M0 ${f(yy)}`;
    for (let x = 0; x < PW; x += 40) d += ` Q${f(x + 10)} ${f(yy - 6)} ${f(x + 20)} ${f(yy)} T${f(x + 40)} ${f(yy)}`;
    s += `<path d="${d}" fill="none" stroke="${C}" stroke-opacity="${op * (1 - row * 0.12)}" stroke-width="0.9"/>`;
  }
  return s + `<rect x="0" y="${f(y)}" width="${PW}" height="${f(PH - y)}" fill="${C}" fill-opacity="${op * 0.18}"/>`;
};
const boat = (x: number, y: number, s: number, op = 0.4) =>
  `<path d="M${f(x - s)} ${f(y)} L${f(x + s)} ${f(y)} L${f(x + s * 0.7)} ${f(y + s * 0.3)} L${f(x - s * 0.7)} ${f(y + s * 0.3)} Z" fill="${C}" fill-opacity="${op * 0.5}" stroke="${C}" stroke-opacity="${op}" stroke-width="0.9"/>` +
  `<line x1="${f(x)}" y1="${f(y)}" x2="${f(x)}" y2="${f(y - s * 1.5)}" stroke="${C}" stroke-opacity="${op}" stroke-width="1"/>` +
  `<path d="M${f(x + 3)} ${f(y - s * 1.45)} L${f(x + s * 0.8)} ${f(y - s * 0.15)} L${f(x + 3)} ${f(y - s * 0.15)} Z" fill="${C}" fill-opacity="${op * 0.4}" stroke="${C}" stroke-opacity="${op}" stroke-width="0.8"/>` +
  `<path d="M${f(x - 3)} ${f(y - s * 1.2)} L${f(x - s * 0.6)} ${f(y - s * 0.15)} L${f(x - 3)} ${f(y - s * 0.15)} Z" fill="${C}" fill-opacity="${op * 0.3}" stroke="${C}" stroke-opacity="${op}" stroke-width="0.8"/>`;
const wheat = (x: number, y: number, h: number, ang: number, op = 0.4) => {
  const dx = Math.cos(ang), dy = -Math.sin(ang);
  let s = `<line x1="${f(x)}" y1="${f(y)}" x2="${f(x + dx * h)}" y2="${f(y + dy * h)}" stroke="${C}" stroke-opacity="${op}" stroke-width="0.9"/>`;
  for (let k = 0; k < 7; k++) {
    const t = 0.55 + k * 0.065;
    const px = x + dx * h * t, py = y + dy * h * t;
    s += leaf(px, py, h * 0.1, ang + 0.5, op) + leaf(px, py, h * 0.1, ang - 0.5, op);
  }
  return s;
};
const maple = (x: number, y: number, r: number, rot: number, op = 0.38) => {
  const pts: string[] = [];
  const lobes = [1, 0.45, 0.85, 0.4, 0.7, 0.35, 0.7, 0.4, 0.85, 0.45, 1];
  for (let k = 0; k < lobes.length; k++) {
    const a = rot + Math.PI / 2 + (k / (lobes.length - 1) - 0.5) * Math.PI * 1.5;
    pts.push(`${f(x + Math.cos(a) * r * lobes[k])} ${f(y - Math.sin(a) * r * lobes[k])}`);
  }
  return `<path d="M${f(x)} ${f(y)} L${pts.join(' L')} Z" fill="${C}" fill-opacity="${op * 0.45}" stroke="${C}" stroke-opacity="${op}" stroke-width="0.8" stroke-linejoin="round"/>` +
    `<line x1="${f(x)}" y1="${f(y)}" x2="${f(x - Math.cos(rot + Math.PI / 2) * r * 0.5)}" y2="${f(y + Math.sin(rot + Math.PI / 2) * r * 0.5)}" stroke="${C}" stroke-opacity="${op}" stroke-width="0.8"/>`;
};
const acorn = (x: number, y: number, s: number, op = 0.4) =>
  `<ellipse cx="${f(x)}" cy="${f(y + s * 0.35)}" rx="${f(s * 0.42)}" ry="${f(s * 0.55)}" fill="${C}" fill-opacity="${op * 0.35}" stroke="${C}" stroke-opacity="${op}" stroke-width="0.8"/>` +
  `<path d="M${f(x - s * 0.5)} ${f(y)} Q${f(x)} ${f(y - s * 0.55)} ${f(x + s * 0.5)} ${f(y)} Z" fill="${C}" fill-opacity="${op * 0.7}" stroke="${C}" stroke-opacity="${op}" stroke-width="0.8"/>` +
  `<line x1="${f(x)}" y1="${f(y - s * 0.28)}" x2="${f(x + s * 0.12)}" y2="${f(y - s * 0.55)}" stroke="${C}" stroke-opacity="${op}" stroke-width="1"/>`;
// ветка из правого верхнего угла
const branch = (seed: number, decorate: (x: number, y: number, a: number, k: number) => string, len = 230, op = 0.42) => {
  const r = rng(seed);
  const x0 = PW + 8, y0 = 12;
  let s = '';
  const pts: [number, number][] = [];
  let x = x0, y = y0, a = Math.PI + 0.1;
  for (let k = 0; k < 12; k++) {
    const nx = x + Math.cos(a) * (len / 12), ny = y - Math.sin(a) * (len / 12);
    s += `<line x1="${f(x)}" y1="${f(y)}" x2="${f(nx)}" y2="${f(ny)}" stroke="${C}" stroke-opacity="${op}" stroke-width="${f(2.2 - k * 0.14)}" stroke-linecap="round"/>`;
    pts.push([nx, ny]);
    x = nx; y = ny; a += (r() - 0.55) * 0.12;
  }
  pts.forEach(([px, py], k) => { if (k > 0) s += decorate(px, py, a, k); });
  return s;
};

const SCENES: ((r: () => number) => string)[] = [
  // Январь: снежинки, ели в снегу
  (r) => [snowflake(440, 58, 22), snowflake(390, 100, 12), snowflake(478, 112, 9), snowflake(350, 50, 8), snowflake(560, 125, 10), hills(770, 40, 11, 0.07, 2), ...[60, 110, 470, 520, 560].map((x, i) => fir(x, 790 + (i % 2) * 8, 70 + r() * 40, 0.16, true)), hills(800, 22, 12, 0.08, 3)].join(''),
  // Февраль: голая берёза, сугробы
  (_r) => [snowflake(455, 100, 12), snowflake(400, 120, 8), snowflake(556, 130, 8), moon(430, 55, 17, 0.32), hills(780, 30, 21, 0.06, 2), bareTree(520, 800, 150, 5, 0.32), bareTree(70, 805, 110, 9, 0.28), hills(805, 18, 22, 0.09, 3)].join(''),
  // Март: верба, восход
  (_r) => [branch(31, (x, y, a, k) => (k % 2 ? `<ellipse cx="${f(x)}" cy="${f(y + 6)}" rx="3.5" ry="6" fill="${C}" fill-opacity="0.22" stroke="${C}" stroke-opacity="0.45" stroke-width="0.7" transform="rotate(${f(-a * 57 + 180)} ${f(x)} ${f(y + 6)})"/>` : '')), sun(300, 812, 40, 0.25), hills(790, 34, 33, 0.07, 3), hills(815, 16, 34, 0.08, 4)].join(''),
  // Апрель: почки и молодые листья, дождь, птицы
  (r) => [branch(41, (x, y, a, k) => leaf(x, y, 14 + (k % 3) * 3, a + (k % 2 ? 1 : -1) * 0.9)), ...Array.from({ length: 14 }, () => { const x = 380 + r() * 200, y = 170 + r() * 80; return `<line x1="${f(x)}" y1="${f(y)}" x2="${f(x - 4)}" y2="${f(y + 12)}" stroke="${C}" stroke-opacity="0.3" stroke-width="0.8"/>`; }), bird(90, 720, 9), bird(120, 705, 6), bird(70, 700, 5), hills(790, 36, 43, 0.07, 3), leafTree(500, 800, 90, 0.12), leafTree(545, 805, 70, 0.12), hills(812, 18, 44, 0.08, 4)].join(''),
  // Май: цветущая ветка, сад
  (_r) => [branch(51, (x, y, a, k) => (k % 2 ? flower(x, y + 4, 8) : leaf(x, y, 13, a - 1))), hills(792, 30, 53, 0.07, 3), ...[60, 110, 500, 550].map((x, i) => leafTree(x, 806, 70 + i * 6, 0.11) + flower(x - 8, 806 - 50, 4, 0.4) + flower(x + 9, 806 - 62, 4, 0.4)), hills(815, 14, 54, 0.08, 4)].join(''),
  // Июнь: солнце, луг
  (r) => [sun(435, 62, 26, 0.33), hills(800, 26, 61, 0.07, 3), ...Array.from({ length: 40 }, () => { const x = r() * PW, y = 815 + r() * 20, h = 14 + r() * 18; return `<path d="M${f(x)} ${f(y)} Q${f(x + 3)} ${f(y - h / 2)} ${f(x + 1)} ${f(y - h)}" fill="none" stroke="${C}" stroke-opacity="0.35" stroke-width="0.8"/>`; }), ...Array.from({ length: 9 }, () => flower(r() * PW, 800 + r() * 14, 4.5, 0.42))].join(''),
  // Июль: море, парусник, чайки
  (_r) => [sun(435, 60, 24, 0.3), bird(360, 110, 9), bird(390, 96, 6), bird(335, 92, 5), waves(790, 4, 0.35), boat(130, 788, 26, 0.38)].join(''),
  // Август: колосья, поле
  (r) => [wheat(500, 8, 150, Math.PI + 0.75, 0.42), wheat(470, 4, 130, Math.PI + 0.95, 0.38), wheat(520, 2, 120, Math.PI + 0.55, 0.36), sun(90, 770, 26, 0.26), hills(800, 22, 81, 0.08, 2), ...Array.from({ length: 18 }, () => wheat(r() * PW, 842, 60 + r() * 25, Math.PI / 2 + (r() - 0.5) * 0.4, 0.3))].join(''),
  // Сентябрь: кленовые листья, холмы
  (r) => [maple(440, 62, 28, 0.3), maple(380, 112, 16, -0.6), maple(560, 140, 13, 0.9), maple(340, 70, 10, 1.4), hills(790, 32, 91, 0.07, 3), leafTree(80, 805, 85, 0.13), leafTree(130, 810, 65, 0.13), ...Array.from({ length: 5 }, () => maple(300 + r() * 250, 760 + r() * 40, 7, r() * 6, 0.32)), hills(814, 16, 92, 0.08, 4)].join(''),
  // Октябрь: дубовые листья и жёлуди, лес
  (_r) => [branch(101, (x, y, a, k) => (k % 3 === 0 ? acorn(x, y + 6, 12) : leaf(x, y, 18, a + (k % 2 ? 1 : -1) * 1.0))), hills(775, 50, 103, 0.06, 2), ...[40, 75, 110, 470, 505, 540, 575].map((x, i) => fir(x, 808, 60 + (i % 3) * 15, 0.13)), hills(815, 14, 104, 0.08, 4)].join(''),
  // Ноябрь: луна, облака, туман, голые деревья
  (_r) => [moon(440, 60, 22, 0.4), `<path d="M330 120 q15 -22 38 -10 q18 -20 40 0 q22 -6 26 14 z" fill="${C}" fill-opacity="0.08" stroke="${C}" stroke-opacity="0.32" stroke-width="0.8"/>`, ...Array.from({ length: 4 }, (_, i) => `<path d="M0 ${740 + i * 14} Q150 ${732 + i * 14} 300 ${740 + i * 14} T600 ${740 + i * 14}" fill="none" stroke="${C}" stroke-opacity="0.2" stroke-width="0.8"/>`), bareTree(480, 812, 130, 13, 0.3), bareTree(90, 815, 100, 17, 0.26), hills(812, 18, 112, 0.08, 3)].join(''),
  // Декабрь: еловая ветка со звездой, ели и звёзды
  (r) => [branch(121, (x, y, a, k) => leaf(x, y, 12, a + 1.3, 0.45) + leaf(x, y, 12, a - 1.3, 0.45) + (k === 7 ? `<circle cx="${f(x)}" cy="${f(y + 22)}" r="7" fill="${C}" fill-opacity="0.25" stroke="${C}" stroke-opacity="0.5" stroke-width="0.8"/><line x1="${f(x)}" y1="${f(y)}" x2="${f(x)}" y2="${f(y + 15)}" stroke="${C}" stroke-opacity="0.4" stroke-width="0.6"/>` : '')), star(420, 100, 9), star(460, 125, 6), star(370, 115, 5), ...Array.from({ length: 6 }, () => star(r() * PW, 650 + r() * 60, 3 + r() * 2, 0.35)), hills(785, 28, 123, 0.07, 2), ...[50, 95, 140, 455, 500, 548].map((x, i) => fir(x, 805, 75 + (i % 3) * 18, 0.15, true)), hills(812, 16, 124, 0.09, 3)].join(''),
];

// Большая бледная эмблема месяца в центре страницы — «фоновая картинка».
const CX = PW / 2, CY = 450;
const MARKS: (() => string)[] = [
  () => snowflake(CX, CY, 190, 0.07),
  () => moon(CX, CY, 150, 0.07) + snowflake(CX + 120, CY - 110, 50, 0.07),
  () => sun(CX, CY + 40, 110, 0.06, 24) + `<line x1="60" y1="${CY + 150}" x2="${PW - 60}" y2="${CY + 150}" stroke="${C}" stroke-opacity="0.09" stroke-width="1.5"/>`,
  () => [0, 1, 2, 3, 4].map((k) => leaf(CX - 40 + k * 22, CY + 140 - k * 70, 120, Math.PI / 2 + (k % 2 ? -0.7 : 0.7), 0.08)).join('') + `<line x1="${CX - 40}" y1="${CY + 200}" x2="${CX + 60}" y2="${CY - 180}" stroke="${C}" stroke-opacity="0.08" stroke-width="3"/>`,
  () => flower(CX, CY, 150, 0.07),
  () => sun(CX, CY, 120, 0.06, 24),
  () => boat(CX, CY + 120, 160, 0.07) + waves(CY + 175, 3, 0.05).replace(/<rect[^>]*\/>/, ''),
  () => wheat(CX - 30, CY + 260, 480, Math.PI / 2 + 0.25, 0.08) + wheat(CX, CY + 260, 500, Math.PI / 2, 0.08) + wheat(CX + 30, CY + 260, 480, Math.PI / 2 - 0.25, 0.08),
  () => maple(CX, CY + 40, 190, 0.15, 0.08),
  () => leaf(CX - 20, CY + 200, 330, Math.PI / 2 + 0.35, 0.08) + acorn(CX + 110, CY + 90, 110, 0.08),
  () => moon(CX, CY, 160, 0.07),
  () => fir(CX, CY + 230, 470, 0.05) + star(CX, CY - 260, 40, 0.1),
];

/** SVG-фон страницы месяца (i = 0 — январь). */
export function monthArtSvg(i: number): string {
  // ярче: все прозрачности ×1.5
  const k = ((i % 12) + 12) % 12;
  // эмблема — мягкий силуэт: толстые бледные линии вместо тонких тёмных
  // эмблема — мягкий силуэт только из заливок: линии → полосы, обводки убраны
  const bar = (_m: string, x1: string, y1: string, x2: string, y2: string, w: string) => {
    const X1 = +x1, Y1 = +y1, X2 = +x2, Y2 = +y2, len = Math.hypot(X2 - X1, Y2 - Y1) || 1;
    const hw = Math.max(3.5, +w * 4.5), nx = (-(Y2 - Y1) / len) * hw, ny = ((X2 - X1) / len) * hw;
    return `<path d="M${f(X1 + nx)} ${f(Y1 + ny)} L${f(X2 + nx)} ${f(Y2 + ny)} L${f(X2 - nx)} ${f(Y2 - ny)} L${f(X1 - nx)} ${f(Y1 - ny)} Z" fill="${C}" fill-opacity="0.05"/>`;
  };
  const mark = MARKS[k]()
    .replace(/<line x1="([\d.-]+)" y1="([\d.-]+)" x2="([\d.-]+)" y2="([\d.-]+)"[^>]*?stroke-width="([\d.]+)"[^>]*\/>/g, bar)
    .replace(/ stroke="[^"]*"| stroke-(opacity|width|linecap|linejoin)="[^"]*"/g, '')
    .replace(/fill="none"/g, 'fill="none" stroke="none"')
    .replace(/fill-opacity="([\d.]+)"/g, (_m, v: string) => `fill-opacity="${Math.min(0.05, Math.max(0.035, +v)).toFixed(3)}"`);
  const body = mark + SCENES[k](rng(1000 + i)).replace(/(stroke|fill)-opacity="([\d.]+)"/g, (_m, k: string, v: string) => `${k}-opacity="${Math.min(1, +v * 1.5).toFixed(2)}"`);
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${PW}" height="${PH}" viewBox="0 0 ${PW} ${PH}">${body}</svg>`;
}
