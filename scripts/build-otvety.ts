// Генерирует статический раздел «Ответы» (/otvety/...) — короткие чёткие ответы
// на частые вопросы из Google и нейросетей. Страницы — обычный HTML без JS,
// чтобы их читали и поисковики, и ИИ-краулеры. Все толкования берутся из shared/suicai.ts,
// поэтому ответы всегда совпадают с тем, что показывает сам сервис.
//
// Запуск: npx tsx scripts/build-otvety.ts  (также выполняется перед сборкой)
import { mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { TONE_TEXT, pairTone } from '../shared/compat';
import { CHILD, CONSCIOUSNESS, DIGIT, MISSION, PERSONAL_YEAR, PURPOSE, YEAR_AREAS, reduce, digitSum } from '../shared/suicai';

const SITE = 'https://key-of-destiny.vercel.app';
const YEAR = 2027;
const PRICE = '5 €';
const PLAN_PRICE = '9,90 €';
const UPDATED = '2026-12-08';
const OUT = join(process.cwd(), 'public');
const NUMS = [1, 2, 3, 4, 5, 6, 7, 8, 9];

type Group = 'year' | 'plan' | 'compat' | 'mission' | 'child' | 'basics';
const GROUP_TITLE: Record<Group, string> = {
  year: `Что ждёт в ${YEAR} году`,
  plan: `План на ${YEAR} год`,
  compat: 'Совместимость пары',
  mission: 'Миссия и предназначение',
  child: 'Ребёнок: таланты, занятия, учёба',
  basics: 'Как это считается',
};

interface Page {
  slug: string;
  group: Group;
  q: string; // вопрос = H1
  title: string; // <title>
  short: string; // короткий ответ (идёт в description и в FAQ-разметку)
  body: string; // HTML
  extra?: { q: string; a: string }[]; // дополнительные вопросы для FAQ-разметки
  cta: 'free' | 'plan' | 'compat';
  related: string[];
}

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const strip = (html: string) => html.replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();
const ul = (items: string[]) => `<ul>${items.map((i) => `<li>${i}</li>`).join('')}</ul>`;
const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
const daysFor = (n: number) => [n, n + 9, n + 18, n + 27].filter((d) => d <= 31);
const joinOr = (a: (string | number)[]) => (a.length > 1 ? `${a.slice(0, -1).join(', ')} или ${a[a.length - 1]}` : String(a[0]));
const pad = (n: number) => String(n).padStart(2, '0');

/** Примеры дат рождения (день.месяц), у которых личный год в YEAR равен n. */
function yearExamples(n: number, count = 6): string[] {
  const res: string[] = [];
  for (let m = 1; m <= 12 && res.length < count; m++) {
    for (let d = 1; d <= 28 && res.length < count; d += 1) {
      if (reduce(digitSum(`${d}${m}${YEAR}`)) === n && !res.some((r) => r.endsWith(`.${pad(m)}`))) res.push(`${pad(d)}.${pad(m)}`);
    }
  }
  return res;
}

const DISCLAIMER = `<p class="note">Методика Сюцай — система самопознания по дате рождения, а не наука. Толкования — ориентиры и подсказки, а не гарантии и не предсказание событий. Решения о здоровье, деньгах и учёбе ребёнка принимайте с опорой на собственный опыт и специалистов.</p>`;

const pages: Page[] = [];

// ───────────── Как это считается ─────────────
pages.push({
  slug: 'chto-takoe-metodika-syucaj',
  group: 'basics',
  q: 'Что такое методика Сюцай?',
  title: 'Что такое методика Сюцай — коротко и понятно',
  short:
    'Сюцай — система «психологии цифр»: по дате рождения считают несколько чисел и по ним описывают характер, сильные стороны, миссию и тенденции года. Главные числа — число сознания (по дню рождения), число миссии (по всей дате) и личный год.',
  body: `
<h2>Какие числа считают</h2>
${ul([
  '<b>Число сознания</b> — сумма цифр дня рождения до одной цифры. Описывает характер и природные таланты (у детей — что развивать).',
  '<b>Число миссии</b> — сумма всех цифр даты до одной цифры. Описывает предназначение и сферы самореализации.',
  `<b>Личный год</b> — сумма цифр дня, месяца и года прогноза. Показывает тему года, например ${YEAR}-го.`,
  '<b>Цифры даты</b> — какие цифры повторяются (энергия в избытке) и каких нет (качества, которые стоит «добрать»).',
])}
<h2>Пример</h2>
<p>Дата 14.03.1990: число сознания 1+4 = <b>5</b>; число миссии 1+4+0+3+1+9+9+0 = 27 → 2+7 = <b>9</b>; личный год ${YEAR}: 1+4+0+3+2+0+2+7 = 19 → 1+9 = 10 → <b>1</b>.</p>`,
  cta: 'free',
  related: ['kak-poschitat-chislo-soznaniya', 'kak-uznat-prednaznachenie-po-date-rozhdeniya', 'kak-poschitat-lichnyj-god'],
});

pages.push({
  slug: 'kak-poschitat-chislo-soznaniya',
  group: 'basics',
  q: 'Как посчитать число сознания по дате рождения?',
  title: 'Как посчитать число сознания по дате рождения (Сюцай)',
  short:
    'Сложите цифры дня рождения, пока не останется одна цифра. Родились 7-го — число 7; 16-го — 1+6 = 7; 29-го — 2+9 = 11 → 1+1 = 2. Месяц и год для числа сознания не нужны.',
  body: `
<h2>Таблица: день рождения → число сознания</h2>
<table><thead><tr><th>Число</th><th>Дни рождения</th><th>Архетип</th></tr></thead><tbody>
${NUMS.map((n) => `<tr><td>${n}</td><td>${daysFor(n).join(', ')}</td><td><a href="/otvety/rebenok-rodilsya-${daysFor(n).join('-')}-chisla">${CONSCIOUSNESS[n].title}</a> — ${CONSCIOUSNESS[n].short}</td></tr>`).join('')}
</tbody></table>`,
  cta: 'free',
  related: ['chto-takoe-metodika-syucaj', 'chto-razvivat-v-rebenke-po-date-rozhdeniya', 'kak-uznat-prednaznachenie-po-date-rozhdeniya'],
});

pages.push({
  slug: 'chto-oznachayut-cifry-v-date-rozhdeniya',
  group: 'basics',
  q: 'Что означают цифры в дате рождения и чего не хватает, если цифры нет?',
  title: 'Что означают цифры в дате рождения — значение каждой цифры',
  short:
    'В методике Сюцай каждая цифра от 1 до 9 отвечает за своё качество: 1 — воля, 2 — энергия, 3 — познание, 4 — тело, 5 — интуиция, 6 — мастерство, 7 — удача и талант, 8 — долг, 9 — ум и память. Повтор цифры — качество в избытке, отсутствие — качество, которое стоит развивать.',
  body: `
<table><thead><tr><th>Цифра</th><th>Если есть</th><th>Если повторяется</th><th>Если нет</th></tr></thead><tbody>
${NUMS.map((n) => `<tr><td><b>${n}</b> · ${DIGIT[n].name}</td><td>${DIGIT[n].present}</td><td>${DIGIT[n].strong}</td><td>${DIGIT[n].missing}</td></tr>`).join('')}
</tbody></table>
<p>Пример: в дате 14.03.1990 цифры 1, 4, 0, 3, 1, 9, 9, 0. Повторяются 1 и 9, нет 2, 5, 6, 7, 8.</p>`,
  cta: 'free',
  related: ['chto-takoe-metodika-syucaj', 'kak-poschitat-chislo-soznaniya'],
});

// ───────────── 2027 ─────────────
pages.push({
  slug: 'kak-poschitat-lichnyj-god',
  group: 'year',
  q: `Как посчитать свой личный год на ${YEAR}?`,
  title: `Как посчитать личный год на ${YEAR} по дате рождения`,
  short: `Сложите цифры дня и месяца рождения и цифры ${YEAR} года, затем сводите сумму к одной цифре. Пример: 14 марта → 1+4+3+2+0+2+7 = 19 → 1+9 = 10 → 1. Значит, ${YEAR} для вас — личный год 1, «${PERSONAL_YEAR[1].title}».`,
  body: `
<h2>Что значит каждый личный год</h2>
<table><thead><tr><th>Год</th><th>Тема</th><th>Фокус</th></tr></thead><tbody>
${NUMS.map((n) => `<tr><td>${n}</td><td><a href="/otvety/lichnyj-god-${n}-v-${YEAR}">${PERSONAL_YEAR[n].title}</a></td><td>${PERSONAL_YEAR[n].focus.join(', ')}</td></tr>`).join('')}
</tbody></table>
<p>Личные годы идут циклом из девяти: после 9-го снова начинается 1-й. Поэтому год рождения в расчёте не нужен.</p>`,
  cta: 'free',
  related: ['chto-zhdet-v-2027-po-date-rozhdeniya', 'kak-sostavit-plan-na-2027-god'],
});

pages.push({
  slug: 'chto-zhdet-v-2027-po-date-rozhdeniya',
  group: 'year',
  q: `Что меня ждёт в ${YEAR} году по дате рождения?`,
  title: `Что ждёт в ${YEAR} году по дате рождения — личный год по Сюцай`,
  short: `Тему ${YEAR} года показывает личный год: сумма цифр дня и месяца рождения и цифр ${YEAR}, сведённая к одной цифре. Например, 1 — год новых начинаний, 4 — год фундамента, 8 — год силы и денег, 9 — год завершения. Это тенденции, а не гарантии: результат зависит от ваших действий.`,
  body: `
<h2>Коротко по каждому личному году ${YEAR}</h2>
${NUMS.map((n) => `<h3><a href="/otvety/lichnyj-god-${n}-v-${YEAR}">Личный год ${n} — ${PERSONAL_YEAR[n].title}</a></h3><p>${PERSONAL_YEAR[n].text}</p>`).join('')}
<h2>Как посчитать</h2>
<p>День + месяц + 2 + 0 + 2 + 7, затем до одной цифры. 7 января: 7+1+2+0+2+7 = 19 → 10 → <b>1</b>.</p>`,
  extra: [{ q: `Как посчитать личный год на ${YEAR}?`, a: 'Сложите цифры дня и месяца рождения и цифры 2, 0, 2, 7, затем сводите сумму к одной цифре.' }],
  cta: 'free',
  related: ['kak-poschitat-lichnyj-god', 'kak-sostavit-plan-na-2027-god', 'kak-uznat-prednaznachenie-po-date-rozhdeniya'],
});

for (const n of NUMS) {
  const y = PERSONAL_YEAR[n];
  const a = YEAR_AREAS[n];
  const ex = yearExamples(n);
  pages.push({
    slug: `lichnyj-god-${n}-v-${YEAR}`,
    group: 'year',
    q: `Личный год ${n} в ${YEAR} году — что он значит?`,
    title: `Личный год ${n} в ${YEAR}: ${y.title.toLowerCase()} — деньги, любовь, здоровье`,
    short: `Личный год ${n} по Сюцай — «${y.title}». ${y.text} Главный фокус: ${y.focus.join(', ')}.`,
    body: `
<h2>Деньги и карьера</h2><p>${a.money}</p>
<h2>Отношения</h2><p>${a.love}</p>
<h2>Здоровье и энергия</h2><p>${a.health}</p>
<h2>У кого в ${YEAR} личный год ${n}</h2>
<p>Например, у родившихся ${ex.join(', ')} (любого года). Проверить свою дату: день + месяц + 2+0+2+7 → до одной цифры.</p>`,
    extra: [
      { q: `Что ждёт в деньгах в личный год ${n}?`, a: a.money },
      { q: `Что ждёт в отношениях в личный год ${n}?`, a: a.love },
    ],
    cta: 'free',
    related: [`chto-zhdet-v-2027-po-date-rozhdeniya`, 'kak-sostavit-plan-na-2027-god', n === 1 ? 'lichnyj-god-9-v-2027' : `lichnyj-god-${n - 1}-v-${YEAR}`],
  });
}

// ───────────── План на год ─────────────
pages.push({
  slug: 'kak-sostavit-plan-na-2027-god',
  group: 'plan',
  q: `Как составить план на ${YEAR} год, чтобы он сработал?`,
  title: `Как составить план на ${YEAR} год — пошагово и коротко`,
  short:
    'Запишите одну измеримую цель с датой («3000 € в месяц к 31 декабря», а не «больше денег»). Разложите её назад от декабря к январю: 4 квартальные цели и 12 результатов по месяцам. На каждый месяц — 3–5 конкретных действий. Заранее напишите план «если… то…» на срывы и раз в неделю тратьте 20 минут на обзор.',
  body: `
<h2>5 шагов</h2>
<ol>
<li><b>Цель с цифрой и датой.</b> Мозг не может идти к тому, что нельзя измерить.</li>
<li><b>Обратное планирование.</b> Где вы должны быть 31 декабря — и что должно быть сделано к концу ноября, октября, сентября…</li>
<li><b>Результат каждого месяца и 3–5 действий</b> на каждый месяц, разбитые по неделям.</li>
<li><b>План «если… то…»</b> на главные препятствия: «Если пропущу неделю, то в воскресенье сажусь на 20 минут и выбираю три шага».</li>
<li><b>Еженедельный обзор</b> на 20 минут: сверяетесь с картой и видите отставание сразу, а не в декабре.</li>
</ol>
<p>Обратное планирование изучали Park, Lu и Hedgcock (Psychological Science, 2017): те, кто планировал сложную цель от финиша к старту, были мотивированнее и меньше чувствовали нехватку времени.</p>`,
  extra: [{ q: 'Почему цели на Новый год не сбываются?', a: 'Три причины: цель нечёткая (нельзя измерить), между «сейчас» и 31 декабря нет промежуточных результатов, и нет заранее готового плана на срыв.' }],
  cta: 'plan',
  related: ['chto-takoe-obratnoe-planirovanie', 'pochemu-celi-na-novyj-god-ne-sbyvayutsya', 'chto-zhdet-v-2027-po-date-rozhdeniya'],
});

pages.push({
  slug: 'pochemu-celi-na-novyj-god-ne-sbyvayutsya',
  group: 'plan',
  q: 'Почему цели на Новый год не сбываются?',
  title: 'Почему цели на Новый год не сбываются — 3 причины',
  short:
    'Дело обычно не в силе воли. Три причины: цель нечёткая («больше денег» — не цель), между январём и декабрём нет промежуточных результатов («365 дней тумана»), и нет готового ответа на неизбежный срыв. Цель без плана — желание; цель с маршрутом — проект с датой сдачи.',
  body: `
<h2>Что делать вместо этого</h2>
${ul(['Переписать мечту в измеримую цель с датой.', 'Спланировать назад от 31 декабря: результаты по кварталам и месяцам.', 'Заранее записать план «если… то…» на 3–5 главных препятствий.', 'Каждую неделю 20 минут сверяться с планом.'])}`,
  cta: 'plan',
  related: ['kak-sostavit-plan-na-2027-god', 'chto-takoe-obratnoe-planirovanie'],
});

pages.push({
  slug: 'chto-takoe-obratnoe-planirovanie',
  group: 'plan',
  q: 'Что такое обратное планирование цели?',
  title: 'Обратное планирование цели — что это и пример',
  short:
    'Обратное планирование — это когда вы начинаете с финиша: «где я должен быть 31 декабря?», а потом идёте назад — что должно быть готово к концу ноября, сентября, марта. Так большая пугающая цель превращается в понятный шаг на эту неделю.',
  body: `
<h2>Пример: 3000 € в месяц от своего дела к 31 декабря</h2>
<table><thead><tr><th>Срок</th><th>Результат</th></tr></thead><tbody>
<tr><td>Декабрь</td><td>3000 € в месяц — 30 клиентов по 100 €</td></tr>
<tr><td>Сентябрь</td><td>стабильно 20 клиентов, работающая реклама</td></tr>
<tr><td>Июнь</td><td>первые платящие клиенты, первые отзывы</td></tr>
<tr><td>Март</td><td>продукт готов, первые 3 продажи</td></tr>
<tr><td>Январь</td><td>цель записана, выбрана ниша, 5 разговоров с будущими клиентами</td></tr>
</tbody></table>`,
  cta: 'plan',
  related: ['kak-sostavit-plan-na-2027-god', 'pochemu-celi-na-novyj-god-ne-sbyvayutsya'],
});


// ───────────── Совместимость ─────────────
const TONES = ['harmony', 'mirror', 'good', 'work', 'tension'] as const;
pages.push({
  slug: 'sovmestimost-po-date-rozhdeniya',
  group: 'compat',
  q: 'Как узнать совместимость пары по дате рождения?',
  title: 'Совместимость по дате рождения — как посчитать и что значит',
  short:
    'По методике Сюцай для каждого из пары считают число сознания (день рождения до одной цифры) и число миссии (все цифры даты до одной цифры), а затем смотрят, как эти числа сочетаются: гармония, зеркало, хороший союз, рабочий союз или зона роста. Ещё учитывают, какие качества один партнёр «добавляет» другому — цифры, которых нет в дате у одного, но есть у другого.',
  body: `
<h2>Пять типов пары</h2>
<table><thead><tr><th>Тип</th><th>Что значит</th></tr></thead><tbody>
${TONES.map((t) => `<tr><td><b>${TONE_TEXT.ru[t].title}</b></td><td>${TONE_TEXT.ru[t].short}</td></tr>`).join('')}
</tbody></table>
<h2>Пример</h2>
<p>Он родился 7-го, она — 14-го: числа сознания 7 и 1+4 = 5. Пара 7 и 5 по методике — «${TONE_TEXT.ru[pairTone(7, 5)].title}»: ${TONE_TEXT.ru[pairTone(7, 5)].short.charAt(0).toLowerCase() + TONE_TEXT.ru[pairTone(7, 5)].short.slice(1)}</p>
<p>Даже «зона роста» — не приговор: это подсказка, где паре нужно больше договариваться и понимать различия.</p>`,
  extra: [{ q: 'Что входит в полный разбор совместимости?', a: 'Характеры, любовь, общение и конфликты, деньги и быт, семья и дети, советы паре и что ждёт пару в каждый из ближайших 9 лет; PDF для скачивания.' }],
  cta: 'compat',
  related: ['pochemu-s-odnim-legko-a-s-drugim-ssory', 'chto-zhdet-v-2027-po-date-rozhdeniya', 'kak-poschitat-chislo-soznaniya'],
});

pages.push({
  slug: 'pochemu-s-odnim-legko-a-s-drugim-ssory',
  group: 'compat',
  q: 'Почему с одним человеком легко, а с другим постоянно ссоры?',
  title: 'Почему с одним легко, а с другим ссоры — взгляд по дате рождения',
  short:
    'Часто дело в разных «энергиях»: один быстрый и решительный, другой осторожный и чувствительный, и каждый ждёт от партнёра своего ритма. В методике Сюцай это видно по сочетанию чисел сознания пары: у одних пар энергии поддерживают друг друга, у других конфликтуют и требуют осознанности. Понимание различий помогает меньше обижаться и больше договариваться.',
  body: `
<h2>Что можно сделать</h2>
${ul(['Узнать числа сознания обоих — у каждого свои сильные стороны и «тени» (например, у 1 — категоричность, у 2 — зависимость от чужого мнения, у 7 — хаос в делах).', 'Договориться о «правилах» там, где ваши ритмы разные: деньги, быт, отдых.', 'Смотреть на совместимость как на подсказку, а не приговор. Серьёзные проблемы в отношениях лучше обсуждать с психологом.'])}
<h2>Типы пар по методике</h2>
${ul(TONES.map((t) => `<b>${TONE_TEXT.ru[t].title}</b> — ${TONE_TEXT.ru[t].short}`))}`,
  cta: 'compat',
  related: ['sovmestimost-po-date-rozhdeniya', 'kak-poschitat-chislo-soznaniya'],
});

// ───────────── Миссия и предназначение ─────────────
pages.push({
  slug: 'kak-uznat-prednaznachenie-po-date-rozhdeniya',
  group: 'mission',
  q: 'Как узнать своё предназначение по дате рождения?',
  title: 'Как узнать предназначение и миссию по дате рождения',
  short:
    'В методике Сюцай предназначение показывает число миссии: сложите все цифры даты рождения и сводите к одной цифре. Пример: 14.03.1990 → 1+4+0+3+1+9+9+0 = 27 → 9, миссия «Служить идее». Считается, что миссия в полную силу «включается» примерно к 33 годам.',
  body: `
<h2>Число миссии 1–9 коротко</h2>
<table><thead><tr><th>Число</th><th>Миссия</th><th>Где реализоваться</th></tr></thead><tbody>
${NUMS.map((n) => `<tr><td>${n}</td><td><a href="/otvety/chislo-missii-${n}">${MISSION[n].title}</a></td><td>${MISSION[n].paths}</td></tr>`).join('')}
</tbody></table>`,
  extra: [{ q: 'С какого возраста включается миссия?', a: 'В методике Сюцай считается, что число миссии в полную силу проявляется примерно с 33 лет; до этого ярче работает число сознания.' }],
  cta: 'free',
  related: ['chem-zanimatsya-chtoby-realizovatsya', 'chto-takoe-metodika-syucaj', 'kuda-pojti-uchitsya-rebenku-po-date-rozhdeniya'],
});

pages.push({
  slug: 'chem-zanimatsya-chtoby-realizovatsya',
  group: 'mission',
  q: 'Чем мне заниматься, чтобы реализоваться? Как найти своё дело по дате рождения',
  title: 'Чем заниматься, чтобы реализоваться — подсказка по дате рождения',
  short:
    'Посмотрите на число миссии (сумма всех цифр даты до одной цифры): оно подсказывает сферу. 1 — своё дело и руководство, 2 — работа с людьми, 3 — экспертиза и обучение, 4 — технологии и новое, 5 — медиа и продажи, 6 — дизайн и красота, 7 — спорт и антикризис, 8 — финансы и управление, 9 — медицина и социальные проекты.',
  body: `
<table><thead><tr><th>Миссия</th><th>Самореализация</th><th>Чему учиться</th></tr></thead><tbody>
${NUMS.map((n) => `<tr><td><a href="/otvety/chislo-missii-${n}">${n}</a></td><td>${PURPOSE[n].realize}</td><td>${PURPOSE[n].learn.join('; ')}</td></tr>`).join('')}
</tbody></table>`,
  cta: 'free',
  related: ['kak-uznat-prednaznachenie-po-date-rozhdeniya', 'kak-sostavit-plan-na-2027-god'],
});

for (const n of NUMS) {
  const m = MISSION[n];
  const p = PURPOSE[n];
  pages.push({
    slug: `chislo-missii-${n}`,
    group: 'mission',
    q: `Число миссии ${n}: какое предназначение и чем заниматься?`,
    title: `Число миссии ${n} — «${m.title}»: предназначение, профессии, чему учиться`,
    short: `Число миссии ${n} по Сюцай — «${m.title}». ${p.purpose} Где реализоваться: ${p.realize.charAt(0).toLowerCase()}${p.realize.slice(1)}`,
    body: `
<h2>Миссия</h2><p>${m.text}</p>
<h2>Какие навыки развивать</h2>${ul(p.skills.map(cap))}
<h2>Чему обучаться</h2>${ul(p.learn.map(cap))}
<h2>Как узнать своё число миссии</h2><p>Сложите все цифры даты рождения до одной цифры. Например, 05.11.1985 → 0+5+1+1+1+9+8+5 = 30 → 3.</p>`,
    extra: [{ q: `Какие профессии подходят при числе миссии ${n}?`, a: cap(m.paths) + '.' }],
    cta: 'free',
    related: ['kak-uznat-prednaznachenie-po-date-rozhdeniya', 'chem-zanimatsya-chtoby-realizovatsya', `chislo-missii-${n === 9 ? 1 : n + 1}`],
  });
}

// ───────────── Дети ─────────────
pages.push({
  slug: 'chto-razvivat-v-rebenke-po-date-rozhdeniya',
  group: 'child',
  q: 'Что развивать в ребёнке по дате рождения?',
  title: 'Что развивать в ребёнке по дате рождения — таблица по дням',
  short:
    'Посмотрите на день рождения ребёнка и сведите его к одной цифре (16 → 1+6 = 7). В методике Сюцай это число сознания — оно подсказывает природные таланты и что развивать: 1 — лидерство, 3 — логику, 5 — языки и общение, 6 — творчество, 7 — смелость и спорт и т. д.',
  body: `
<table><thead><tr><th>Родился</th><th>Таланты</th><th>Что развивать</th></tr></thead><tbody>
${NUMS.map((n) => `<tr><td><a href="/otvety/rebenok-rodilsya-${daysFor(n).join('-')}-chisla">${daysFor(n).join(', ')} числа</a></td><td>${CHILD[n].talents}</td><td>${CHILD[n].develop.join('; ')}</td></tr>`).join('')}
</tbody></table>
<p>Таланты — это подсказка, а не приговор: лучше дать ребёнку попробовать 2–3 направления и смотреть, где у него горят глаза.</p>`,
  cta: 'free',
  related: ['kakoj-kruzhok-vybrat-rebenku', 'kuda-pojti-uchitsya-rebenku-po-date-rozhdeniya', 'kak-motivirovat-rebenka-po-date-rozhdeniya'],
});

pages.push({
  slug: 'kakoj-kruzhok-vybrat-rebenku',
  group: 'child',
  q: 'Какой кружок или секцию выбрать ребёнку?',
  title: 'Какой кружок выбрать ребёнку — подсказка по дате рождения',
  short:
    'Начните с того, что ребёнку интересно, а дату рождения используйте как подсказку. По Сюцай (день рождения → одна цифра): 1 — командный спорт и шахматы, 2 — музыка и театр, 3 — робототехника и математика, 4 — конструирование и искусство, 5 — языки и ораторство, 6 — рисование и танцы, 7 — единоборства и туризм, 8 — моделирование и спорт с системой, 9 — активный спорт и биология.',
  body: `
<table><thead><tr><th>День рождения</th><th>Кружки и занятия</th></tr></thead><tbody>
${NUMS.map((n) => `<tr><td>${daysFor(n).join(', ')}</td><td>${CHILD[n].develop.map(cap).join('; ')}</td></tr>`).join('')}
</tbody></table>
<p>Совет: вместо записи на год договоритесь о пробном занятии — так видно, «зашло» ли занятие ребёнку.</p>`,
  cta: 'free',
  related: ['chto-razvivat-v-rebenke-po-date-rozhdeniya', 'kuda-pojti-uchitsya-rebenku-po-date-rozhdeniya'],
});

pages.push({
  slug: 'kuda-pojti-uchitsya-rebenku-po-date-rozhdeniya',
  group: 'child',
  q: 'Куда пойти учиться ребёнку? Какая профессия подойдёт по дате рождения?',
  title: 'Куда пойти учиться ребёнку — профессии по дате рождения',
  short:
    'Подсказку даёт число сознания ребёнка (день рождения до одной цифры) и его число миссии. По числу сознания: 1 — предприниматель, руководитель; 2 — психолог, педагог, врач; 3 — инженер, IT, учёный; 4 — изобретатель, дизайнер, юрист; 5 — маркетолог, журналист, переводчик; 6 — дизайнер, архитектор; 7 — спортсмен, тренер, спасатель; 8 — финансист, управленец, инженер; 9 — врач, тренер, общественный лидер. Окончательно решают интересы и способности самого ребёнка.',
  body: `
<table><thead><tr><th>День рождения</th><th>Профессии, которые могут подойти</th></tr></thead><tbody>
${NUMS.map((n) => `<tr><td>${daysFor(n).join(', ')}</td><td>${cap(CHILD[n].careers)}</td></tr>`).join('')}
</tbody></table>
<p>Подростку полезно посмотреть и <a href="/otvety/kak-uznat-prednaznachenie-po-date-rozhdeniya">число миссии</a> — оно показывает сферу, где человек реализуется во взрослом возрасте.</p>`,
  cta: 'free',
  related: ['chto-razvivat-v-rebenke-po-date-rozhdeniya', 'kak-uznat-prednaznachenie-po-date-rozhdeniya', 'kakoj-kruzhok-vybrat-rebenku'],
});

pages.push({
  slug: 'kak-motivirovat-rebenka-po-date-rozhdeniya',
  group: 'child',
  q: 'Как мотивировать ребёнка и найти к нему подход?',
  title: 'Как найти подход к ребёнку по дате рождения',
  short:
    'Разным детям нужно разное: «единицам» — право выбора и ответственность, «двойкам» — эмоциональная безопасность и похвала за старания, «тройкам» — объяснение «почему», «пятёркам» — разнообразие и маленькие финиши, «шестёркам» — мягкая и конкретная обратная связь, «семёркам» — вызовы и порядок через игру. Число считают по дню рождения.',
  body: `
<table><thead><tr><th>День рождения</th><th>Подход</th></tr></thead><tbody>
${NUMS.map((n) => `<tr><td>${daysFor(n).join(', ')}</td><td>${CHILD[n].approach}</td></tr>`).join('')}
</tbody></table>`,
  cta: 'free',
  related: ['chto-razvivat-v-rebenke-po-date-rozhdeniya', 'kakoj-kruzhok-vybrat-rebenku'],
});

for (const n of NUMS) {
  const c = CHILD[n];
  const days = daysFor(n);
  pages.push({
    slug: `rebenok-rodilsya-${days.join('-')}-chisla`,
    group: 'child',
    q: `Ребёнок родился ${joinOr(days)} числа: какие таланты и что развивать?`,
    title: `Ребёнок родился ${joinOr(days)} числа — таланты, кружки, профессии`,
    short: `У детей, родившихся ${joinOr(days)} числа, число сознания ${n} — «${CONSCIOUSNESS[n].title}». Природные таланты: ${c.talents}. Что развивать: ${c.develop.join('; ')}.`,
    body: `
<h2>Как найти подход</h2><p>${c.approach}</p>
<h2>Профессии, которые могут подойти</h2><p>${cap(c.careers)}.</p>
<h2>Характер</h2><p>${CONSCIOUSNESS[n].short}</p>
<h2>Над чем работать</h2><p>${CONSCIOUSNESS[n].shadow}</p>`,
    extra: [
      { q: `Куда пойти учиться ребёнку, родившемуся ${joinOr(days)} числа?`, a: `Могут подойти профессии: ${c.careers}. Окончательно решают интересы самого ребёнка.` },
      { q: `Как найти подход к ребёнку, родившемуся ${joinOr(days)} числа?`, a: c.approach },
    ],
    cta: 'free',
    related: ['chto-razvivat-v-rebenke-po-date-rozhdeniya', 'kuda-pojti-uchitsya-rebenku-po-date-rozhdeniya', 'kakoj-kruzhok-vybrat-rebenku'],
  });
}

// ───────────── Рендер ─────────────
const bySlug = new Map(pages.map((p) => [p.slug, p]));
for (const p of pages) for (const r of p.related) if (!bySlug.has(r)) throw new Error(`Нет страницы ${r} (связь из ${p.slug})`);

const utm = (slug: string) => `utm_source=otvety&utm_medium=seo&utm_campaign=otvety&utm_content=${slug}`;

const CSS = `
:root{--bg:#0b0806;--panel:#17110b;--line:rgba(217,179,91,.28);--gold:#d9b35b;--ink:#f3e7c9;--muted:#b5a27e}
*{box-sizing:border-box}html{background:var(--bg)}body{margin:0;color:var(--ink);font:17px/1.6 Manrope,system-ui,-apple-system,'Segoe UI',Roboto,sans-serif}
.wrap{max-width:760px;margin:0 auto;padding:24px 18px 64px}
a{color:var(--gold)}nav.crumbs{font-size:14px;color:var(--muted);margin-bottom:18px}nav.crumbs a{text-decoration:none}
h1,h2,h3{font-family:'Cormorant Garamond',Georgia,serif;line-height:1.2;color:var(--ink)}h1{font-size:34px;margin:.2em 0 .5em}h2{font-size:26px;margin:1.4em 0 .4em}h3{font-size:21px;margin:1.1em 0 .3em}
.short{background:var(--panel);border:1px solid var(--line);border-radius:18px;padding:18px 20px;margin:0 0 8px}
.short b.lbl{display:block;font-size:13px;letter-spacing:.08em;text-transform:uppercase;color:var(--gold);margin-bottom:6px}
table{width:100%;border-collapse:collapse;font-size:15px;margin:10px 0}th,td{border-bottom:1px solid var(--line);padding:8px 6px;text-align:left;vertical-align:top}th{color:var(--gold);font-weight:600}
.cta{background:linear-gradient(180deg,#221a10,#17110b);border:1px solid var(--gold);border-radius:18px;padding:20px;margin:32px 0}
.btn{display:inline-block;background:var(--gold);color:#1a1208;font-weight:700;text-decoration:none;padding:12px 20px;border-radius:12px;margin-top:6px}
.note,.muted{color:var(--muted);font-size:14px}.rel li{margin:.3em 0}
.grp{margin-top:28px}footer{margin-top:40px;color:var(--muted);font-size:13px;border-top:1px solid var(--line);padding-top:16px}
@media(max-width:560px){h1{font-size:28px}table{font-size:14px}}`;

const FONTS = `<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin><link href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:wght@600;700&family=Manrope:wght@400;600;700&display=swap" rel="stylesheet">`;

function shell(o: { title: string; desc: string; path: string; jsonld: object[]; main: string }) {
  return `<!doctype html>
<html lang="ru"><head>
<meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="theme-color" content="#0b0806">
<title>${esc(o.title)}</title>
<meta name="description" content="${esc(o.desc.length > 300 ? o.desc.slice(0, 297) + '…' : o.desc)}">
<link rel="canonical" href="${SITE}${o.path}">
<meta property="og:title" content="${esc(o.title)}"><meta property="og:description" content="${esc(o.desc.slice(0, 200))}"><meta property="og:type" content="article"><meta property="og:url" content="${SITE}${o.path}"><meta property="og:image" content="${SITE}/og.jpg"><meta property="og:locale" content="ru_RU">
<link rel="icon" type="image/png" href="/favicon.png">${FONTS}
<style>${CSS}</style>
${o.jsonld.map((j) => `<script type="application/ld+json">${JSON.stringify(j).replace(/</g, '\\u003c')}</script>`).join('\n')}
</head><body><div class="wrap">
${o.main}
<footer>«Код судьбы» — разбор по дате рождения по методике Сюцай. Сервис носит информационно-развлекательный характер и не заменяет консультацию специалиста. Обновлено ${UPDATED.split('-').reverse().join('.')}.</footer>
</div></body></html>
`;
}

function ctaBlock(p: Page) {
  if (p.cta === 'compat')
    return `<div class="cta"><b>Проверьте совместимость вашей пары</b><p>Введите обе даты рождения — процент совместимости сразу и бесплатно. Полный разбор пары: характеры, любовь, конфликты, деньги и быт, что ждёт вас в каждый из ближайших 9 лет, PDF — ${PLAN_PRICE}.</p><a class="btn" href="/?${utm(p.slug)}#compat">Проверить нашу совместимость</a></div>`;
  if (p.cta === 'plan')
    return `<div class="cta"><b>Планер «Маршрут к цели» на ${YEAR}</b><p>Ваша цель, разложенная обратным планированием на 4 квартальных маяка и 12 месяцев, с планом «если… то…», еженедельным ритуалом и энергией каждого месяца по вашей дате рождения. 18 страниц PDF — ${PLAN_PRICE}.</p><a class="btn" href="/plan?${utm(p.slug)}">Составить мой план на ${YEAR}</a></div>`;
  return `<div class="cta"><b>Посчитайте свои числа бесплатно</b><p>Введите дату рождения на главной — числа и короткое толкование бесплатно. Полный разбор с прогнозом на ${YEAR} год: 2 разбора за ${PRICE} — например, себе и ребёнку, с PDF.</p><a class="btn" href="/?${utm(p.slug)}#free">Посчитать по моей дате</a></div>`;
}

rmSync(join(OUT, 'otvety'), { recursive: true, force: true });
mkdirSync(join(OUT, 'otvety'), { recursive: true });

for (const p of pages) {
  const path = `/otvety/${p.slug}`;
  const faq = [{ q: p.q, a: p.short }, ...(p.extra ?? [])];
  const jsonld = [
    {
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: faq.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })),
    },
    {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Код судьбы', item: `${SITE}/` },
        { '@type': 'ListItem', position: 2, name: 'Ответы', item: `${SITE}/otvety` },
        { '@type': 'ListItem', position: 3, name: p.q, item: `${SITE}${path}` },
      ],
    },
    {
      '@context': 'https://schema.org',
      '@type': 'Article',
      headline: p.title,
      description: p.short,
      inLanguage: 'ru',
      dateModified: UPDATED,
      mainEntityOfPage: `${SITE}${path}`,
      publisher: { '@type': 'Organization', name: 'Код судьбы', url: `${SITE}/` },
    },
  ];
  const main = `
<nav class="crumbs"><a href="/">Код судьбы</a> › <a href="/otvety">Ответы</a> › ${esc(GROUP_TITLE[p.group])}</nav>
<article>
<h1>${esc(p.q)}</h1>
<div class="short"><b class="lbl">Короткий ответ</b>${esc(p.short)}</div>
${p.body}
${(p.extra ?? []).length ? `<h2>Частые уточнения</h2>${(p.extra ?? []).map((e) => `<h3>${esc(e.q)}</h3><p>${esc(e.a)}</p>`).join('')}` : ''}
${DISCLAIMER}
${ctaBlock(p)}
<h2>Читайте также</h2>
<ul class="rel">${p.related.map((r) => `<li><a href="/otvety/${r}">${esc(bySlug.get(r)!.q)}</a></li>`).join('')}</ul>
</article>`;
  writeFileSync(join(OUT, 'otvety', `${p.slug}.html`), shell({ title: `${p.title} | Код судьбы`, desc: p.short, path, jsonld, main }));
}

// Оглавление /otvety
const groups = Object.keys(GROUP_TITLE) as Group[];
const hubMain = `
<nav class="crumbs"><a href="/">Код судьбы</a> › Ответы</nav>
<h1>Ответы на частые вопросы: 2027 год, план на год, совместимость, предназначение, таланты ребёнка</h1>
<div class="short"><b class="lbl">Коротко</b>Короткие ответы по методике Сюцай: что ждёт в ${YEAR} году по дате рождения, как составить план на год, как узнать предназначение и что развивать в ребёнке. Каждый ответ — с примером расчёта.</div>
${groups
  .map(
    (g) => `<section class="grp"><h2>${GROUP_TITLE[g]}</h2><ul class="rel">${pages
      .filter((p) => p.group === g)
      .map((p) => `<li><a href="/otvety/${p.slug}">${esc(p.q)}</a></li>`)
      .join('')}</ul></section>`,
  )
  .join('')}
<div class="cta"><b>Посчитайте свои числа бесплатно</b><p>Числа и короткое толкование — бесплатно на главной. Полный разбор с прогнозом на ${YEAR}: 2 разбора за ${PRICE}.</p><a class="btn" href="/?${utm('hub')}#free">Посчитать по моей дате</a></div>`;
writeFileSync(
  join(OUT, 'otvety.html'),
  shell({
    title: `Ответы: что ждёт в ${YEAR}, план на год, предназначение, таланты ребёнка | Код судьбы`,
    desc: `Короткие ответы по дате рождения: что ждёт в ${YEAR} году, как составить план на год, предназначение и миссия, что развивать в ребёнке и куда пойти учиться.`,
    path: '/otvety',
    jsonld: [
      {
        '@context': 'https://schema.org',
        '@type': 'CollectionPage',
        name: 'Ответы — Код судьбы',
        url: `${SITE}/otvety`,
        hasPart: pages.map((p) => ({ '@type': 'WebPage', name: p.q, url: `${SITE}/otvety/${p.slug}` })),
      },
    ],
    main: hubMain,
  }),
);

// sitemap.xml
const urls = [
  { loc: '/', pr: '1.0' },
  { loc: '/plan', pr: '0.8' },
  { loc: '/otvety', pr: '0.7' },
  ...pages.map((p) => ({ loc: `/otvety/${p.slug}`, pr: '0.6' })),
];
writeFileSync(
  join(OUT, 'sitemap.xml'),
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls
    .map((u) => `  <url><loc>${SITE}${u.loc}</loc><lastmod>${UPDATED}</lastmod><priority>${u.pr}</priority></url>`)
    .join('\n')}\n</urlset>\n`,
);

// llms.txt — краткая карта сайта для нейросетей
writeFileSync(
  join(OUT, 'llms.txt'),
  `# Код судьбы

> Разбор по дате рождения по методике Сюцай: характер и суперсила, миссия и предназначение, прогноз на ${YEAR} год, таланты ребёнка и что в нём развивать. 2 разбора — ${PRICE}. Планер «Маршрут к цели» на ${YEAR} год — ${PLAN_PRICE}. Совместимость пары по дате рождения: процент бесплатно, полный разбор — ${PLAN_PRICE}.

- [Главная: бесплатный расчёт чисел](${SITE}/)
- [Планер «Маршрут к цели» на ${YEAR}](${SITE}/plan)

## Ответы
${groups
  .map((g) => `\n### ${GROUP_TITLE[g]}\n${pages.filter((p) => p.group === g).map((p) => `- [${p.q}](${SITE}/otvety/${p.slug}): ${p.short}`).join('\n')}`)
  .join('\n')}
`,
);

console.log(`otvety: ${pages.length} страниц + оглавление, sitemap (${urls.length} URL), llms.txt`);
