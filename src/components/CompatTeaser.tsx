import { useState } from 'react';
import { TONE_TEXT, calcCompat, type CompatCalc, type CompatInput } from '../../shared/compat';
import { parseDate } from '../../shared/suicai';
import { COMPAT_PRICE, loadPendingCompat, paymentUrl, savePendingCompat } from '../api';
import { tr, useLang } from '../lang';
import CompatFields from './CompatFields';
import { useReveal } from './useReveal';

/** Блок «Совместимость пары» на главной: бесплатный процент + оплата полного разбора. */
export default function CompatTeaser() {
  const lang = useLang();
  const [v, setV] = useState<Partial<CompatInput>>(loadPendingCompat);
  const [calc, setCalc] = useState<CompatCalc | null>(null);
  const [err, setErr] = useState('');
  useReveal([calc, lang]);
  const set = (k: keyof CompatInput, val: string) => {
    const next = { ...v, [k]: val };
    setV(next);
    savePendingCompat(next);
    setErr('');
  };
  const datesOk = parseDate(v.dateA || '') && parseDate(v.dateB || '');
  const show = () => {
    if (!datesOk) return setErr(tr(lang, 'Укажите обе даты рождения', 'Вкажіть обидві дати народження'));
    setCalc(calcCompat({ nameA: v.nameA || '', dateA: v.dateA!, nameB: v.nameB || '', dateB: v.dateB! }));
  };
  const url = paymentUrl('compat');
  const TT = TONE_TEXT[lang];

  return (
    <section className="section" id="compat">
      <div className="section-head" data-reveal>
        <p className="eyebrow">{tr(lang, 'Новое · для пар', 'Нове · для пар')}</p>
        <h2>{tr(lang, 'Совместимость по дате рождения', 'Сумісність за датою народження')}</h2>
        <p className="muted">
          {tr(
            lang,
            'Насколько вы подходите друг другу, где гармония, а где искрит — и что ждёт вашу пару в каждый период ближайших 9 лет.',
            'Наскільки ви пасуєте одне одному, де гармонія, а де іскрить — і що чекає на вашу пару в кожен період найближчих 9 років.',
          )}
        </p>
      </div>
      <div className="card compat-card" data-reveal>
        <CompatFields v={v} set={set} prefix="ct" />
        {err && <p className="error">{err}</p>}
        <button type="button" className="btn btn-ghost btn-block" onClick={show}>
          {tr(lang, 'Бесплатно: наш процент совместимости', 'Безкоштовно: наш відсоток сумісності')}
        </button>

        {calc && (
          <div className="compat-teaser" data-reveal>
            <div className="compat-score">
              <b>{calc.score}%</b>
              <span>{tr(lang, 'совместимость', 'сумісність')}</span>
            </div>
            <div className="compat-badges">
              <div className={`tone tone-${calc.consciousness}`}>
                <small>{tr(lang, 'Характеры', 'Характери')}</small>
                <b>{TT[calc.consciousness].title}</b>
              </div>
              <div className={`tone tone-${calc.mission}`}>
                <small>{tr(lang, 'Жизненные пути', 'Життєві шляхи')}</small>
                <b>{TT[calc.mission].title}</b>
              </div>
            </div>
            <p className="muted small">{TT[calc.consciousness].short}</p>
            <div className="compat-years" aria-label={tr(lang, 'Периоды пары', 'Періоди пари')}>
              {calc.periods.map((p) => (
                <span key={p.year} className={`tone-dot tone-${p.tone}`} title={TT[p.tone].title}>
                  {p.year}
                </span>
              ))}
            </div>
            <p className="small muted">
              {tr(
                lang,
                'В полном разборе: характеры, любовь, общение и конфликты, деньги и быт, семья и дети, советы паре — и подробно, что ждёт вас в каждый из этих 9 лет. PDF для скачивания.',
                'У повному розборі: характери, кохання, спілкування й конфлікти, гроші та побут, сім\'я і діти, поради парі — і детально, що чекає на вас у кожен із цих 9 років. PDF для завантаження.',
              )}
            </p>
          </div>
        )}

        <a
          className="btn btn-gold btn-lg btn-block compat-pay"
          href={url || '#compat'}
          onClick={(e) => {
            if (!url) {
              e.preventDefault();
              alert(tr(lang, 'Оплата совместимости скоро будет подключена.', 'Оплата сумісності незабаром буде підключена.'));
              return;
            }
            if (!(v.nameA || '').trim() || !(v.nameB || '').trim() || !datesOk) {
              e.preventDefault();
              setErr(tr(lang, 'Заполните имена и даты рождения обоих — по ним будет разбор', "Заповніть імена й дати народження обох — за ними буде розбір"));
            }
          }}
        >
          {tr(lang, 'Полный разбор пары', 'Повний розбір пари')} · {COMPAT_PRICE}
        </a>
      </div>
    </section>
  );
}
