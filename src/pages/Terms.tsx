import { useEffect } from 'react';
import { COMPAT_PRICE, PLANNER_PRICE, PRICE_LABEL } from '../api';
import { tr, useLang } from '../lang';
import { termsPl } from '../terms/pl';
import { termsRu } from '../terms/ru';
import { termsUk } from '../terms/uk';

/** Регламент: у каждого языка своя редакция под своё законодательство. */
export default function Terms() {
  const lang = useLang();
  const prices = { reports: PRICE_LABEL, planner: PLANNER_PRICE, compat: COMPAT_PRICE };
  const d = lang === 'pl' ? termsPl(prices) : lang === 'uk' ? termsUk(prices) : termsRu(prices);
  useEffect(() => {
    document.title = d.title;
  }, [d.title]);
  return (
    <main className="page terms">
      <nav className="topbar no-print">
        <a href="/" className="brand">
          <img src={lang === 'pl' ? '/seal-pl-256.png' : '/seal-256.png'} alt="" width={36} height={36} />
          <span>{tr(lang, 'Код судьбы', 'Код долі', 'Kod przeznaczenia')}</span>
        </a>
      </nav>
      <h1>{d.title}</h1>
      <p className="terms-lead">{d.lead}</p>
      <p className="no-print">
        <button type="button" className="btn btn-ghost" onClick={() => window.print()}>
          {d.print}
        </button>
      </p>
      {d.sections.map((s, i) => (
        <section key={i}>
          <h2>
            {i + 1}. {s.title}
          </h2>
          {s.items.map((t, j) => (
            <p key={j}>
              <b>
                {i + 1}.{j + 1}.
              </b>{' '}
              {t}
            </p>
          ))}
        </section>
      ))}
      <section className="card terms-form">
        <h2>{d.form.title}</h2>
        <p>{d.form.hint}</p>
        {d.form.lines.map((l, i) => (
          <p key={i}>{l}</p>
        ))}
      </section>
      <p className="center no-print">
        <a className="btn btn-gold" href="/">
          {d.back}
        </a>
      </p>
    </main>
  );
}
