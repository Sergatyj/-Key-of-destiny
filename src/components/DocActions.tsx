import { useState } from 'react';
import { downloadPdf, emailReport } from '../api';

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

/** Кнопки документа: PDF, почта, копирование, печать. */
export default function DocActions(props: { token: string; fileName: string; text: () => string; defaultEmail?: string | null; pdfLabel?: string }) {
  const [busy, setBusy] = useState<Busy>('');
  const [toast, setToast] = useState('');
  const [mailOpen, setMailOpen] = useState(false);
  const [email, setEmail] = useState(props.defaultEmail || '');

  const flash = (t: string) => {
    setToast(t);
    window.setTimeout(() => setToast(''), 3500);
  };

  const onPdf = async () => {
    setBusy('pdf');
    try {
      await downloadPdf(props.token, props.fileName);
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
      await emailReport(props.token, email.trim());
      flash(`Письмо с PDF отправлено на ${email.trim()}`);
      setMailOpen(false);
    } catch (err: any) {
      flash(err.message);
    } finally {
      setBusy('');
    }
  };

  return (
    <>
      <div className="actions no-print" data-reveal>
        <button className="btn btn-gold" onClick={onPdf} disabled={busy !== ''}>
          {busy === 'pdf' ? 'Готовим PDF…' : props.pdfLabel || '⬇ Скачать PDF'}
        </button>
        <button className="btn btn-ghost" onClick={() => setMailOpen((v) => !v)} disabled={busy !== ''}>
          ✉ Отправить на почту
        </button>
        <button className="btn btn-ghost" onClick={async () => flash((await copyText(props.text())) ? 'Текст скопирован' : 'Не удалось скопировать')}>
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
            <input id="mail" type="email" inputMode="email" autoComplete="email" required maxLength={254} placeholder="you@example.com" value={email} onChange={(e) => setEmail(e.target.value)} />
            <button className="btn btn-gold" disabled={busy !== ''}>
              {busy === 'mail' ? 'Отправляем…' : 'Отправить'}
            </button>
          </div>
        </form>
      )}

      <div className={`toast ${toast ? 'show' : ''}`} role="status" aria-live="polite">
        {toast}
      </div>
    </>
  );
}
