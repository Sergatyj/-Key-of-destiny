import { tr, useLang } from '../lang';
import { useState } from 'react';
import { downloadPdf } from '../api';

type Busy = '' | 'pdf';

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

/** Кнопки документа: PDF, копирование, печать. */
export default function DocActions(props: { token: string; fileName: string; text: () => string; pdfLabel?: string }) {
  const lang = useLang();
  const [busy, setBusy] = useState<Busy>('');
  const [toast, setToast] = useState('');

  const flash = (t: string) => {
    setToast(t);
    window.setTimeout(() => setToast(''), 3500);
  };

  const onPdf = async () => {
    setBusy('pdf');
    try {
      await downloadPdf(props.token, props.fileName);
      flash(tr(lang, 'PDF сохранён', 'PDF збережено', 'PDF zapisany'));
    } catch (e: any) {
      flash(e.message);
    } finally {
      setBusy('');
    }
  };

  return (
    <>
      <div className="actions no-print" data-reveal>
        <button className="btn btn-gold" onClick={onPdf} disabled={busy !== ''}>
          {busy === 'pdf' ? tr(lang, 'Готовим PDF…', 'Готуємо PDF…', 'Przygotowujemy PDF…') : props.pdfLabel || tr(lang, '⬇ Скачать PDF', '⬇ Завантажити PDF', '⬇ Pobierz PDF')}
        </button>
        <button className="btn btn-ghost" onClick={async () => flash((await copyText(props.text())) ? tr(lang, 'Текст скопирован', 'Текст скопійовано', 'Tekst skopiowany') : tr(lang, 'Не удалось скопировать', 'Не вдалося скопіювати', 'Nie udało się skopiować'))}>
          ⧉ {tr(lang, 'Скопировать текст', 'Скопіювати текст', 'Skopiuj tekst')}
        </button>
        <button className="btn btn-ghost" onClick={() => window.print()}>
          ⎙ {tr(lang, 'Распечатать', 'Роздрукувати', 'Drukuj')}
        </button>
      </div>

      <div className={`toast ${toast ? 'show' : ''}`} role="status" aria-live="polite">
        {toast}
      </div>
    </>
  );
}
