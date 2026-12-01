import { useState } from 'react';
import { reportToText } from '../../shared/report';
import { formatDateRu } from '../../shared/suicai';
import { downloadPdf, emailReport, pdfName, type SavedReport } from '../api';
import { MatrixGrid, Medallions } from './NumbersView';
import Seal from './Seal';
import { useReveal } from './useReveal';

type Busy = '' | 'pdf' | 'mail';

async function copyText(text: string) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    const ok = document.execCommand('copy');
    ta.remove();
    return ok;
  }
}

export default function ReportView({ saved, defaultEmail }: { saved: SavedReport; defaultEmail?: string | null }) {
  const { report: r, token } = saved;
  const [busy, setBusy] = useState<Busy>('');
  const [toast, setToast] = useState('');
  const [mailOpen, setMailOpen] = useState(false);
  const [email, setEmail] = useState(defaultEmail || '');
  useReveal([r.id]);

  const flash = (t: string) => {
    setToast(t);
    window.setTimeout(() => setToast(''), 3500);
  };

  const onCopy = async () => flash((await copyText(reportToText(r))) ? 'Текст разбора скопирован' : 'Не удалось скопировать');

  const onPdf = async () => {
    setBusy('pdf');
    try {
      await downloadPdf(token, pdfName(r));
      flash('PDF сохранён');
    } catch (e: any) {
      flash(e.message);
    } finally {
      setBusy('');
    }
  };

  const onMail = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy('mail');
    try {
      await emailReport(token, email.trim());
      flash(`Письмо с PDF отправлено на ${email.trim()}`);
      setMailOpen(false);
    } catch (err: any) {
      flash(err.message);
    } finally {
      setBusy('');
    }
  };

  return (
    <article className="report" id="report">
      <header className="report-head" data-reveal>
        <Seal size="sm" />
        <p className="eyebrow">{r.kind === 'child' ? 'Разбор для ребёнка' : 'Персональный разбор'} · Сюцай</p>
        <h1 className="report-title">{r.title}</h1>
        <p className="muted">Дата рождения: {formatDateRu(r.calc.birthDate)}</p>
      </header>

      <div data-reveal>
        <Medallions calc={r.calc} />
      </div>

      <section className="card" data-reveal>
        <p className="lead">{r.intro}</p>
        <h3 className="card-title">Матрица даты</h3>
        <MatrixGrid calc={r.calc} />
      </section>

      {r.sections.map((s, i) => (
        <section className="card report-section" key={i} data-reveal>
          <h2>
            <span className="glyph" aria-hidden>
              {['ᚠ', 'ᚢ', 'ᚦ', 'ᚨ', 'ᚱ', 'ᚲ', 'ᚷ', 'ᚹ', 'ᚺ', 'ᚾ'][i % 10]}
            </span>
            {s.title}
          </h2>
          {s.paragraphs.map((p, j) => (
            <p key={j}>{p}</p>
          ))}
          {s.bullets && s.bullets.length > 0 && (
            <ul>
              {s.bullets.map((b, j) => (
                <li key={j}>{b}</li>
              ))}
            </ul>
          )}
        </section>
      ))}

      <blockquote className="affirmation" data-reveal>
        «{r.affirmation}»
      </blockquote>

      <div className="actions no-print" data-reveal>
        <button className="btn btn-gold" onClick={onPdf} disabled={busy !== ''}>
          {busy === 'pdf' ? 'Готовим PDF…' : '⬇ Скачать PDF'}
        </button>
        <button className="btn btn-ghost" onClick={() => setMailOpen((v) => !v)} disabled={busy !== ''}>
          ✉ Отправить на почту
        </button>
        <button className="btn btn-ghost" onClick={onCopy}>
          ⧉ Скопировать текст
        </button>
        <button className="btn btn-ghost" onClick={() => window.print()}>
          ⎙ Распечатать
        </button>
      </div>

      {mailOpen && (
        <form className="mail-form no-print" onSubmit={onMail}>
          <label htmlFor="mail">Куда отправить красивый PDF?</label>
          <div className="row">
            <input
              id="mail"
              type="email"
              inputMode="email"
              autoComplete="email"
              required
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
            <button className="btn btn-gold" disabled={busy !== ''}>
              {busy === 'mail' ? 'Отправляем…' : 'Отправить'}
            </button>
          </div>
        </form>
      )}

      <p className="disclaimer">Разбор носит информационно-развлекательный характер и не заменяет консультацию специалиста.</p>

      <div className={`toast ${toast ? 'show' : ''}`} role="status" aria-live="polite">
        {toast}
      </div>
    </article>
  );
}
