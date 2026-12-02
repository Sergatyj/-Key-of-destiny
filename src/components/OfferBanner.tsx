import { PLANNER_PRICE, paymentUrl } from '../api';
import { defaultTargetYear } from '../../shared/suicai';

/** Предложение планера сразу после оплаты разборов. */
export default function OfferBanner() {
  const url = paymentUrl('planner');
  if (!url) return null;
  return (
    <section className="card offer no-print" data-reveal>
      <p className="eyebrow">Специальное предложение для вас</p>
      <h2>Ваш планер на {defaultTargetYear()} год — за {PLANNER_PRICE}</h2>
      <p>
        Разбор показал, <b>куда</b> вам идти. Планер покажет <b>как</b>: цель, 12 месяцев шагов и план на каждый шторм — с учётом вашего кода. Красивый PDF для печати на 17
        страниц.
      </p>
      <ValueCompare />
      <a className="btn btn-gold btn-lg btn-block" href="/plan#offer">
        Забрать планер за {PLANNER_PRICE}
      </a>
      <a className="offer-more" href="/plan">
        Зачем нужен планер и как он работает →
      </a>
    </section>
  );
}

/** Честное сравнение с ценой работы коуча (не «старая цена», а альтернатива). */
export function ValueCompare() {
  return (
    <div className="compare">
      <div className="compare-row">
        <span>Стратегическая сессия с коучем, где вам составят план на год</span>
        <b>в среднем 250 €</b>
      </div>
      <div className="compare-row you">
        <span>Ваш персональный планер «Маршрут к цели» — забрать прямо сейчас</span>
        <b>{PLANNER_PRICE}</b>
      </div>
      <ul className="compare-gets">
        <li>Подсказки, как пройти весь путь самостоятельно — шаг за шагом</li>
        <li>Работающий инструмент: цель, 12 месяцев шагов и план на каждый срыв</li>
        <li>Результат уже в {defaultTargetYear()} году, а не «когда-нибудь»</li>
      </ul>
    </div>
  );
}
