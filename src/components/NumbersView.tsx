import { useState } from 'react';
import { CONSCIOUSNESS, DIGIT, MISSION, PERSONAL_YEAR, type SuicaiCalc } from '../../shared/suicai';

export function Medallions({ calc }: { calc: SuicaiCalc }) {
  const items = [
    { n: calc.consciousness, label: 'Число сознания', sub: CONSCIOUSNESS[calc.consciousness].title },
    { n: calc.mission, label: 'Число миссии', sub: MISSION[calc.mission].title },
    { n: calc.personalYear, label: `Ваш ${calc.targetYear} год`, sub: PERSONAL_YEAR[calc.personalYear].title },
  ];
  return (
    <div className="medallions">
      {items.map((it, i) => (
        <div className="medallion" key={it.label} style={{ animationDelay: `${i * 0.15}s` }}>
          <div className="medallion-num">{it.n}</div>
          <div className="medallion-label">{it.label}</div>
          <div className="medallion-sub">{it.sub}</div>
        </div>
      ))}
    </div>
  );
}

const ORDER = [1, 4, 7, 2, 5, 8, 3, 6, 9];

export function MatrixGrid({ calc, interactive = true }: { calc: SuicaiCalc; interactive?: boolean }) {
  const [active, setActive] = useState<number | null>(null);
  const d = active ?? null;
  return (
    <div className="matrix-wrap">
      <div className="matrix" role="list" aria-label="Матрица цифр даты рождения">
        {ORDER.map((n, i) => {
          const c = calc.counts[n];
          return (
            <button
              type="button"
              role="listitem"
              key={n}
              className={`cell ${c ? (c > 1 ? 'strong' : 'has') : 'empty'} ${active === n ? 'active' : ''}`}
              style={{ animationDelay: `${0.05 * i}s` }}
              onClick={() => interactive && setActive(active === n ? null : n)}
              aria-label={`Цифра ${n}: ${c ? `${c} раз` : 'нет'}`}
            >
              <span className="cell-val">{c ? String(n).repeat(c) : '—'}</span>
              <span className="cell-name">{DIGIT[n].name}</span>
            </button>
          );
        })}
      </div>
      {interactive && (
        <p className="matrix-hint">
          {d
            ? `${d} — ${DIGIT[d].name}: ${calc.counts[d] === 0 ? DIGIT[d].missing : calc.counts[d] > 1 ? DIGIT[d].strong : DIGIT[d].present}.`
            : 'Нажмите на ячейку, чтобы узнать значение цифры.'}
        </p>
      )}
    </div>
  );
}
