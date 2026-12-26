import { TONE_TEXT, compatToText, type CompatPeriod } from '../../shared/compat';
import { formatDateRu } from '../../shared/suicai';
import { compatPdfName, type SavedCompat } from '../api';
import { tr, useLang } from '../lang';
import DocActions from './DocActions';
import Seal from './Seal';
import { useReveal } from './useReveal';

export default function CompatView({ saved }: { saved: SavedCompat }) {
  const { compat: c, token } = saved;
  const lang = useLang();
  const TT = TONE_TEXT[lang];
  useReveal([c.id, lang]);
  const toneOf = (i: number): CompatPeriod['tone'] => c.calc.periods[i]?.tone ?? 'work';
  return (
    <article className="report compat">
      <header className="report-head" data-reveal>
        <Seal size="sm" />
        <p className="eyebrow">{tr(lang, 'Совместимость пары · Сюцай', 'Сумісність пари · Сюцай', 'Dopasowanie pary · Syucai')}</p>
        <h1 className="report-title">{c.title}</h1>
        <p className="muted">
          {c.input.nameA} · {formatDateRu(c.input.dateA)} &nbsp;♡&nbsp; {c.input.nameB} · {formatDateRu(c.input.dateB)}
        </p>
      </header>

      <section className="card center" data-reveal>
        <div className="compat-score big">
          <b>{c.calc.score}%</b>
          <span>{tr(lang, 'совместимость', 'сумісність', 'dopasowanie')}</span>
        </div>
        <div className="compat-badges">
          <div className={`tone tone-${c.calc.consciousness}`}>
            <small>{tr(lang, 'Характеры', 'Характери', 'Charaktery')}</small>
            <b>{TT[c.calc.consciousness].title}</b>
          </div>
          <div className={`tone tone-${c.calc.mission}`}>
            <small>{tr(lang, 'Жизненные пути', 'Життєві шляхи', 'Drogi życiowe')}</small>
            <b>{TT[c.calc.mission].title}</b>
          </div>
        </div>
        <p className="lead">{c.intro}</p>
      </section>

      {c.sections.map((s, i) => (
        <section className="card report-section" key={i} data-reveal>
          <h2>
            <span className="glyph" aria-hidden>
              ♡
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

      <section className="card report-section" data-reveal>
        <h2>{tr(lang, `${c.calc.targetYear} по сезонам`, `${c.calc.targetYear} за сезонами`, `Rok ${c.calc.targetYear} według pór roku`)}</h2>
        {c.seasons.map((s) => (
          <p key={s.season}>
            <b>{s.season}.</b> {s.text}
          </p>
        ))}
      </section>

      <section className="card report-section" data-reveal>
        <h2>{tr(lang, 'Периоды вашей пары: 9 лет вперёд', 'Періоди вашої пари: 9 років уперед', 'Okresy Waszego związku: 9 lat naprzód')}</h2>
        <div className="periods">
          {c.periods.map((p, i) => (
            <div className={`period tone-${toneOf(i)}`} key={p.year}>
              <div className="period-year">
                <b>{p.year}</b>
                <small>{TT[toneOf(i)].title}</small>
              </div>
              <div>
                <h3>{p.title}</h3>
                <p>{p.text}</p>
                <p className="small">
                  <b>{tr(lang, 'Совет', 'Порада', 'Rada')}:</b> {p.advice}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>

      <blockquote className="affirmation" data-reveal>
        {c.lang === 'pl' ? `„${c.affirmation}”` : `«${c.affirmation}»`}
      </blockquote>
      <DocActions token={token} fileName={compatPdfName(c)} text={() => compatToText(c)} />
      <p className="disclaimer">
        {tr(lang, 'Разбор носит информационно-развлекательный характер и не заменяет консультацию специалиста.', 'Розбір має інформаційно-розважальний характер і не замінює консультацію фахівця.', 'Analiza ma charakter informacyjno-rozrywkowy i nie zastępuje konsultacji ze specjalistą.')}
      </p>
    </article>
  );
}
