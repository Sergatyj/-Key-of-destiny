import TermsLink from '../components/TermsLink';
import { useEffect, useMemo, useState } from 'react';
import { defaultTargetYear, parseDate } from '../../shared/suicai';
import { tr, useLang } from '../lang';
import LangSwitch from '../components/LangSwitch';
import { PLANNER_PRICE, PRICE_LABEL, loadLastSession, loadPendingDate, paymentUrl, savePendingDate } from '../api';
import PlannerShowcase from '../components/PlannerShowcase';
import CompatTeaser from '../components/CompatTeaser';
import Seal from '../components/Seal';
import { useReveal } from '../components/useReveal';

const YEAR = defaultTargetYear();

function PayButton({ className = '', children }: { className?: string; children?: React.ReactNode }) {
  const url = paymentUrl();
  const lang = useLang();
  return (
    <a
      className={`btn btn-gold btn-lg ${className}`}
      href={url || '#price'}
      onClick={(e) => {
        if (!url) {
          e.preventDefault();
          alert(tr(lang, 'Оплата скоро будет подключена.', 'Оплата незабаром буде підключена.', 'Płatność będzie dostępna wkrótce.'));
          return;
        }
        // Сначала дата рождения — потом оплата.
        const input = document.getElementById('hero-date') as HTMLInputElement | null;
        const d = input?.value || '';
        if (!parseDate(d)) {
          e.preventDefault();
          input?.scrollIntoView({ behavior: 'smooth', block: 'center' });
          window.setTimeout(() => input?.focus(), 400);
          document.getElementById('hero-date-card')?.classList.add('need');
          return;
        }
        savePendingDate(d);
      }}
    >
      {children || `${tr(lang, 'Получить разбор', 'Отримати розбір', 'Zamów analizę')} · ${PRICE_LABEL}`}
    </a>
  );
}

const FAQ = {
  ru: [
    ['Что такое Сюцай?', 'Сюцай — популярная методика психологии цифр. По дате рождения рассчитываются число сознания (по дню рождения), число миссии (по всей дате) и матрица цифр. Они описывают характер, таланты и жизненные задачи человека.'],
    ['Почему 2 разбора?', `За ${PRICE_LABEL} вы получаете 2 полноценных разбора. Например: один для себя с прогнозом на ${YEAR} год и второй — для ребёнка, супруга или подруги.`],
    ['Как получить разбор после оплаты?', 'После оплаты вы автоматически вернётесь на сайт. Введите имя и дату рождения — примерно через минуту разбор будет готов. Его можно скачать в PDF, распечатать или скопировать.'],
    ['Что если я закрою страницу?', 'Доступ и готовые разборы сохраняются на этом устройстве — просто откройте сайт снова. А скачанный PDF останется у вас навсегда.'],
    ['Это предсказание будущего?', 'Это инструмент самопознания: он подсвечивает сильные стороны и подходящие периоды для действий. Решения всегда остаются за вами.'],
  ],
  uk: [
    ['Що таке Сюцай?', 'Сюцай — популярна методика психології чисел. За датою народження розраховуються число свідомості (за днем народження), число місії (за всією датою) і матриця цифр. Вони описують характер, таланти й життєві завдання людини.'],
    ['Чому 2 розбори?', `За ${PRICE_LABEL} ви отримуєте 2 повноцінні розбори. Наприклад: один для себе з прогнозом на ${YEAR} рік, а другий — для дитини, чоловіка чи подруги.`],
    ['Як отримати розбір після оплати?', 'Після оплати ви автоматично повернетеся на сайт. Введіть ім\'я та дату народження — приблизно за хвилину розбір буде готовий. Його можна завантажити в PDF, роздрукувати або скопіювати.'],
    ['Що, якщо я закрию сторінку?', 'Доступ і готові розбори зберігаються на цьому пристрої — просто відкрийте сайт знову. А завантажений PDF залишиться у вас назавжди.'],
    ['Це передбачення майбутнього?', 'Це інструмент самопізнання: він підсвічує сильні сторони та сприятливі періоди для дій. Рішення завжди залишаються за вами.'],
  ],
  pl: [
    ['Czym jest Syucai?', 'Syucai to popularna metoda psychologii liczb. Na podstawie daty urodzenia oblicza się liczbę świadomości (z dnia urodzenia), liczbę misji (z całej daty) i matrycę cyfr. Opisują one charakter, talenty i zadania życiowe człowieka.'],
    ['Dlaczego 2 analizy?', `Za ${PRICE_LABEL} otrzymujesz 2 pełne analizy. Na przykład jedną dla siebie z prognozą na ${YEAR} rok, a drugą — dla dziecka, partnera lub przyjaciółki.`],
    ['Jak otrzymam analizę po płatności?', 'Po płatności automatycznie wrócisz na stronę. Wpisz imię i datę urodzenia — po około minucie analiza będzie gotowa. Możesz ją pobrać w PDF, wydrukować lub skopiować.'],
    ['Co, jeśli zamknę stronę?', 'Dostęp i gotowe analizy są zapisywane na tym urządzeniu — po prostu otwórz stronę ponownie. A pobrany PDF zostanie u Ciebie na zawsze.'],
    ['Czy to przepowiadanie przyszłości?', 'To narzędzie do poznawania siebie: podkreśla mocne strony i dobre okresy do działania. Decyzje zawsze należą do Ciebie.'],
  ],
};

export default function Landing() {
  const lang = useLang();
  useReveal([lang]);
  const hasAccess = useMemo(() => !!loadLastSession(), []);
  const [date, setDate] = useState(loadPendingDate);
  useEffect(() => {
    if (window.location.hash === '#compat') window.setTimeout(() => document.getElementById('compat')?.scrollIntoView({ block: 'start' }), 200);
  }, []);
  const [parallax, setParallax] = useState(0);
  const [nearPrice, setNearPrice] = useState(false);
  useEffect(() => {
    const on = () => {
      setParallax(Math.min(window.scrollY, 900));
      const pr = document.getElementById('price')?.getBoundingClientRect();
      const ft = document.querySelector('.footer')?.getBoundingClientRect();
      const vh = window.innerHeight;
      setNearPrice(!!pr && pr.top < vh && pr.bottom > 0 || !!ft && ft.top < vh);
    };
    window.addEventListener('scroll', on, { passive: true });
    return () => window.removeEventListener('scroll', on);
  }, []);

  return (
    <main>
      <LangSwitch />
      {hasAccess && (
        <a className="resume no-print" href="/success">
          {tr(lang, 'Ваши разборы и планы →', 'Ваші розбори та плани →', 'Twoje analizy i plany →')} <b>{tr(lang, 'открыть', 'відкрити', 'otwórz')}</b>
        </a>
      )}

      <section className="hero">
        <div className="hero-seal" style={{ transform: `translateY(${parallax * 0.25}px) scale(${1 - parallax / 3000})`, opacity: 1 - parallax / 1100 }}>
          <Seal />
        </div>
        <h1 className="hero-title">
          {tr(lang, 'Что ждёт вас', 'Що чекає на вас', 'Co czeka Cię')} <span className="gold-text">{tr(lang, 'в', 'у', 'w')} {YEAR}&nbsp;{tr(lang, 'году?', 'році?', 'roku?')}</span>
        </h1>
        <p className="hero-sub">
          {tr(
            lang,
            'Разбор по дате рождения по методике Сюцай: ваша миссия и предназначение, чем заниматься, чему учиться — и прогноз на год в деньгах, отношениях и здоровье. А ещё — какие таланты скрыты в ваших детях.',
            'Розбір за датою народження за методикою Сюцай: ваша місія та призначення, чим займатися, чого навчатися — і прогноз на рік у грошах, стосунках і здоров\'ї. А ще — які таланти приховані у ваших дітях.', 'Analiza daty urodzenia metodą Syucai: Twoja misja i przeznaczenie, czym się zajmować, czego się uczyć — oraz prognoza na rok: pieniądze, relacje i zdrowie. A także — jakie talenty kryją się w Twoich dzieciach.',
          )}
        </p>
        <form className="card hero-form" id="hero-date-card" onSubmit={(e) => e.preventDefault()}>
          <label htmlFor="hero-date">{tr(lang, 'Ваша дата рождения', 'Ваша дата народження', 'Twoja data urodzenia')}</label>
          <input
            id="hero-date"
            type="date"
            min="1900-01-01"
            max="2100-12-31"
            value={date}
            onChange={(e) => {
              setDate(e.target.value);
              document.getElementById('hero-date-card')?.classList.remove('need');
            }}
            required
          />
          <p className="need-hint">{tr(lang, 'Сначала введите дату рождения ↑', 'Спершу введіть дату народження ↑', 'Najpierw wpisz datę urodzenia ↑')}</p>
          <PayButton className="btn-block">{tr(lang, 'Получить полный разбор', 'Отримати повний розбір', 'Zamów pełną analizę')} · {PRICE_LABEL}</PayButton>
        </form>
        <p className="hero-note">{tr(lang, `2 разбора за ${PRICE_LABEL} — для себя и ребёнка · скачивание в PDF`, `2 розбори за ${PRICE_LABEL} — для себе й дитини · завантаження в PDF`, `2 analizy za ${PRICE_LABEL} — dla Ciebie i dziecka · do pobrania w PDF`)}</p>
        <div className="scroll-cue" aria-hidden>
          <span />
        </div>
      </section>

      <section className="section" id="what">
        <div className="section-head" data-reveal>
          <p className="eyebrow">{tr(lang, 'Что внутри', 'Що всередині', 'Co jest w środku')}</p>
          <h2>{tr(lang, 'Два разбора — для себя и для близких', 'Два розбори — для себе і для близьких', 'Dwie analizy — dla Ciebie i dla bliskich')}</h2>
        </div>
        <div className="grid-2">
          <div className="card feature" data-reveal>
            <div className="feature-icon" aria-hidden>☉</div>
            <h3>{tr(lang, 'Для себя', 'Для себе', 'Dla Ciebie')}</h3>
            <ul>
              {(lang === 'pl'
                ? ['Kim jesteś i na czym polega Twoja supermoc', 'Twoja misja i przeznaczenie', 'Czym się zajmować, aby się spełniać', 'Jakie umiejętności rozwijać i czego się uczyć', 'Mocne strony i co warto uzupełnić według matrycy', `Prognoza na ${YEAR}: pieniądze, relacje, zdrowie`, 'Prognoza według pór roku i najlepsze miesiące']
                : lang === 'uk'
                ? ['Хто ви і в чому ваша суперсила', 'Ваша місія та призначення', 'Чим займатися, щоб самореалізуватися', 'Які навички розвивати й чого навчатися', 'Сильні сторони і що «добрати» за матрицею', `Прогноз на ${YEAR}: гроші, стосунки, здоров'я`, 'Прогноз за сезонами та найкращі місяці']
                : ['Кто вы и в чём ваша суперсила', 'Ваша миссия и предназначение', 'Чем заниматься, чтобы самореализоваться', 'Какие навыки развивать и чему обучаться', 'Сильные стороны и что «добрать» по матрице', `Прогноз на ${YEAR}: деньги, отношения, здоровье`, 'Прогноз по сезонам и лучшие месяцы']
              ).map((x) => (
                <li key={x}>{x}</li>
              ))}
            </ul>
          </div>
          <div className="card feature" data-reveal>
            <div className="feature-icon" aria-hidden>☽</div>
            <h3>{tr(lang, 'Для ребёнка', 'Для дитини', 'Dla dziecka')}</h3>
            <ul>
              {(lang === 'pl'
                ? ['Charakter i naturalne talenty', 'Co rozwijać: kółka, zajęcia, hobby', 'Jak rozmawiać i motywować', 'Na co powinni zwrócić uwagę rodzice', 'Zawody przyszłości', `Prognoza dla dziecka na ${YEAR}`]
                : lang === 'uk'
                ? ['Характер і природні таланти', 'Що розвивати: гуртки, заняття, хобі', 'Як спілкуватися й мотивувати', 'На що звернути увагу батькам', 'Професії майбутнього', `Прогноз для дитини на ${YEAR}`]
                : ['Характер и природные таланты', 'Что развивать: кружки, занятия, хобби', 'Как общаться и мотивировать', 'На что обратить внимание родителям', 'Профессии будущего', `Прогноз для ребёнка на ${YEAR}`]
              ).map((x) => (
                <li key={x}>{x}</li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <section className="section" id="how">
        <div className="section-head" data-reveal>
          <p className="eyebrow">{tr(lang, 'Как это работает', 'Як це працює', 'Jak to działa')}</p>
          <h2>{tr(lang, 'Три шага до вашего кода', 'Три кроки до вашого коду', 'Trzy kroki do Twojego kodu')}</h2>
        </div>
        <ol className="steps">
          {(lang === 'pl'
            ? [
                ['Płatność', `${PRICE_LABEL} przez Stripe — karta, Apple Pay, Google Pay.`],
                ['Data urodzenia', 'Wpisz imię i datę — swoją lub dziecka.'],
                ['Twoja analiza', 'Piękna analiza na ekranie i w PDF do pobrania.'],
              ]
            : lang === 'uk'
            ? [
                ['Оплата', `${PRICE_LABEL} через Stripe — картка, Apple Pay, Google Pay.`],
                ['Дата народження', "Введіть ім'я та дату — свою або дитини."],
                ['Ваш розбір', 'Гарний розбір на екрані та в PDF для завантаження.'],
              ]
            : [
                ['Оплата', `${PRICE_LABEL} через Stripe — карта, Apple Pay, Google Pay.`],
                ['Дата рождения', 'Введите имя и дату — свою или ребёнка.'],
                ['Ваш разбор', 'Красивый разбор на экране и в PDF для скачивания.'],
              ]
          ).map(([t, d], i) => (
            <li className="step" key={t} data-reveal style={{ transitionDelay: `${i * 0.1}s` }}>
              <span className="step-num">{['一', '二', '三'][i]}</span>
              <div>
                <h3>{t}</h3>
                <p className="muted">{d}</p>
              </div>
            </li>
          ))}
        </ol>
      </section>

      <section className="section" id="price">
        <div className="card price" data-reveal>
          <p className="eyebrow">{tr(lang, 'Новогоднее предложение', 'Новорічна пропозиція', 'Oferta noworoczna')}</p>
          <div className="price-value">{PRICE_LABEL}</div>
          <p className="price-per">{tr(lang, 'за 2 персональных разбора', 'за 2 персональні розбори', 'za 2 osobiste analizy')}</p>
          <ul>
            {(lang === 'pl'
              ? ['Analiza metodą Syucai', `Prognoza na ${YEAR} rok`, 'Analiza dla dziecka', 'PDF do pobrania i druku']
              : lang === 'uk'
              ? ['Розбір за методикою Сюцай', `Прогноз на ${YEAR} рік`, 'Розбір для дитини', 'Завантаження в PDF і друк']
              : ['Разбор по методике Сюцай', `Прогноз на ${YEAR} год`, 'Разбор для ребёнка', 'Скачивание в PDF и печать']
            ).map((x) => (
              <li key={x}>{x}</li>
            ))}
          </ul>
          <PayButton />
          <p className="small muted">{tr(lang, 'Безопасная оплата через Stripe', 'Безпечна оплата через Stripe', 'Bezpieczna płatność przez Stripe')}</p>
        </div>
      </section>

      <section className="section" id="route">
        <div className="section-head" data-reveal>
          <p className="eyebrow">{tr(lang, 'Маршрут к цели', 'Маршрут до мети', 'Droga do celu')} · {YEAR}</p>
          <h2>{tr(lang, 'Знать свой код мало — нужен маршрут', 'Знати свій код замало — потрібен маршрут', 'Znać swój kod to za mało — potrzebna jest trasa')}</h2>
          <p className="muted">
            {tr(
              lang,
              'Персональный планер на год: ваша цель, 4 квартальных маяка и 12 месяцев конкретных шагов — с учётом вашего кода судьбы. До 25 страниц для печати.',
              'Персональний планер на рік: ваша мета, 4 квартальні маяки та 12 місяців конкретних кроків — з урахуванням вашого коду долі. До 25 сторінок для друку.', 'Osobisty planer na rok: Twój cel, 4 punkty orientacyjne kwartałów i 12 miesięcy konkretnych kroków — z uwzględnieniem Twojego kodu przeznaczenia. Do 25 stron do druku.',
            )}
          </p>
        </div>
        <PlannerShowcase />
        <div className="center route-cta" data-reveal>
          <a className="btn btn-gold btn-lg" href="/plan">
            {tr(lang, 'Как работает планер', 'Як працює планер', 'Jak działa planer')} · {PLANNER_PRICE}
          </a>
          <p className="small muted">
            {tr(lang, `Сессия с коучем по плану на год стоит в среднем 250 €. Ваш планер — ${PLANNER_PRICE}, прямо сейчас.`, `Сесія з коучем щодо плану на рік коштує в середньому 250 €. Ваш планер — ${PLANNER_PRICE}, просто зараз.`, `Sesja z coachem dotycząca planu na rok kosztuje średnio 250 €. Twój planer — ${PLANNER_PRICE}, od razu.`)}
          </p>
        </div>
      </section>

      <CompatTeaser />

      <section className="section" id="faq">
        <div className="section-head" data-reveal>
          <h2>{tr(lang, 'Вопросы', 'Питання', 'Pytania')}</h2>
        </div>
        <div className="faq">
          {FAQ[lang].map(([q, a]) => (
            <details className="card" key={q} data-reveal>
              <summary>{q}</summary>
              <p>{a}</p>
            </details>
          ))}
        </div>
      </section>

      <footer className="footer">
        <img src={lang === 'pl' ? '/seal-pl-256.png' : '/seal-256.png'} alt="" width={56} height={56} />
        <p>{tr(lang, 'Код судьбы', 'Код долі', 'Kod przeznaczenia')} · Prediction &amp; Destiny</p>
        {lang === 'ru' ? (
          <p className="small">
            <a href="/otvety">Ответы на частые вопросы: 2027 год, план на год, предназначение, таланты ребёнка</a>
          </p>
        ) : null}
        <p className="small muted">
          {tr(lang, 'Сервис носит информационно-развлекательный характер и не заменяет консультацию специалиста.', 'Сервіс має інформаційно-розважальний характер і не замінює консультацію фахівця.', 'Serwis ma charakter informacyjno-rozrywkowy i nie zastępuje konsultacji ze specjalistą.')}
        </p>
        <TermsLink />
      </footer>

      <div className={`sticky-cta no-print ${parallax > 520 && !nearPrice ? 'show' : ''}`}>
        <PayButton className="btn-block">
          {tr(lang, 'Получить разбор', 'Отримати розбір', 'Zamów analizę')} · {PRICE_LABEL}
        </PayButton>
      </div>
    </main>
  );
}
