import { useState } from 'react';
import type { CompatInput } from '../../shared/compat';
import { parseDate } from '../../shared/suicai';
import { COMPAT_PRICE, loadPendingCompat, paymentUrl, savePendingCompat } from '../api';
import { tr, useLang } from '../lang';
import CompatFields from './CompatFields';
import { useReveal } from './useReveal';

/** Блок «Совместимость пары» на главной: данные пары + оплата полного разбора (ничего не показываем до оплаты). */
export default function CompatTeaser() {
  const lang = useLang();
  const [v, setV] = useState<Partial<CompatInput>>(loadPendingCompat);
  const [err, setErr] = useState('');
  useReveal([lang]);
  const set = (k: keyof CompatInput, val: string) => {
    const next = { ...v, [k]: val };
    setV(next);
    savePendingCompat(next);
    setErr('');
  };
  const datesOk = parseDate(v.dateA || '') && parseDate(v.dateB || '');
  const url = paymentUrl('compat');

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
        <ul className="compat-includes">
          {(lang === 'uk'
            ? ['Відсоток сумісності пари', 'Характери та як ви доповнюєте одне одного', 'Кохання, спілкування й конфлікти', 'Гроші, побут, сім\'я і діти', 'Що чекає на пару в кожен із найближчих 9 років', 'Поради парі · PDF для завантаження']
            : ['Процент совместимости пары', 'Характеры и как вы дополняете друг друга', 'Любовь, общение и конфликты', 'Деньги, быт, семья и дети', 'Что ждёт пару в каждый из ближайших 9 лет', 'Советы паре · PDF для скачивания']
          ).map((x) => (
            <li key={x}>{x}</li>
          ))}
        </ul>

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
