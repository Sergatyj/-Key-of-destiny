import { tr, useLang } from '../lang';

/** Ссылка на регламент внизу страниц. */
export default function TermsLink() {
  const lang = useLang();
  return (
    <p className="terms-link no-print">
      <a href="/regulamin">{tr(lang, 'Регламент', 'Регламент', 'Regulamin')}</a>
    </p>
  );
}
