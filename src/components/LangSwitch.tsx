import { setLang, useLang } from '../lang';

/** Переключатель языка RU / UA / PL. */
export default function LangSwitch() {
  const lang = useLang();
  return (
    <div className="lang-switch no-print" role="group" aria-label="Язык / Мова / Język">
      <button type="button" className={lang === 'ru' ? 'on' : ''} aria-pressed={lang === 'ru'} onClick={() => setLang('ru')}>
        RU
      </button>
      <button type="button" className={lang === 'uk' ? 'on' : ''} aria-pressed={lang === 'uk'} onClick={() => setLang('uk')}>
        UA
      </button>
      <button type="button" className={lang === 'pl' ? 'on' : ''} aria-pressed={lang === 'pl'} onClick={() => setLang('pl')}>
        PL
      </button>
    </div>
  );
}
