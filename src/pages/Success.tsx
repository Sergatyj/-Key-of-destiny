import { useEffect, useState } from 'react';
import { formatDateRu, parseDate, type ReportKind } from '../../shared/suicai';
import {
  PRICE_LABEL,
  createReport,
  getSession,
  loadReports,
  loadSessionId,
  paymentUrl,
  saveReport,
  saveSessionId,
  type SavedReport,
  type SessionInfo,
} from '../api';
import Decoding from '../components/Spinner';
import ReportView from '../components/ReportView';
import Seal from '../components/Seal';
import { useReveal } from '../components/useReveal';

type State = 'checking' | 'nosession' | 'error' | 'ready' | 'generating' | 'report';

export default function Success() {
  const [sessionId] = useState(() => {
    const fromUrl = new URLSearchParams(window.location.search).get('session_id');
    if (fromUrl && fromUrl !== '{CHECKOUT_SESSION_ID}') {
      saveSessionId(fromUrl);
      window.history.replaceState(null, '', '/success');
      return fromUrl;
    }
    return loadSessionId();
  });
  const [state, setState] = useState<State>(sessionId ? 'checking' : 'nosession');
  const [info, setInfo] = useState<SessionInfo | null>(null);
  const [error, setError] = useState('');
  const [reports, setReports] = useState<SavedReport[]>(() => loadReports());
  const [current, setCurrent] = useState<SavedReport | null>(null);

  const [name, setName] = useState('');
  const [date, setDate] = useState('');
  const [kind, setKind] = useState<ReportKind>('self');
  useReveal([state]);

  const refresh = () => {
    if (!sessionId) return;
    setState('checking');
    getSession(sessionId)
      .then((s) => {
        setInfo(s);
        setState('ready');
      })
      .catch((e) => {
        setError(e.message);
        setState('error');
      });
  };
  useEffect(refresh, [sessionId]);

  const submit = async (e: React.FormEvent) => {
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

  const openSaved = (s: SavedReport) => {
    setCurrent(s);
    setState('report');
    window.scrollTo({ top: 0 });
  };

  const SavedList = () =>
    reports.length > 0 ? (
      <section className="card" data-reveal>
        <h3 className="card-title">Ваши разборы</h3>
        <div className="saved">
          {reports.map((s) => (
            <button key={s.report.id} className="saved-item" onClick={() => openSaved(s)}>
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

  const BuyMore = () =>
    paymentUrl() ? (
      <a className="btn btn-gold" href={paymentUrl()}>
        Купить ещё 2 разбора · {PRICE_LABEL}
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
          <span className="credits" title="Осталось разборов">
            {info.demo ? 'ДЕМО · ' : ''}осталось: <b>{info.remaining}</b>
          </span>
        )}
      </nav>

      {state === 'checking' && <Decoding />}

      {state === 'generating' && <Decoding />}

      {state === 'nosession' && (
        <section className="card center" data-reveal>
          <Seal size="sm" />
          <h1>Разборы откроются после оплаты</h1>
          <p className="muted">Оплатите {PRICE_LABEL} — и получите 2 персональных разбора по дате рождения.</p>
          <BuyMore />
          <SavedList />
        </section>
      )}

      {state === 'error' && (
        <section className="card center" data-reveal>
          <h1>Не удалось проверить оплату</h1>
          <p className="error">{error}</p>
          <p className="muted">Если оплата прошла только что, подождите минуту и нажмите «Проверить снова». Если проблема осталась — напишите нам, приложив чек от Stripe.</p>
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
            {info && info.remaining > 0 ? (
              <button className="btn btn-gold btn-lg" onClick={() => setState('ready')}>
                Сделать ещё разбор (осталось {info.remaining})
              </button>
            ) : (
              <BuyMore />
            )}
          </div>
        </>
      )}

      {state === 'ready' && info && (
        <>
          <section className="section-head center" data-reveal>
            <Seal size="sm" />
            <p className="eyebrow">Спасибо за оплату</p>
            <h1>
              {info.remaining > 0 ? (
                <>
                  Доступно разборов: <span className="gold-text">{info.remaining}</span>
                </>
              ) : (
                'Все разборы использованы'
              )}
            </h1>
          </section>

          {info.remaining > 0 ? (
            <form className="card order-form" onSubmit={submit} data-reveal>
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
          ) : (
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
