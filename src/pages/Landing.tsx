import { useEffect, useMemo, useState } from 'react';
import { CONSCIOUSNESS, MISSION, PERSONAL_YEAR, calculate, defaultTargetYear, parseDate, type SuicaiCalc } from '../../shared/suicai';
import { PLANNER_PRICE, PRICE_LABEL, loadLastSession, loadPendingDate, paymentUrl, savePendingDate } from '../api';
import PlannerShowcase from '../components/PlannerShowcase';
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
      {children || `Получить разбор · ${PRICE_LABEL}`}
    </a>
  );
}

function FreeResult({ calc }: { calc: SuicaiCalc | null }) {
  useReveal([calc]);
  if (!calc) return null;
  return (
    <section className="section" id="free">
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
                <b>Полный разбор</b> — миссия и предназначение, чем заниматься, какие навыки развивать и чему учиться, прогноз на {calc.targetYear}: деньги, отношения, здоровье, лучшие месяцы. Для ребёнка — таланты, кружки и профессии будущего.
              </p>
              <PayButton>Открыть полный разбор · {PRICE_LABEL}</PayButton>
            </div>
          </div>
        </div>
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
  const [date, setDate] = useState(loadPendingDate);
  const [calc, setCalc] = useState<SuicaiCalc | null>(null);
  const showFree = () => {
    if (!parseDate(date)) {
      document.getElementById('hero-date-card')?.classList.add('need');
      document.getElementById('hero-date')?.focus();
      return;
    }
    savePendingDate(date);
    setCalc(calculate(date, YEAR));
    window.setTimeout(() => document.getElementById('free')?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 80);
  };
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
          Разбор по дате рождения по методике Сюцай: ваша миссия и предназначение, чем заниматься, чему учиться — и прогноз на год в деньгах, отношениях и здоровье. А ещё — какие таланты скрыты в ваших детях.
        </p>
        <form className="card hero-form" id="hero-date-card" onSubmit={(e) => e.preventDefault()}>
          <label htmlFor="hero-date">Ваша дата рождения</label>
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
          <p className="need-hint">Сначала введите дату рождения ↑</p>
          <PayButton className="btn-block">Получить полный разбор · {PRICE_LABEL}</PayButton>
          <button type="button" className="link-btn" onClick={showFree}>
            или бесплатно посмотреть мои числа →
          </button>
        </form>
        <p className="hero-note">2 разбора за {PRICE_LABEL} — для себя и ребёнка · PDF и отправка на почту</p>
        <div className="scroll-cue" aria-hidden>
          <span />
        </div>
      </section>

      <FreeResult calc={calc} />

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
              <li>Ваша миссия и предназначение</li>
              <li>Чем заниматься, чтобы самореализоваться</li>
              <li>Какие навыки развивать и чему обучаться</li>
              <li>Сильные стороны и что «добрать» по матрице</li>
              <li>Прогноз на {YEAR}: деньги, отношения, здоровье</li>
              <li>Прогноз по сезонам и лучшие месяцы</li>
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
        <div className="section-head" data-reveal>
          <p className="eyebrow">Маршрут к цели · {YEAR}</p>
          <h2>Знать свой код мало — нужен маршрут</h2>
          <p className="muted">
            Персональный планер на год: ваша цель, 4 квартальных маяка и 12 месяцев конкретных шагов — с учётом вашего кода судьбы. 17 страниц для печати.
          </p>
        </div>
        <PlannerShowcase />
        <div className="center route-cta" data-reveal>
          <a className="btn btn-gold btn-lg" href="/plan">
            Как работает планер · {PLANNER_PRICE}
          </a>
          <p className="small muted">Сессия с коучем по плану на год стоит в среднем 250 €. Ваш планер — {PLANNER_PRICE}, прямо сейчас.</p>
        </div>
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
