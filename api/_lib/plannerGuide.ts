// Общее содержание планера «Маршрут к цели» — для печатного (scripts/blank-planner.ts) и для планера покупателей (plannerPdf.ts).
import type { Lang } from '../../shared/lang.js';

export type Recipe = { n: number; title: string; why: string; steps: string[]; sign: string };

export interface Guide {
  howTo: [string, string][];
  ritualTitle: string;
  ritual: string;
  codeWhy: string[];
  codeNote: string;
  read: string;
  moneyLine: string;
  millionLine: string;
  digits: Record<number, [string, string]>; // что даёт / если нет — что делать
  recipes: Record<number, Recipe>;
  rules: string[];
  millionHow: string;
}

const RU: Guide = {
  howTo: [
    ['1. Пункт назначения', 'Главная цель года по 4 вопросам: что хочу, когда (точная дата), для чего, чтобы что. Цель, записанная с датой, работает — «что написано пером…».'],
    ['2. Мой код', 'Ваша матрица по дате рождения: какие качества даны от рождения, а какие нужно наработать. Отсюда — 2–3 главные привычки на год.'],
    ['3. Карта маршрута', 'Планируем от конца (декабрь стоит сверху): сначала результат к 31 декабря, потом что должно быть к концу ноября, октября… и так до января. Это обратное планирование.'],
    ['4. Шторма', 'Заранее записаны главные препятствия и что вы сделаете, когда они появятся: «Если…, то я…».'],
    ['5. Месяцы', 'В начале месяца — результат месяца и 3–5 действий. Каждое воскресенье — 20 минут: отметить сделанное и вписать задачи на неделю. В конце месяца — итоги.'],
    ['6. Привычки', 'Выберите 2–3 привычки (например: записывать цели, спорт, одно действие к цели в день) и отмечайте их каждый вечер в трекере.'],
  ],
  ritualTitle: 'Ритуал капитана · каждое воскресенье, 20 минут',
  ritual: '1. Отметить, что сделано за неделю.   2. Сравнить сделанное с результатом месяца.   3. Выбрать 3 главных действия на следующую неделю.   4. Вписать их в календарь с конкретным временем.   5. Поблагодарить себя за прогресс.',
  codeWhy: [
    'Дата рождения — это ваш «стартовый набор». В ней есть цифры, которые даны вам от рождения: эти качества даются легко. А есть цифры, которых в дате нет: эти качества не врождённые, их нужно нарабатывать привычками. Именно они чаще всего и мешают добиться цели.',
    'Зачем это нужно: вы видите свои сильные стороны и 2–3 привычки, которых не хватает. Эти привычки вписывайте в трекер каждого месяца — и цель года будет даваться легче.',
  ],
  codeNote: 'Пустая клетка — не приговор, а подсказка: над чем работать в этом году.',
  read: 'Пустая клетка — качество нужно нарабатывать.   Одна цифра — качество есть.   Две и больше — качество усилено, это ваша сильная сторона.',
  moneyLine: 'Линия денег 1-4-7 (нижний ряд): «Я — ставлю цель — быстро делаю». Когда в ней есть все три цифры, человеку легче превращать желания в результат и деньги.',
  millionLine: 'Линия миллионера 1-4-7 + 8-9 (нижний ряд и правый столбец): действие (9) и труд (8) — это «двигатель», энергия (7) — «топливо», цель (4) — «пункт назначения», «Я» (1) — «водитель».',
  digits: {
    1: ['«Я», стратегия, умение опираться на себя и принимать решения', 'принимать решения письменно и со сроком; 30–40 минут в день на свой проект'],
    2: ['понимание, чего я хочу; умение видеть возможности', 'режим сна, прогулки без телефона, 3 главные задачи в день'],
    3: ['анализ, знания, интерес к новому', 'учиться по своей теме и объяснять другим то, что узнал'],
    4: ['цели и планирование — умение превратить желание в план', 'записывать цели по 4 вопросам'],
    5: ['общение, связи, умение договариваться', 'каждую неделю новые знакомства и разговоры о своём деле'],
    6: ['доведение дел до результата, наставничество', 'работать отрезками по 25 минут и в конце дня писать короткий итог'],
    7: ['энергия и «толчок» — силы, чтобы быстро действовать', 'регулярная физическая нагрузка: спорт, ходьба, движение'],
    8: ['трудолюбие, внимание к деталям, порядок', 'личный бюджет и «15 минут порядка» каждый день'],
    9: ['действие — привычка делать, а не откладывать', 'каждый день одно конкретное действие к цели, пусть маленькое'],
  },
  recipes: {
    1: { n: 1, title: '«Я», опора на себя', why: 'Без единицы человек ждёт разрешения, совета или «удобного момента» и отдаёт решения другим. Деньги не идут к тому, кто не решает сам.', steps: ['Каждое решение записывайте: что решил и к какому сроку сделаю.', '30–40 минут в день — только на свой проект, до всех остальных дел.', 'Найдите человека, перед которым раз в неделю отчитываетесь о сделанном.'], sign: 'вы сами назначаете сроки и держите слово перед собой.' },
    2: { n: 2, title: 'понимание своих желаний', why: 'Без двойки трудно понять, чего на самом деле хочется, и легко жить чужими целями.', steps: ['Режим сна и прогулки без телефона — тишина помогает услышать себя.', 'Каждое утро — 3 главные задачи дня, не больше.', 'Раз в неделю отвечайте письменно: чего я хочу на самом деле?'], sign: 'вы легко отличаете свои желания от навязанных.' },
    3: { n: 3, title: 'анализ и знания', why: 'Без тройки решения принимаются «на эмоциях», а опыт не превращается в знания.', steps: ['Учитесь по своей теме: книга, курс, наставник.', 'Объясняйте другим то, что узнали, — так знание закрепляется.', 'К каждой цели задавайте вопросы «для чего?» и «чтобы что?».'], sign: 'вы можете объяснить, почему делаете именно так.' },
    4: { n: 4, title: 'цели и планирование', why: 'Без четвёрки желания остаются мечтами: «хочу больше денег» — это не цель. Нет пункта назначения — энергия и труд уходят «вообще».', steps: ['Запишите главную цель по 4 вопросам: что хочу, когда (точная дата), для чего, чтобы что.', 'Разбейте её на результаты по месяцам — страница «Карта маршрута».', 'Каждое воскресенье 20 минут: сверка с планом и задачи на неделю.'], sign: 'вы в любой момент можете назвать свою цель, дату и результат этого месяца.' },
    5: { n: 5, title: 'общение и связи', why: 'Без пятёрки человек всё делает в одиночку, а большие деньги почти всегда приходят через людей.', steps: ['Каждую неделю — новые знакомства и разговоры о своём деле.', 'Раз в неделю — обзор: какие разговоры принесли результат.', 'Просите о помощи и рекомендациях — это нормально.'], sign: 'у вас появляются люди, которые сами приводят клиентов и возможности.' },
    6: { n: 6, title: 'доведение до результата', why: 'Без шестёрки много начинаний и мало законченного; результат «почти готов», но не приносит плодов.', steps: ['Работайте отрезками: 25 минут дела, 5 минут отдыха.', 'В конце дня — итог в 5–7 строк: что закончено.', 'Не начинайте новое, пока не закончено старое.'], sign: 'список «начатого» становится короче, а «сделанного» — длиннее.' },
    7: { n: 7, title: 'энергия, «толчок»', why: 'Без семёрки цель есть, а сил её делать нет: лень, усталость, «начну с понедельника». Семёрка — топливо, на котором едет весь план.', steps: ['Физическая нагрузка минимум 3 раза в неделю: спорт, бег, быстрая ходьба, плавание.', 'Сон в одно и то же время, вода, меньше экрана вечером.', 'Самую важную задачу дня делайте в часы, когда больше всего сил.'], sign: 'после нагрузки появляется желание действовать, а не лечь на диван.' },
    8: { n: 8, title: 'труд, детали, порядок', why: 'Без восьмёрки трудно доводить работу до качества и держать порядок в деньгах: начато много, закончено мало, деньги «утекают».', steps: ['Ведите личный бюджет: все доходы и расходы раз в неделю.', '«15 минут порядка» каждый день — стол, почта, документы.', 'Глубоко освойте одно ремесло, за которое платят.'], sign: 'вы знаете, сколько заработали и потратили за месяц, и закрываете начатое.' },
    9: { n: 9, title: 'действие', why: 'Без девятки человек долго думает, готовится и откладывает. Мысли не приносят денег — приносят действия.', steps: ['Каждый день — одно конкретное действие к цели, пусть на 15 минут.', 'Правило двух минут: если дело занимает меньше 2 минут — сделать сразу.', 'Отмечайте действия в трекере привычек: цепочку не разрывать.'], sign: 'в трекере нет пустых дней больше двух подряд.' },
  },
  rules: [
    'Нарабатывайте не больше 2–3 цифр одновременно — начните с линии денег.',
    'Первые изменения — через 3–4 недели, устойчивая привычка — через 8–12 недель.',
    'Работает связка: привычка + окружение + отчёт перед кем-то.',
    'Отмечайте выбранные привычки в трекере каждого месяца.',
  ],
  millionHow: 'Действие (9) и труд (8) — это «двигатель», энергия (7) — «топливо», цель (4) — «пункт назначения», ваше «Я» (1) — «водитель». Когда все пять на месте, энергия действия и труда идёт прямо в цель — и цель начинает сбываться.',
};

const UK: Guide = {
  howTo: [
    ['1. Пункт призначення', 'Головна мета року за 4 питаннями: що хочу, коли (точна дата), навіщо, щоб що. Мета, записана з датою, працює.'],
    ['2. Мій код', 'Ваша матриця за датою народження: які якості дано від народження, а які треба напрацювати. Звідси — 2–3 головні звички на рік.'],
    ['3. Карта маршруту', 'Плануємо від кінця (грудень стоїть угорі): спершу результат до 31 грудня, потім що має бути до кінця листопада, жовтня… і так до січня. Це зворотне планування.'],
    ['4. Шторми', 'Заздалегідь записано головні перешкоди й що ви зробите, коли вони з\'являться: «Якщо…, то я…».'],
    ['5. Місяці', 'На початку місяця — результат місяця і 3–5 дій. Щонеділі — 20 хвилин: позначити зроблене й вписати завдання на тиждень. Наприкінці місяця — підсумки.'],
    ['6. Звички', 'Оберіть 2–3 звички (наприклад: записувати цілі, спорт, одна дія до мети щодня) і позначайте їх щовечора в трекері.'],
  ],
  ritualTitle: 'Ритуал капітана · щонеділі, 20 хвилин',
  ritual: '1. Позначити, що зроблено за тиждень.   2. Порівняти зроблене з результатом місяця.   3. Обрати 3 головні дії на наступний тиждень.   4. Вписати їх у календар з конкретним часом.   5. Подякувати собі за прогрес.',
  codeWhy: [
    'Дата народження — це ваш «стартовий набір». У ній є цифри, які дано вам від народження: ці якості даються легко. А є цифри, яких у даті немає: ці якості не вроджені, їх треба напрацьовувати звичками. Саме вони найчастіше й заважають досягти мети.',
    'Навіщо це потрібно: ви бачите свої сильні сторони і 2–3 звички, яких бракує. Ці звички вписуйте в трекер кожного місяця — і мета року даватиметься легше.',
  ],
  codeNote: 'Порожня клітинка — не вирок, а підказка: над чим працювати цього року.',
  read: 'Порожня клітинка — якість треба напрацьовувати.   Одна цифра — якість є.   Дві й більше — якість посилена, це ваша сильна сторона.',
  moneyLine: 'Лінія грошей 1-4-7 (нижній ряд): «Я — ставлю мету — швидко роблю». Коли в ній є всі три цифри, людині легше перетворювати бажання на результат і гроші.',
  millionLine: 'Лінія мільйонера 1-4-7 + 8-9 (нижній ряд і правий стовпчик): дія (9) і праця (8) — «двигун», енергія (7) — «пальне», мета (4) — «пункт призначення», «Я» (1) — «водій».',
  digits: {
    1: ['«Я», стратегія, уміння спиратися на себе й ухвалювати рішення', 'ухвалювати рішення письмово й зі строком; 30–40 хвилин на день на свій проєкт'],
    2: ['розуміння, чого я хочу; уміння бачити можливості', 'режим сну, прогулянки без телефона, 3 головні завдання на день'],
    3: ['аналіз, знання, інтерес до нового', 'навчатися за своєю темою й пояснювати іншим те, що дізнався'],
    4: ['цілі й планування — уміння перетворити бажання на план', 'записувати цілі за 4 питаннями'],
    5: ['спілкування, зв\'язки, уміння домовлятися', 'щотижня нові знайомства й розмови про свою справу'],
    6: ['доведення справ до результату, наставництво', 'працювати відрізками по 25 хвилин і наприкінці дня писати короткий підсумок'],
    7: ['енергія й «поштовх» — сили, щоб швидко діяти', 'регулярне фізичне навантаження: спорт, ходьба, рух'],
    8: ['працьовитість, увага до деталей, порядок', 'особистий бюджет і «15 хвилин порядку» щодня'],
    9: ['дія — звичка робити, а не відкладати', 'щодня одна конкретна дія до мети, хай маленька'],
  },
  recipes: {
    1: { n: 1, title: '«Я», опора на себе', why: 'Без одиниці людина чекає дозволу, поради чи «зручного моменту» й віддає рішення іншим. Гроші не йдуть до того, хто не вирішує сам.', steps: ['Кожне рішення записуйте: що вирішив і до якого строку зроблю.', '30–40 хвилин на день — тільки на свій проєкт, до всіх інших справ.', 'Знайдіть людину, перед якою раз на тиждень звітуєте про зроблене.'], sign: 'ви самі призначаєте строки й тримаєте слово перед собою.' },
    2: { n: 2, title: 'розуміння своїх бажань', why: 'Без двійки важко зрозуміти, чого насправді хочеться, і легко жити чужими цілями.', steps: ['Режим сну й прогулянки без телефона — тиша допомагає почути себе.', 'Щоранку — 3 головні завдання дня, не більше.', 'Раз на тиждень відповідайте письмово: чого я насправді хочу?'], sign: 'ви легко відрізняєте свої бажання від нав\'язаних.' },
    3: { n: 3, title: 'аналіз і знання', why: 'Без трійки рішення ухвалюються «на емоціях», а досвід не перетворюється на знання.', steps: ['Навчайтеся за своєю темою: книжка, курс, наставник.', 'Пояснюйте іншим те, що дізналися, — так знання закріплюється.', 'До кожної мети ставте питання «навіщо?» і «щоб що?».'], sign: 'ви можете пояснити, чому робите саме так.' },
    4: { n: 4, title: 'цілі й планування', why: 'Без четвірки бажання лишаються мріями: «хочу більше грошей» — це не мета. Немає пункту призначення — енергія й праця йдуть «загалом».', steps: ['Запишіть головну мету за 4 питаннями: що хочу, коли (точна дата), навіщо, щоб що.', 'Розбийте її на результати за місяцями — сторінка «Карта маршруту».', 'Щонеділі 20 хвилин: звірка з планом і завдання на тиждень.'], sign: 'ви будь-коли можете назвати свою мету, дату й результат цього місяця.' },
    5: { n: 5, title: 'спілкування й зв\'язки', why: 'Без п\'ятірки людина все робить сама, а великі гроші майже завжди приходять через людей.', steps: ['Щотижня — нові знайомства й розмови про свою справу.', 'Раз на тиждень — огляд: які розмови дали результат.', 'Просіть про допомогу й рекомендації — це нормально.'], sign: 'у вас з\'являються люди, які самі приводять клієнтів і можливості.' },
    6: { n: 6, title: 'доведення до результату', why: 'Без шістки багато починань і мало завершеного; результат «майже готовий», але не приносить плодів.', steps: ['Працюйте відрізками: 25 хвилин справи, 5 хвилин відпочинку.', 'Наприкінці дня — підсумок у 5–7 рядків: що завершено.', 'Не починайте нове, доки не завершено старе.'], sign: 'список «розпочатого» коротшає, а «зробленого» — довшає.' },
    7: { n: 7, title: 'енергія, «поштовх»', why: 'Без сімки мета є, а сил її робити немає: лінь, утома, «почну з понеділка». Сімка — пальне, на якому їде весь план.', steps: ['Фізичне навантаження щонайменше 3 рази на тиждень: спорт, біг, швидка ходьба, плавання.', 'Сон в один і той самий час, вода, менше екрана ввечері.', 'Найважливіше завдання дня робіть у години, коли найбільше сил.'], sign: 'після навантаження з\'являється бажання діяти, а не лягти на диван.' },
    8: { n: 8, title: 'праця, деталі, порядок', why: 'Без вісімки важко доводити роботу до якості й тримати порядок у грошах: розпочато багато, завершено мало, гроші «витікають».', steps: ['Ведіть особистий бюджет: усі доходи й витрати раз на тиждень.', '«15 хвилин порядку» щодня — стіл, пошта, документи.', 'Глибоко опануйте одне ремесло, за яке платять.'], sign: 'ви знаєте, скільки заробили й витратили за місяць, і завершуєте розпочате.' },
    9: { n: 9, title: 'дія', why: 'Без дев\'ятки людина довго думає, готується й відкладає. Думки не приносять грошей — приносять дії.', steps: ['Щодня — одна конкретна дія до мети, хай на 15 хвилин.', 'Правило двох хвилин: якщо справа займає менше 2 хвилин — зробити одразу.', 'Позначайте дії в трекері звичок: ланцюжок не розривати.'], sign: 'у трекері немає порожніх днів більше двох поспіль.' },
  },
  rules: [
    'Напрацьовуйте не більше 2–3 цифр одночасно — почніть із лінії грошей.',
    'Перші зміни — за 3–4 тижні, стійка звичка — за 8–12 тижнів.',
    'Працює зв\'язка: звичка + оточення + звіт перед кимось.',
    'Позначайте обрані звички в трекері кожного місяця.',
  ],
  millionHow: 'Дія (9) і праця (8) — «двигун», енергія (7) — «пальне», мета (4) — «пункт призначення», ваше «Я» (1) — «водій». Коли всі п\'ять на місці, енергія дії й праці йде просто в мету — і мета починає здійснюватися.',
};

const PL: Guide = {
  howTo: [
    ['1. Punkt docelowy', 'Główny cel roku według 4 pytań: czego chcę, kiedy (dokładna data), po co, co mi to da. Cel zapisany z datą naprawdę działa.'],
    ['2. Mój kod', 'Twoja matryca z daty urodzenia: jakie cechy masz od urodzenia, a jakie trzeba wypracować. Stąd 2–3 główne nawyki na rok.'],
    ['3. Mapa trasy', 'Planujemy od końca (grudzień jest na górze): najpierw rezultat na 31 grudnia, potem to, co ma być gotowe do końca listopada, października… i tak do stycznia. To planowanie wsteczne.'],
    ['4. Sztormy', 'Z góry zapisane są główne przeszkody i to, co zrobisz, gdy się pojawią: „Jeśli…, to…”.'],
    ['5. Miesiące', 'Na początku miesiąca — wynik miesiąca i 3–5 działań. W każdą niedzielę 20 minut: odhacz zrobione i wpisz zadania na tydzień. Na koniec miesiąca — podsumowanie.'],
    ['6. Nawyki', 'Wybierz 2–3 nawyki (na przykład: zapisywanie celów, sport, jedno działanie dziennie w stronę celu) i odhaczaj je co wieczór w trackerze.'],
  ],
  ritualTitle: 'Rytuał kapitana · w każdą niedzielę, 20 minut',
  ritual: '1. Odhacz, co udało się zrobić w tym tygodniu.   2. Porównaj to z wynikiem miesiąca.   3. Wybierz 3 główne działania na kolejny tydzień.   4. Wpisz je do kalendarza z konkretną godziną.   5. Podziękuj sobie za postęp.',
  codeWhy: [
    'Data urodzenia to Twój „zestaw startowy”. Są w niej cyfry dane Ci od urodzenia: te cechy przychodzą z łatwością. Są też cyfry, których w dacie nie ma: te cechy nie są wrodzone, trzeba je wypracować nawykami. To właśnie ich brak najczęściej przeszkadza w osiągnięciu celu.',
    'Po co to wiedzieć: widzisz swoje mocne strony i 2–3 nawyki, których Ci brakuje. Wpisuj je do trackera w każdym miesiącu — a droga do celu roku będzie łatwiejsza.',
  ],
  codeNote: 'Puste pole to nie wyrok, lecz podpowiedź: nad czym pracować w tym roku.',
  read: 'Puste pole — cechę trzeba wypracować.   Jedna cyfra — cecha jest.   Dwie i więcej — cecha jest wzmocniona, to Twoja mocna strona.',
  moneyLine: 'Linia pieniędzy 1-4-7 (dolny rząd): „Ja — stawiam cel — szybko działam”. Gdy są w niej wszystkie trzy cyfry, łatwiej zamieniać pragnienia w rezultat i pieniądze.',
  millionLine: 'Linia milionera 1-4-7 + 8-9 (dolny rząd i prawa kolumna): działanie (9) i praca (8) to „silnik”, energia (7) — „paliwo”, cel (4) — „punkt docelowy”, „Ja” (1) — „kierowca”.',
  digits: {
    1: ['„Ja”, strategia, umiejętność polegania na sobie i podejmowania decyzji', 'podejmuj decyzje na piśmie i z terminem; 30–40 minut dziennie na własny projekt'],
    2: ['rozumienie, czego chcę; umiejętność dostrzegania możliwości', 'stałe pory snu, spacery bez telefonu, 3 główne zadania dziennie'],
    3: ['analiza, wiedza, ciekawość nowego', 'ucz się w swojej dziedzinie i wyjaśniaj innym to, czego się uczysz'],
    4: ['cele i planowanie — umiejętność zamiany pragnienia w plan', 'zapisuj cele według 4 pytań'],
    5: ['komunikacja, kontakty, umiejętność dogadywania się', 'co tydzień nowe znajomości i rozmowy o tym, co robisz'],
    6: ['doprowadzanie spraw do rezultatu, mentoring', 'pracuj w blokach po 25 minut i na koniec dnia zapisuj krótkie podsumowanie'],
    7: ['energia i „impuls” — siła, by szybko działać', 'regularna aktywność fizyczna: sport, spacery, ruch'],
    8: ['pracowitość, dbałość o szczegóły, porządek', 'budżet osobisty i „15 minut porządku” każdego dnia'],
    9: ['działanie — nawyk robienia, a nie odkładania', 'każdego dnia jedno konkretne działanie w stronę celu, nawet małe'],
  },
  recipes: {
    1: { n: 1, title: '„Ja”, oparcie w sobie', why: 'Bez jedynki czeka się na pozwolenie, radę lub „dogodny moment” i oddaje decyzje innym. Pieniądze nie przychodzą do tych, którzy nie decydują sami.', steps: ['Zapisuj każdą decyzję: co postanawiasz i do kiedy to zrobisz.', '30–40 minut dziennie — tylko na własny projekt, przed wszystkimi innymi sprawami.', 'Znajdź osobę, której raz w tygodniu zdajesz relację z tego, co zrobione.'], sign: 'sam(a) wyznaczasz terminy i dotrzymujesz słowa danego sobie.' },
    2: { n: 2, title: 'rozumienie własnych pragnień', why: 'Bez dwójki trudno zrozumieć, czego naprawdę się chce, i łatwo żyć cudzymi celami.', steps: ['Stałe pory snu i spacery bez telefonu — cisza pomaga usłyszeć siebie.', 'Każdego ranka — 3 główne zadania dnia, nie więcej.', 'Raz w tygodniu odpowiadaj na piśmie: czego naprawdę chcę?'], sign: 'łatwo odróżniasz swoje pragnienia od narzuconych.' },
    3: { n: 3, title: 'analiza i wiedza', why: 'Bez trójki decyzje zapadają „pod wpływem emocji”, a doświadczenie nie zamienia się w wiedzę.', steps: ['Ucz się w swojej dziedzinie: książka, kurs, mentor.', 'Wyjaśniaj innym to, czego się uczysz — tak wiedza się utrwala.', 'Przy każdym celu pytaj: „po co?” i „co mi to da?”.'], sign: 'umiesz wyjaśnić, dlaczego robisz to właśnie tak.' },
    4: { n: 4, title: 'cele i planowanie', why: 'Bez czwórki pragnienia pozostają marzeniami: „chcę więcej pieniędzy” to nie cel. Bez punktu docelowego energia i praca idą w próżnię.', steps: ['Zapisz główny cel według 4 pytań: czego chcę, kiedy (dokładna data), po co, co mi to da.', 'Rozbij go na wyniki miesięcy — strona „Mapa trasy”.', 'W każdą niedzielę 20 minut: porównanie z planem i zadania na tydzień.'], sign: 'w każdej chwili umiesz podać swój cel, datę i wynik tego miesiąca.' },
    5: { n: 5, title: 'komunikacja i kontakty', why: 'Bez piątki robi się wszystko w pojedynkę, a duże pieniądze prawie zawsze przychodzą przez ludzi.', steps: ['Co tydzień — nowe znajomości i rozmowy o tym, co robisz.', 'Raz w tygodniu — przegląd: które rozmowy przyniosły rezultat.', 'Proś o pomoc i polecenia — to normalne.'], sign: 'pojawiają się ludzie, którzy sami przyprowadzają klientów i możliwości.' },
    6: { n: 6, title: 'doprowadzanie do rezultatu', why: 'Bez szóstki dużo się zaczyna, a mało kończy; rezultat jest „prawie gotowy”, ale nie przynosi owoców.', steps: ['Pracuj w blokach: 25 minut pracy, 5 minut odpoczynku.', 'Na koniec dnia — podsumowanie w 5–7 linijkach: co jest skończone.', 'Nie zaczynaj nowego, dopóki stare nie jest skończone.'], sign: 'lista „zaczęte” robi się krótsza, a „zrobione” — dłuższa.' },
    7: { n: 7, title: 'energia, „impuls”', why: 'Bez siódemki cel jest, ale nie ma siły go realizować: lenistwo, zmęczenie, „zacznę od poniedziałku”. Siódemka to paliwo, na którym jedzie cały plan.', steps: ['Aktywność fizyczna co najmniej 3 razy w tygodniu: sport, bieganie, szybki marsz, pływanie.', 'Sen o stałej porze, woda, mniej ekranów wieczorem.', 'Najważniejsze zadanie dnia wykonuj w godzinach, gdy masz najwięcej sił.'], sign: 'po wysiłku pojawia się chęć do działania, a nie do leżenia na kanapie.' },
    8: { n: 8, title: 'praca, szczegóły, porządek', why: 'Bez ósemki trudno dopracować rzeczy i utrzymać porządek w pieniądzach: dużo zaczęte, mało skończone, pieniądze „uciekają”.', steps: ['Prowadź budżet osobisty: wszystkie dochody i wydatki raz w tygodniu.', '„15 minut porządku” każdego dnia — biurko, poczta, dokumenty.', 'Dogłębnie opanuj jeden fach, za który ludzie płacą.'], sign: 'znasz swoje dochody i wydatki z całego miesiąca i kończysz to, co zaczęte.' },
    9: { n: 9, title: 'działanie', why: 'Bez dziewiątki długo się myśli, przygotowuje i odkłada. Myśli nie przynoszą pieniędzy — przynoszą je działania.', steps: ['Każdego dnia jedno konkretne działanie w stronę celu, choćby na 15 minut.', 'Zasada dwóch minut: jeśli coś zajmuje mniej niż 2 minuty — zrób to od razu.', 'Odhaczaj działania w trackerze nawyków: nie przerywaj łańcucha.'], sign: 'w trackerze nie ma więcej niż dwóch pustych dni z rzędu.' },
  },
  rules: [
    'Wypracowuj nie więcej niż 2–3 cyfry naraz — zacznij od linii pieniędzy.',
    'Pierwsze zmiany — po 3–4 tygodniach, trwały nawyk — po 8–12 tygodniach.',
    'Działa połączenie: nawyk + otoczenie + zdawanie komuś relacji.',
    'Odhaczaj wybrane nawyki w trackerze w każdym miesiącu.',
  ],
  millionHow: 'Działanie (9) i praca (8) to „silnik”, energia (7) — „paliwo”, cel (4) — „punkt docelowy”, Twoje „Ja” (1) — „kierowca”. Gdy cała piątka jest na miejscu, energia działania i pracy płynie prosto do celu — i cel zaczyna się spełniać.',
};

export const guide = (lang: Lang): Guide => (lang === 'uk' ? UK : lang === 'pl' ? PL : RU);

/** Приоритет привычек: сначала 4 и 7, потом недостающие цифры линии миллионера, потом остальные. */
export function priorityDigits(missing: number[]): number[] {
  const order = [4, 7, 1, 9, 8, 5, 6, 3, 2];
  return order.filter((d) => missing.includes(d));
}
