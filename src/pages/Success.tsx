import TermsLink from '../components/TermsLink';
import { useEffect, useState } from 'react';
import type { PlannerInput } from '../../shared/planner';
import { formatDateRu, parseDate, type ReportKind } from '../../shared/suicai';
import {
  PLANNER_PRICE,
  PRICE_LABEL,
  createCompat,
  createPlanner,
  loadCompats,
  loadPendingCompat,
  saveCompat,
  type SavedCompat,
  createReport,
  getSession,
  loadLastSession,
  loadPendingDate,
  loadPlanners,
  loadReports,
  loadSessionId,
  paymentUrl,
  savePlanner,
  saveReport,
  saveLastSession,
  saveSessionId,
  type Product,
  type SavedPlanner,
  type SavedReport,
  type SessionInfo,
} from '../api';
import PlannerForm from '../components/PlannerForm';
import PlannerView from '../components/PlannerView';
import CompatView from '../components/CompatView';
import CompatFields from '../components/CompatFields';
import type { CompatInput } from '../../shared/compat';
import ReportView from '../components/ReportView';
import Seal from '../components/Seal';
import Decoding from '../components/Spinner';
import OfferBanner from '../components/OfferBanner';
import { useReveal } from '../components/useReveal';
import { tr, useLang } from '../lang';

type State = 'checking' | 'nosession' | 'error' | 'ready' | 'generating' | 'report' | 'planner' | 'compat';

function initialSession(): string | null {
  const fromUrl = new URLSearchParams(window.location.search).get('session_id');
  if (fromUrl && /^[A-Za-z0-9_-]{4,260}$/.test(fromUrl)) {
    saveLastSession(fromUrl);
    window.history.replaceState(null, '', '/success'); // не оставляем ID оплаты в адресной строке и истории
    return fromUrl;
  }
  return loadLastSession() || loadSessionId('reports') || loadSessionId('planner');
}

export function Upsell({ product }: { product: Product }) {
  const lang = useLang();
  if (product === 'planner') {
    return (
      <section className="card upsell no-print" data-reveal>
        <p className="eyebrow">{tr(lang, 'Следующий шаг', 'Наступний крок', 'Następny krok')}</p>
        <h2>{tr(lang, 'Знать свой код мало — нужен маршрут', 'Знати свій код замало — потрібен маршрут', 'Znać swój kod to za mało — potrzebna jest trasa')}</h2>
        <p>
          {tr(
            lang,
            'Капитан без проложенного курса болтается от берега к берегу. Получите персональный план на год: цель, 4 квартальные цели и 12 месяцев шагов — с учётом вашего кода судьбы. Красивый PDF для печати.',
            'Капітана без прокладеного курсу кидає від берега до берега. Отримайте персональний план на рік: мета, 4 квартальні цілі та 12 місяців кроків — з урахуванням вашого коду долі. Гарний PDF для друку.', 'Kapitan bez wyznaczonego kursu dryfuje od brzegu do brzegu. Zamów osobisty plan na rok: cel, 4 cele kwartalne i 12 miesięcy kroków — z uwzględnieniem Twojego kodu przeznaczenia. Piękny PDF do druku.',
          )}
        </p>
        <a className="btn btn-gold btn-lg" href="/plan">
          {tr(lang, 'Проложить маршрут на год', 'Прокласти маршрут на рік', 'Wyznacz trasę na rok')} · {PLANNER_PRICE}
        </a>
      </section>
    );
  }
  return (
    <section className="card upsell no-print" data-reveal>
      <p className="eyebrow">{tr(lang, 'Дополните маршрут', 'Доповніть маршрут', 'Uzupełnij swoją trasę')}</p>
      <h2>{tr(lang, 'Узнайте свой код судьбы — и код ваших детей', 'Дізнайтеся свій код долі — і код ваших дітей', 'Poznaj swój kod przeznaczenia — i kod swoich dzieci')}</h2>
      <p>
        {tr(
          lang,
          '2 персональных разбора по методике Сюцай: суперсила, миссия, прогноз на год. Для детей — таланты и что развивать.',
          '2 персональні розбори за методикою Сюцай: суперсила, місія, прогноз на рік. Для дітей — таланти й що розвивати.', '2 osobiste analizy metodą Syucai: supermoc, misja, prognoza na rok. Dla dzieci — talenty i co rozwijać.',
        )}
      </p>
      <a className="btn btn-gold btn-lg" href="/">
        {tr(lang, '2 разбора', '2 розбори', '2 analizy')} · {PRICE_LABEL}
      </a>
    </section>
  );
}

export default function Success() {
  const lang = useLang();
  const [sessionId] = useState(initialSession);
  const [state, setState] = useState<State>(sessionId ? 'checking' : 'nosession');
  const [info, setInfo] = useState<SessionInfo | null>(null);
  const [error, setError] = useState('');
  const [reports, setReports] = useState<SavedReport[]>(loadReports);
  const [planners, setPlanners] = useState<SavedPlanner[]>(loadPlanners);
  const [current, setCurrent] = useState<SavedReport | null>(null);
  const [currentPlanner, setCurrentPlanner] = useState<SavedPlanner | null>(null);
  const [compats, setCompats] = useState<SavedCompat[]>(loadCompats);
  const [currentCompat, setCurrentCompat] = useState<SavedCompat | null>(null);
  const [pair, setPair] = useState<Partial<CompatInput>>(loadPendingCompat);

  const [name, setName] = useState('');
  const [date, setDate] = useState(loadPendingDate);
  const [kind, setKind] = useState<ReportKind>('self');
  useReveal([state, lang]);

  const refresh = () => {
    if (!sessionId) return;
    setState('checking');
    getSession(sessionId)
      .then((s) => {
        setInfo(s);
        saveSessionId(sessionId, s.product);
        setState('ready');
      })
      .catch((e) => {
        setError(e.message);
        setState('error');
      });
  };
  useEffect(refresh, [sessionId]);

  const submitReport = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!sessionId) return;
    if (!name.trim()) return setError(tr(lang, 'Укажите имя', "Вкажіть ім'я", 'Podaj imię'));
    if (!parseDate(date)) return setError(tr(lang, 'Укажите корректную дату рождения', 'Вкажіть правильну дату народження', 'Podaj poprawną datę urodzenia'));
    setError('');
    setState('generating');
    window.scrollTo({ top: 0, behavior: 'smooth' });
    try {
      const res = await createReport(sessionId, name.trim(), date, kind, lang);
      const saved = { report: res.report, token: res.token };
      saveReport(saved);
      setReports(loadReports());
      setCurrent(saved);
      setInfo((i) => (i ? { ...i, remaining: res.remaining, used: i.limit - res.remaining } : i));
      setState('report');
      setName('');
      setDate('');
    } catch (err: any) {
      setError(err.message);
      setState('ready');
    }
  };

  const submitPlanner = async (input: PlannerInput) => {
    if (!sessionId) return;
    setError('');
    setState('generating');
    window.scrollTo({ top: 0, behavior: 'smooth' });
    try {
      const res = await createPlanner(sessionId, input, lang);
      const saved = { planner: res.planner, token: res.token };
      savePlanner(saved);
      setPlanners(loadPlanners());
      setCurrentPlanner(saved);
      setInfo((i) => (i ? { ...i, remaining: res.remaining, used: i.limit - res.remaining } : i));
      setState('planner');
    } catch (err: any) {
      setError(err.message);
      setState('ready');
    }
  };

  const submitCompat = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!sessionId) return;
    if (!(pair.nameA || '').trim() || !(pair.nameB || '').trim()) return setError(tr(lang, 'Укажите оба имени', 'Вкажіть обидва імені', 'Podaj oba imiona'));
    if (!parseDate(pair.dateA || '') || !parseDate(pair.dateB || '')) return setError(tr(lang, 'Укажите обе даты рождения', 'Вкажіть обидві дати народження', 'Podaj obie daty urodzenia'));
    setError('');
    setState('generating');
    window.scrollTo({ top: 0, behavior: 'smooth' });
    try {
      const res = await createCompat(sessionId, pair as CompatInput, lang);
      const saved = { compat: res.compat, token: res.token };
      saveCompat(saved);
      setCompats(loadCompats());
      setCurrentCompat(saved);
      setInfo((i) => (i ? { ...i, remaining: res.remaining, used: i.limit - res.remaining } : i));
      setState('compat');
    } catch (err: any) {
      setError(err.message);
      setState('ready');
    }
  };

  const open = (s: SavedReport | SavedPlanner | SavedCompat) => {
    if ('compat' in s) {
      setCurrentCompat(s);
      setState('compat');
    } else if ('report' in s) {
      setCurrent(s);
      setState('report');
    } else {
      setCurrentPlanner(s);
      setState('planner');
    }
    window.scrollTo({ top: 0 });
  };

  const SavedList = () =>
    reports.length + planners.length + compats.length > 0 ? (
      <section className="card" data-reveal>
        <h3 className="card-title">{tr(lang, 'Ваши документы', 'Ваші документи', 'Twoje dokumenty')}</h3>
        <div className="saved">
          {compats.map((s) => (
            <button key={s.compat.id} className="saved-item" onClick={() => open(s)}>
              <span className="saved-kind">♡</span>
              <span>
                <b>
                  {s.compat.input.nameA} + {s.compat.input.nameB}
                </b>
                <small>{tr(lang, 'Совместимость', 'Сумісність', 'Dopasowanie')} · {s.compat.calc.score}%</small>
              </span>
              <span className="saved-open">{tr(lang, 'Открыть →', 'Відкрити →', 'Otwórz →')}</span>
            </button>
          ))}
          {planners.map((s) => (
            <button key={s.planner.id} className="saved-item" onClick={() => open(s)}>
              <span className="saved-kind">⚓︎</span>
              <span>
                <b>{tr(lang, 'Маршрут к цели', 'Маршрут до мети', 'Droga do celu')} {s.planner.year}</b>
                <small>{s.planner.input.name}</small>
              </span>
              <span className="saved-open">{tr(lang, 'Открыть →', 'Відкрити →', 'Otwórz →')}</span>
            </button>
          ))}
          {reports.map((s) => (
            <button key={s.report.id} className="saved-item" onClick={() => open(s)}>
              <span className="saved-kind">{s.report.kind === 'child' ? '☽' : '☉'}</span>
              <span>
                <b>{s.report.name}</b>
                <small>{formatDateRu(s.report.calc.birthDate)}</small>
              </span>
              <span className="saved-open">{tr(lang, 'Открыть →', 'Відкрити →', 'Otwórz →')}</span>
            </button>
          ))}
        </div>
      </section>
    ) : null;

  const product: Product = info?.product || 'reports';
  const BuyMore = () =>
    paymentUrl(product) ? (
      <a className="btn btn-gold" href={paymentUrl(product)}>
        {product === 'planner' ? `${tr(lang, 'Ещё один планер', 'Ще один планер', 'Jeszcze jeden planer')} · ${PLANNER_PRICE}` : `${tr(lang, 'Купить ещё 2 разбора', 'Купити ще 2 розбори', 'Kup jeszcze 2 analizy')} · ${PRICE_LABEL}`}
      </a>
    ) : null;

  return (
    <main className="page">
      <nav className="topbar no-print">
        <a href="/" className="brand">
          <img src={lang === 'pl' ? '/seal-pl-256.png' : '/seal-256.png'} alt="" width={36} height={36} />
          <span>{tr(lang, 'Код судьбы', 'Код долі', 'Kod przeznaczenia')}</span>
        </a>
        {info && state !== 'checking' && (
          <span className="credits" title={tr(lang, 'Осталось по этой оплате', 'Залишилося за цією оплатою', 'Pozostało w ramach tej płatności')}>
            {info.demo ? tr(lang, 'ДЕМО · ', 'ДЕМО · ', 'DEMO · ') : ''}
            {info.product === 'planner' ? tr(lang, 'планеров', 'планерів', 'planerów') : info.product === 'compat' ? tr(lang, 'совместимость', 'сумісність', 'dopasowanie') : tr(lang, 'разборов', 'розборів', 'analiz')}: <b>{info.remaining}</b>
          </span>
        )}
      </nav>

      {(state === 'checking' || state === 'generating') && <Decoding mode={state === 'generating' && product === 'planner' ? 'planner' : 'report'} />}

      {state === 'nosession' && (
        <section className="card center" data-reveal>
          <Seal size="sm" />
          <h1>{tr(lang, 'Документы откроются после оплаты', 'Документи відкриються після оплати', 'Dokumenty otworzą się po dokonaniu płatności')}</h1>
          <p className="muted">{tr(lang, 'Выберите, что вам нужно:', 'Оберіть, що вам потрібно:', 'Wybierz, czego potrzebujesz:')}</p>
          <div className="stack-btns">
            <a className="btn btn-gold" href="/">
              {tr(lang, '2 разбора по дате рождения', '2 розбори за датою народження', '2 analizy daty urodzenia')} · {PRICE_LABEL}
            </a>
            <a className="btn btn-ghost" href="/plan">
              {tr(lang, 'Маршрут к цели на год', 'Маршрут до мети на рік', 'Droga do celu na rok')} · {PLANNER_PRICE}
            </a>
            <a className="btn btn-ghost" href="/#compat">
              {tr(lang, 'Совместимость пары', 'Сумісність пари', 'Dopasowanie pary')} · {PLANNER_PRICE}
            </a>
          </div>
          <SavedList />
        </section>
      )}

      {state === 'error' && (
        <section className="card center" data-reveal>
          <h1>{tr(lang, 'Не удалось проверить оплату', 'Не вдалося перевірити оплату', 'Nie udało się sprawdzić płatności')}</h1>
          <p className="error">{error}</p>
          <p className="muted">
            {tr(
              lang,
              'Если оплата прошла только что, подождите минуту и нажмите «Проверить снова». Если проблема осталась — напишите нам и приложите чек от Stripe.',
              'Якщо оплата пройшла щойно, зачекайте хвилину й натисніть «Перевірити знову». Якщо проблема залишилася — напишіть нам і додайте чек від Stripe.', 'Jeśli płatność została dokonana przed chwilą, odczekaj minutę i kliknij „Sprawdź ponownie”. Jeśli problem nie zniknie — napisz do nas i dołącz potwierdzenie ze Stripe.',
            )}
          </p>
          <button className="btn btn-gold" onClick={refresh}>
            {tr(lang, 'Проверить снова', 'Перевірити знову', 'Sprawdź ponownie')}
          </button>
          <SavedList />
        </section>
      )}

      {state === 'report' && current && (
        <>
          <ReportView saved={current} />
          <OfferBanner />
          <div className="after-report no-print">
            {info?.product === 'reports' && info.remaining > 0 ? (
              <button className="btn btn-gold btn-lg" onClick={() => setState('ready')}>
                {tr(lang, 'Сделать ещё разбор (осталось', 'Зробити ще розбір (залишилося', 'Przygotuj kolejną analizę (pozostało')} {info.remaining})
              </button>
            ) : (
              <SavedList />
            )}
          </div>
        </>
      )}

      {state === 'compat' && currentCompat && (
        <>
          <CompatView saved={currentCompat} />
          <Upsell product="planner" />
          <Upsell product="reports" />
        </>
      )}

      {state === 'planner' && currentPlanner && (
        <>
          <PlannerView saved={currentPlanner} />
          <Upsell product="reports" />
        </>
      )}

      {state === 'ready' && info && (
        <>
          <section className="section-head center" data-reveal>
            <Seal size="sm" />
            <p className="eyebrow">{tr(lang, 'Спасибо за оплату', 'Дякуємо за оплату', 'Dziękujemy za płatność')}</p>
            <h1>
              {info.remaining <= 0 ? (
                info.product === 'planner'
                  ? tr(lang, 'Ваш планер уже создан', 'Ваш планер уже створено', 'Twój planer jest już gotowy')
                  : info.product === 'compat'
                    ? tr(lang, 'Разбор совместимости уже создан', 'Розбір сумісності вже створено', 'Analiza dopasowania jest już gotowa')
                    : tr(lang, 'Все разборы использованы', 'Усі розбори використано', 'Wszystkie analizy zostały wykorzystane')
              ) : info.product === 'compat' ? (
                <>
                  {tr(lang, 'Узнаем', 'Дізнаємося', 'Sprawdźmy')} <span className="gold-text">{tr(lang, 'совместимость вашей пары', 'сумісність вашої пари', 'dopasowanie Waszej pary')}</span>
                </>
              ) : info.product === 'planner' ? (
                <>
                  {tr(lang, 'Проложим ваш', 'Прокладемо ваш', 'Wyznaczmy Twoją')} <span className="gold-text">{tr(lang, 'маршрут к цели', 'маршрут до мети', 'drogę do celu')}</span>
                </>
              ) : (
                <>
                  {tr(lang, 'Доступно разборов:', 'Доступно розборів:', 'Dostępne analizy:')} <span className="gold-text">{info.remaining}</span>
                </>
              )}
            </h1>
          </section>

          {info.remaining > 0 && info.product === 'planner' && <PlannerForm onSubmit={submitPlanner} error={error} />}

          {info.remaining > 0 && info.product === 'compat' && (
            <form className="card order-form" onSubmit={submitCompat} data-reveal>
              <CompatFields v={pair} set={(k, val) => setPair({ ...pair, [k]: val })} prefix="sc" />
              {error && <p className="error">{error}</p>}
              <button className="btn btn-gold btn-lg btn-block">{tr(lang, 'Получить разбор пары', 'Отримати розбір пари', 'Przygotuj analizę pary')}</button>
              <p className="small muted center">{tr(lang, 'Подготовка займёт 1–2 минуты. Не закрывайте страницу.', 'Підготовка займе 1–2 хвилини. Не закривайте сторінку.', 'Przygotowanie potrwa 1–2 minuty. Nie zamykaj strony.')}</p>
            </form>
          )}

          {info.remaining > 0 && info.product === 'reports' && (
            <form className="card order-form" onSubmit={submitReport} data-reveal>
              <div className="kind-switch" role="radiogroup" aria-label={tr(lang, 'Для кого разбор', 'Для кого розбір', 'Dla kogo analiza')}>
                <button type="button" role="radio" aria-checked={kind === 'self'} className={kind === 'self' ? 'on' : ''} onClick={() => setKind('self')}>
                  ☉ {tr(lang, 'Для себя', 'Для себе', 'Dla Ciebie')}
                </button>
                <button type="button" role="radio" aria-checked={kind === 'child'} className={kind === 'child' ? 'on' : ''} onClick={() => setKind('child')}>
                  ☽ {tr(lang, 'Для ребёнка', 'Для дитини', 'Dla dziecka')}
                </button>
              </div>
              <label htmlFor="name">{kind === 'child' ? tr(lang, 'Имя ребёнка', "Ім'я дитини", 'Imię dziecka') : tr(lang, 'Ваше имя', "Ваше ім'я", 'Twoje imię')}</label>
              <input id="name" autoComplete={kind === 'self' ? 'given-name' : 'off'} maxLength={60} value={name} onChange={(e) => setName(e.target.value)} placeholder={kind === 'child' ? tr(lang, 'Например, Мария', 'Наприклад, Марія', 'Na przykład Maria') : tr(lang, 'Например, Анна', 'Наприклад, Анна', 'Na przykład Anna')} required />
              <label htmlFor="dob">{tr(lang, 'Дата рождения', 'Дата народження', 'Data urodzenia')}</label>
              <input id="dob" type="date" min="1900-01-01" max="2100-12-31" value={date} onChange={(e) => setDate(e.target.value)} required />
              {error && <p className="error">{error}</p>}
              <button className="btn btn-gold btn-lg btn-block">{tr(lang, 'Получить разбор', 'Отримати розбір', 'Zamów analizę')}</button>
              <p className="small muted center">
                {tr(lang, 'Будет использован 1 разбор из', 'Буде використано 1 розбір із', 'Zostanie wykorzystana 1 analiza z')} {info.remaining}.
              </p>
            </form>
          )}

          {info.product === 'reports' && <OfferBanner />}

          {info.remaining <= 0 && (
            <div className="center" data-reveal>
              <BuyMore />
            </div>
          )}

          <SavedList />
        </>
      )}
      <TermsLink />
    </main>
  );
}
