import { useEffect, useMemo, useState } from 'react';
import { CONSCIOUSNESS, MISSION, PERSONAL_YEAR, calculate, defaultTargetYear, parseDate, type SuicaiCalc } from '../../shared/suicai';
import { PLANNER_PRICE, PRICE_LABEL, loadLastSession, paymentUrl } from '../api';
import { MatrixGrid, Medallions } from '../components/NumbersView';
import Seal from '../components/Seal';
import { useReveal } from '../components/useReveal';

const YEAR = defaultTargetYear();

function PayButton({ className = '', children }: { className?: string; children?: React.ReactNode }) {
  const url = paymentUrl();
  return (
    <a
      className={`btn btn-gold btn-lg ${className}`}
      href={url || '#price'}
      onClick={(e) => {
        if (!url) {
          e.preventDefault();
          alert('Оплата скоро будет подключена.');
        }
      }}
    >
      {children || `Получить разбор · ${PRICE_LABEL}`}
    </a>
  );
}

function FreeCalc() {
  const [date, setDate] = useState('');
  const [calc, setCalc] = useState<SuicaiCalc | null>(null);
  const [err, setErr] = useState('');
  useReveal([calc]);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!parseDate(date)) return setErr('Введите корректную дату рождения');
    setErr('');
    setCalc(calculate(date, YEAR));
    setTimeout(() => document.getElementById('free-result')?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 60);
  };

  return (
    <section className="section" id="free">
      <div className="section-head" data-reveal>
        <p className="eyebrow">Бесплатно · за 5 секунд</p>
        <h2>Рассчитайте свои числа</h2>
        <p className="muted">Введите дату рождения — свою или ребёнка — и посмотрите базовый код судьбы.</p>
      </div>
      <form className="card calc-form" onSubmit={submit} data-reveal>
        <label htmlFor="free-date">Дата рождения</label>
        <div className="row">
          <input id="free-date" type="date" min="1900-01-01" max="2100-12-31" value={date} onChange={(e) => setDate(e.target.value)} required />
          <button className="btn btn-gold">Рассчитать</button>
        </div>
        {err && <p className="error">{err}</p>}
      </form>

      {calc && (
        <div id="free-result" className="free-result">
          <div data-reveal>
            <Medallions calc={calc} />
          </div>
          <div className="card" data-reveal>
            <h3 className="card-title">
              Сознание {calc.consciousness} — {CONSCIOUSNESS[calc.consciousness].title}
            </h3>
            <p>{CONSCIOUSNESS[calc.consciousness].text}</p>
            <h3 className="card-title">
              Миссия {calc.mission} — {MISSION[calc.mission].title}
            </h3>
            <p>{MISSION[calc.mission].text}</p>
            <h3 className="card-title">
              {calc.targetYear}: {PERSONAL_YEAR[calc.personalYear].title}
            </h3>
            <p>{PERSONAL_YEAR[calc.personalYear].text}</p>
          </div>
          <div className="card" data-reveal>
            <h3 className="card-title">Матрица вашей даты</h3>
            <MatrixGrid calc={calc} />
          </div>
          <div className="card locked" data-reveal>
            <div className="locked-blur" aria-hidden>
              <p>Деньги и реализация: ваш доход растёт там, где вы…</p>
              <p>Прогноз по сезонам: зима — время…, весна приносит…</p>
              <p>Три лучших месяца года для важных решений: …</p>
            </div>
            <div className="locked-cta">
              <p>
                <b>Полный разбор</b> — деньги, отношения, прогноз на {calc.targetYear} по сезонам и лучшие месяцы. Для ребёнка — таланты, кружки и профессии будущего.
              </p>
              <PayButton>Открыть полный разбор · {PRICE_LABEL}</PayButton>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}

const FAQ = [
  ['Что такое Сюцай?', 'Сюцай — популярная методика психологии цифр. По дате рождения рассчитываются число сознания (по дню рождения), число миссии (по всей дате) и матрица цифр. Они описывают характер, таланты и жизненные задачи человека.'],
  ['Почему 2 разбора?', `За ${PRICE_LABEL} вы получаете 2 полноценных разбора. Например: один для себя с прогнозом на ${YEAR} год и второй — для ребёнка, супруга или подруги.`],
  ['Как получить разбор после оплаты?', 'После оплаты вы автоматически вернётесь на сайт. Введите имя и дату рождения — через полминуты разбор будет готов. Его можно скачать в PDF, распечатать, скопировать или отправить себе на почту.'],
  ['Что если я закрою страницу?', 'Доступ и готовые разборы сохраняются на этом устройстве — просто откройте сайт снова. А PDF на почте останется у вас навсегда.'],
  ['Это предсказание будущего?', 'Это инструмент самопознания: он подсвечивает сильные стороны и подходящие периоды для действий. Решения всегда остаются за вами.'],
];

export default function Landing() {
  useReveal();
  const hasAccess = useMemo(() => !!loadLastSession(), []);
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
      {hasAccess && (
        <a className="resume no-print" href="/success">
          Ваши разборы и планы → <b>открыть</b>
        </a>
      )}

      <section className="hero">
        <div className="hero-seal" style={{ transform: `translateY(${parallax * 0.25}px) scale(${1 - parallax / 3000})`, opacity: 1 - parallax / 1100 }}>
          <Seal />
        </div>
        <h1 className="hero-title">
          Что ждёт вас <span className="gold-text">в {YEAR}&nbsp;году?</span>
        </h1>
        <p className="hero-sub">
          Персональный разбор по дате рождения по методике Сюцай: ваша суперсила, миссия, деньги и прогноз на год. А ещё — какие таланты скрыты в ваших детях.
        </p>
        <div className="hero-cta">
          <PayButton />
          <a className="btn btn-ghost" href="#free">
            Бесплатно рассчитать числа
          </a>
        </div>
        <p className="hero-note">2 разбора за {PRICE_LABEL} · PDF и отправка на почту</p>
        <div className="scroll-cue" aria-hidden>
          <span />
        </div>
      </section>

      <FreeCalc />

      <section className="section" id="what">
        <div className="section-head" data-reveal>
          <p className="eyebrow">Что внутри</p>
          <h2>Два разбора — для себя и для близких</h2>
        </div>
        <div className="grid-2">
          <div className="card feature" data-reveal>
            <div className="feature-icon" aria-hidden>☉</div>
            <h3>Для себя</h3>
            <ul>
              <li>Кто вы и в чём ваша суперсила</li>
              <li>Миссия и предназначение</li>
              <li>Сильные стороны и что «добрать» по матрице</li>
              <li>Деньги: где ваш доход</li>
              <li>Отношения и окружение</li>
              <li>Прогноз на {YEAR} по сезонам и лучшие месяцы</li>
            </ul>
          </div>
          <div className="card feature" data-reveal>
            <div className="feature-icon" aria-hidden>☽</div>
            <h3>Для ребёнка</h3>
            <ul>
              <li>Характер и природные таланты</li>
              <li>Что развивать: кружки, занятия, хобби</li>
              <li>Как общаться и мотивировать</li>
              <li>На что обратить внимание родителям</li>
              <li>Профессии будущего</li>
              <li>Прогноз для ребёнка на {YEAR}</li>
            </ul>
          </div>
        </div>
      </section>

      <section className="section" id="how">
        <div className="section-head" data-reveal>
          <p className="eyebrow">Как это работает</p>
          <h2>Три шага до вашего кода</h2>
        </div>
        <ol className="steps">
          {[
            ['Оплата', `${PRICE_LABEL} через Stripe — карта, Apple Pay, Google Pay.`],
            ['Дата рождения', 'Введите имя и дату — свою или ребёнка.'],
            ['Ваш разбор', 'Красивый разбор на экране, в PDF и на почте.'],
          ].map(([t, d], i) => (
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
          <p className="eyebrow">Новогоднее предложение</p>
          <div className="price-value">{PRICE_LABEL}</div>
          <p className="price-per">за 2 персональных разбора</p>
          <ul>
            <li>Разбор по методике Сюцай</li>
            <li>Прогноз на {YEAR} год</li>
            <li>Разбор для ребёнка</li>
            <li>PDF, печать и отправка на почту</li>
          </ul>
          <PayButton />
          <p className="small muted">Безопасная оплата через Stripe</p>
        </div>
      </section>

      <section className="section" id="route">
        <a className="card route-teaser" href="/plan" data-reveal>
          <span className="route-icon" aria-hidden>⚓︎</span>
          <span>
            <span className="eyebrow">Новое · Маршрут к цели {YEAR}</span>
            <b>Почему цели на Новый год не сбываются — и как проложить свой курс</b>
            <span className="muted">Персональный план на год: цель, 4 квартальных маяка и 12 месяцев шагов с учётом вашего кода. PDF для печати — {PLANNER_PRICE}.</span>
            <span className="route-more">Читать →</span>
          </span>
        </a>
      </section>

      <section className="section" id="faq">
        <div className="section-head" data-reveal>
          <h2>Вопросы</h2>
        </div>
        <div className="faq">
          {FAQ.map(([q, a]) => (
            <details className="card" key={q} data-reveal>
              <summary>{q}</summary>
              <p>{a}</p>
            </details>
          ))}
        </div>
      </section>

      <footer className="footer">
        <img src="/seal-256.png" alt="" width={56} height={56} />
        <p>Код судьбы · Prediction &amp; Destiny</p>
        <p className="small muted">Сервис носит информационно-развлекательный характер и не заменяет консультацию специалиста.</p>
      </footer>

      <div className={`sticky-cta no-print ${parallax > 520 && !nearPrice ? 'show' : ''}`}>
        <PayButton className="btn-block">Получить разбор · {PRICE_LABEL}</PayButton>
      </div>
    </main>
  );
}
