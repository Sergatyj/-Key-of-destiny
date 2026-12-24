import { tr, useLang } from '../lang';
import { PLANNER_PRICE, paymentUrl } from '../api';
import { defaultTargetYear } from '../../shared/suicai';

/** Предложение планера сразу после оплаты разборов. */
export default function OfferBanner() {
  const url = paymentUrl('planner');
  const lang = useLang();
  if (!url) return null;
  return (
    <section className="card offer no-print" data-reveal>
      <p className="eyebrow">{tr(lang, 'Специальное предложение для вас', 'Спеціальна пропозиція для вас')}</p>
      <h2>
        {tr(lang, 'Ваш планер на', 'Ваш планер на')} {defaultTargetYear()} {tr(lang, 'год — за', 'рік — за')} {PLANNER_PRICE}
      </h2>
      {lang === 'uk' ? (
        <p>
          Розбір показав, <b>куди</b> вам іти. Планер покаже <b>як</b>: мета, 12 місяців кроків і план на кожен шторм — з урахуванням вашого коду. Гарний PDF для друку, до 25 сторінок.
        </p>
      ) : (
      <p>
          Разбор показал, <b>куда</b> вам идти. Планер покажет <b>как</b>: цель, 12 месяцев шагов и план на каждый шторм — с учётом вашего кода. Красивый PDF для печати, до 25
          страниц.
        </p>
      )}
      <ValueCompare />
      <a className="btn btn-gold btn-lg btn-block" href="/plan#offer">
        {tr(lang, 'Забрать планер за', 'Забрати планер за')} {PLANNER_PRICE}
      </a>
      <a className="offer-more" href="/plan">
        {tr(lang, 'Зачем нужен планер и как он работает →', 'Навіщо потрібен планер і як він працює →')}
      </a>
    </section>
  );
}

/** Честное сравнение с ценой работы коуча (не «старая цена», а альтернатива). */
export function ValueCompare() {
  const lang = useLang();
  return (
    <div className="compare">
      <div className="compare-row">
        <span>{tr(lang, 'Стратегическая сессия с коучем, где вам составят план на год', 'Стратегічна сесія з коучем, де вам складуть план на рік')}</span>
        <b>{tr(lang, 'в среднем 250 €', 'у середньому 250 €')}</b>
      </div>
      <div className="compare-row you">
        <span>{tr(lang, 'Ваш персональный планер «Маршрут к цели» — забрать прямо сейчас', 'Ваш персональний планер «Маршрут до мети» — забрати просто зараз')}</span>
        <b>{PLANNER_PRICE}</b>
      </div>
      <ul className="compare-gets">
        <li>{tr(lang, 'Подсказки, как пройти весь путь самостоятельно — шаг за шагом', 'Підказки, як пройти весь шлях самостійно — крок за кроком')}</li>
        <li>{tr(lang, 'Работающий инструмент: цель, 12 месяцев шагов и план на каждый срыв', 'Робочий інструмент: мета, 12 місяців кроків і план на кожен зрив')}</li>
        <li>{tr(lang, `Результат уже в ${defaultTargetYear()} году, а не «когда-нибудь»`, `Результат уже у ${defaultTargetYear()} році, а не «колись»`)}</li>
      </ul>
    </div>
  );
}
