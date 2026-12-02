import { useEffect, useState } from 'react';
import type { PlannerInput } from '../../shared/planner';
import { formatDateRu, parseDate, type ReportKind } from '../../shared/suicai';
import {
  PLANNER_PRICE,
  PRICE_LABEL,
  createPlanner,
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
import ReportView from '../components/ReportView';
import Seal from '../components/Seal';
import Decoding from '../components/Spinner';
import OfferBanner from '../components/OfferBanner';
import { offerSecondsLeft, startOffer } from '../offer';
import { useReveal } from '../components/useReveal';

type State = 'checking' | 'nosession' | 'error' | 'ready' | 'generating' | 'report' | 'planner';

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
  if (product === 'planner') {
    return (
      <section className="card upsell no-print" data-reveal>
        <p className="eyebrow">Следующий шаг</p>
        <h2>Знать свой код мало — нужен маршрут</h2>
        <p>
          Капитан без проложенного курса болтается от берега к берегу. Получите персональный план на год: цель, 4 квартальные вехи и 12 месяцев шагов — с
          учётом вашего кода судьбы. Красивый PDF для печати.
        </p>
        <a className="btn btn-gold btn-lg" href="/plan">
          Проложить маршрут на год · {PLANNER_PRICE}
        </a>
      </section>
    );
  }
  return (
    <section className="card upsell no-print" data-reveal>
      <p className="eyebrow">Дополните маршрут</p>
      <h2>Узнайте свой код судьбы — и код ваших детей</h2>
      <p>2 персональных разбора по методике Сюцай: суперсила, миссия, прогноз на год. Для детей — таланты и что развивать.</p>
      <a className="btn btn-gold btn-lg" href="/">
        2 разбора · {PRICE_LABEL}
      </a>
    </section>
  );
}

export default function Success() {
  const [sessionId] = useState(initialSession);
  const [state, setState] = useState<State>(sessionId ? 'checking' : 'nosession');
  const [info, setInfo] = useState<SessionInfo | null>(null);
  const [error, setError] = useState('');
  const [reports, setReports] = useState<SavedReport[]>(loadReports);
  const [planners, setPlanners] = useState<SavedPlanner[]>(loadPlanners);
  const [current, setCurrent] = useState<SavedReport | null>(null);
  const [currentPlanner, setCurrentPlanner] = useState<SavedPlanner | null>(null);

  const [name, setName] = useState('');
  const [date, setDate] = useState(loadPendingDate);
  const [kind, setKind] = useState<ReportKind>('self');
  useReveal([state]);

  const refresh = () => {
    if (!sessionId) return;
    setState('checking');
    getSession(sessionId)
      .then((s) => {
        setInfo(s);
        saveSessionId(sessionId, s.product);
        if (s.product === 'reports') startOffer(sessionId);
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
    if (!name.trim()) return setError('Укажите имя');
    if (!parseDate(date)) return setError('Укажите корректную дату рождения');
    setError('');
    setState('generating');
    window.scrollTo({ top: 0, behavior: 'smooth' });
    try {
      const res = await createReport(sessionId, name.trim(), date, kind);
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
      const res = await createPlanner(sessionId, input);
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

  const open = (s: SavedReport | SavedPlanner) => {
    if ('report' in s) {
      setCurrent(s);
      setState('report');
    } else {
      setCurrentPlanner(s);
      setState('planner');
    }
    window.scrollTo({ top: 0 });
  };

  const SavedList = () =>
    reports.length + planners.length > 0 ? (
      <section className="card" data-reveal>
        <h3 className="card-title">Ваши документы</h3>
        <div className="saved">
          {planners.map((s) => (
            <button key={s.planner.id} className="saved-item" onClick={() => open(s)}>
              <span className="saved-kind">⚓︎</span>
              <span>
                <b>Маршрут к цели {s.planner.year}</b>
                <small>{s.planner.input.name}</small>
              </span>
              <span className="saved-open">Открыть →</span>
            </button>
          ))}
          {reports.map((s) => (
            <button key={s.report.id} className="saved-item" onClick={() => open(s)}>
              <span className="saved-kind">{s.report.kind === 'child' ? '☽' : '☉'}</span>
              <span>
                <b>{s.report.name}</b>
                <small>{formatDateRu(s.report.calc.birthDate)}</small>
              </span>
              <span className="saved-open">Открыть →</span>
            </button>
          ))}
        </div>
      </section>
    ) : null;

  const product: Product = info?.product || 'reports';
  const BuyMore = () =>
    paymentUrl(product) ? (
      <a className="btn btn-gold" href={paymentUrl(product)}>
        {product === 'planner' ? `Ещё один планер · ${PLANNER_PRICE}` : `Купить ещё 2 разбора · ${PRICE_LABEL}`}
      </a>
    ) : null;

  return (
    <main className="page">
      <nav className="topbar no-print">
        <a href="/" className="brand">
          <img src="/seal-256.png" alt="" width={36} height={36} />
          <span>Код судьбы</span>
        </a>
        {info && state !== 'checking' && (
          <span className="credits" title="Осталось по этой оплате">
            {info.demo ? 'ДЕМО · ' : ''}
            {info.product === 'planner' ? 'планеров' : 'разборов'}: <b>{info.remaining}</b>
          </span>
        )}
      </nav>

      {(state === 'checking' || state === 'generating') && <Decoding mode={state === 'generating' && product === 'planner' ? 'planner' : 'report'} />}

      {state === 'nosession' && (
        <section className="card center" data-reveal>
          <Seal size="sm" />
          <h1>Документы откроются после оплаты</h1>
          <p className="muted">Выберите, что вам нужно:</p>
          <div className="stack-btns">
            <a className="btn btn-gold" href="/">
              2 разбора по дате рождения · {PRICE_LABEL}
            </a>
            <a className="btn btn-ghost" href="/plan">
              Маршрут к цели на год · {PLANNER_PRICE}
            </a>
          </div>
          <SavedList />
        </section>
      )}

      {state === 'error' && (
        <section className="card center" data-reveal>
          <h1>Не удалось проверить оплату</h1>
          <p className="error">{error}</p>
          <p className="muted">Если оплата прошла только что, подождите минуту и нажмите «Проверить снова». Если проблема осталась — напишите нам и приложите чек от Stripe.</p>
          <button className="btn btn-gold" onClick={refresh}>
            Проверить снова
          </button>
          <SavedList />
        </section>
      )}

      {state === 'report' && current && (
        <>
          <ReportView saved={current} defaultEmail={info?.email} />
          <div className="after-report no-print">
            {info?.product === 'reports' && info.remaining > 0 ? (
              <button className="btn btn-gold btn-lg" onClick={() => setState('ready')}>
                Сделать ещё разбор (осталось {info.remaining})
              </button>
            ) : (
              <SavedList />
            )}
          </div>
          {offerSecondsLeft() > 0 ? <OfferBanner /> : <Upsell product="planner" />}
        </>
      )}

      {state === 'planner' && currentPlanner && (
        <>
          <PlannerView saved={currentPlanner} defaultEmail={info?.email} />
          <Upsell product="reports" />
        </>
      )}

      {state === 'ready' && info && (
        <>
          <section className="section-head center" data-reveal>
            <Seal size="sm" />
            <p className="eyebrow">Спасибо за оплату</p>
            <h1>
              {info.remaining <= 0 ? (
                info.product === 'planner' ? 'Ваш планер уже создан' : 'Все разборы использованы'
              ) : info.product === 'planner' ? (
                <>
                  Проложим ваш <span className="gold-text">маршрут к цели</span>
                </>
              ) : (
                <>
                  Доступно разборов: <span className="gold-text">{info.remaining}</span>
                </>
              )}
            </h1>
          </section>

          {info.remaining > 0 && info.product === 'planner' && <PlannerForm onSubmit={submitPlanner} error={error} />}

          {info.remaining > 0 && info.product === 'reports' && (
            <form className="card order-form" onSubmit={submitReport} data-reveal>
              <div className="kind-switch" role="radiogroup" aria-label="Для кого разбор">
                <button type="button" role="radio" aria-checked={kind === 'self'} className={kind === 'self' ? 'on' : ''} onClick={() => setKind('self')}>
                  ☉ Для себя
                </button>
                <button type="button" role="radio" aria-checked={kind === 'child'} className={kind === 'child' ? 'on' : ''} onClick={() => setKind('child')}>
                  ☽ Для ребёнка
                </button>
              </div>
              <label htmlFor="name">{kind === 'child' ? 'Имя ребёнка' : 'Ваше имя'}</label>
              <input id="name" autoComplete={kind === 'self' ? 'given-name' : 'off'} maxLength={60} value={name} onChange={(e) => setName(e.target.value)} placeholder={kind === 'child' ? 'Например, Мария' : 'Например, Анна'} required />
              <label htmlFor="dob">Дата рождения</label>
              <input id="dob" type="date" min="1900-01-01" max="2100-12-31" value={date} onChange={(e) => setDate(e.target.value)} required />
              {error && <p className="error">{error}</p>}
              <button className="btn btn-gold btn-lg btn-block">Получить разбор</button>
              <p className="small muted center">Будет использован 1 разбор из {info.remaining}.</p>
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
    </main>
  );
}
