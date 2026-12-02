import { tr, useLang } from '../lang';
import { reportToText } from '../../shared/report';
import { formatDateRu } from '../../shared/suicai';
import { pdfName, type SavedReport } from '../api';
import DocActions from './DocActions';
import { MatrixGrid, Medallions } from './NumbersView';
import Seal from './Seal';
import { useReveal } from './useReveal';

export default function ReportView({ saved }: { saved: SavedReport }) {
  const { report: r, token } = saved;
  const lang = useLang();
  useReveal([r.id, lang]);

  return (
    <article className="report" id="report">
      <header className="report-head" data-reveal>
        <Seal size="sm" />
        <p className="eyebrow">{r.kind === 'child' ? tr(lang, 'Разбор для ребёнка', 'Розбір для дитини') : tr(lang, 'Персональный разбор', 'Персональний розбір')} · Сюцай</p>
        <h1 className="report-title">{r.title}</h1>
        <p className="muted">{tr(lang, 'Дата рождения', 'Дата народження')}: {formatDateRu(r.calc.birthDate)}</p>
      </header>

      <div data-reveal>
        <Medallions calc={r.calc} />
      </div>

      <section className="card" data-reveal>
        <p className="lead">{r.intro}</p>
        <h3 className="card-title">{tr(lang, 'Матрица даты', 'Матриця дати')}</h3>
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

      <DocActions token={token} fileName={pdfName(r)} text={() => reportToText(r)} />

      <p className="disclaimer">{tr(lang, 'Разбор носит информационно-развлекательный характер и не заменяет консультацию специалиста.', 'Розбір має інформаційно-розважальний характер і не замінює консультацію фахівця.')}</p>

    </article>
  );
}
