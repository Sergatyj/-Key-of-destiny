import { PLANNER_PRICE } from '../api';
import { OFFER_LINK, OFFER_PRICE, fmtTimer, useOffer } from '../offer';

/** Предложение после оплаты разборов: планер со скидкой на 30 минут. */
export default function OfferBanner({ compact = false }: { compact?: boolean }) {
  const left = useOffer();
  if (!left || !OFFER_LINK) return null;
  return (
    <section className={`card offer no-print ${compact ? 'offer-compact' : ''}`} data-reveal>
      <div className="offer-timer" aria-live="off">
        <span>Предложение сгорит через</span>
        <b>{fmtTimer(left)}</b>
      </div>
      <p className="eyebrow">Только для вас — потому что вы уже с нами</p>
      <h2>Маршрут к цели {new Date().getMonth() >= 9 ? new Date().getFullYear() + 1 : new Date().getFullYear()} со скидкой</h2>
      <p>
        Разбор показал, <b>куда</b> вам идти. Планер покажет <b>как</b>: цель, 12 месяцев шагов и план на каждый шторм — с учётом вашего кода. Красивый PDF для печати на 17
        страниц.
      </p>
      <div className="offer-price">
        <s>{PLANNER_PRICE}</s> <b>{OFFER_PRICE}</b>
      </div>
      <a className="btn btn-gold btn-lg btn-block" href={OFFER_LINK}>
        Забрать планер за {OFFER_PRICE}
      </a>
      {!compact && (
        <a className="offer-more" href="/plan">
          Зачем нужен планер и как он работает →
        </a>
      )}
      <p className="small muted">Цена действует 30 минут после оплаты разбора. Потом — {PLANNER_PRICE}.</p>
    </section>
  );
}
