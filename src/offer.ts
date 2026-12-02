// Спецпредложение после оплаты разборов: планер со скидкой, действует 30 минут.
// Таймер честный: стартует один раз для конкретной оплаты и не перезапускается.
import { useEffect, useState } from 'react';

export const OFFER_LINK: string = import.meta.env.VITE_STRIPE_PLANNER_OFFER_LINK || '';
export const OFFER_PRICE: string = import.meta.env.VITE_PLANNER_OFFER_PRICE_LABEL || '4,90 €';
export const OFFER_MINUTES = 30;
const KEY = 'kod.offer';

interface OfferRecord {
  sid: string;
  start: number;
}

function read(): OfferRecord | null {
  try {
    return JSON.parse(localStorage.getItem(KEY) || 'null');
  } catch {
    return null;
  }
}

/** Запускает таймер для этой оплаты (если ещё не запущен для неё). */
export function startOffer(sessionId: string) {
  if (!OFFER_LINK) return;
  const r = read();
  if (r && r.sid === sessionId) return;
  if (r && Date.now() - r.start < OFFER_MINUTES * 60_000) return; // уже идёт предложение по другой оплате
  try {
    localStorage.setItem(KEY, JSON.stringify({ sid: sessionId, start: Date.now() }));
  } catch {
    /* ignore */
  }
}

/** Секунд до конца предложения (0 — предложения нет или оно истекло). */
export function offerSecondsLeft(): number {
  const r = read();
  if (!OFFER_LINK || !r) return 0;
  return Math.max(0, Math.floor((r.start + OFFER_MINUTES * 60_000 - Date.now()) / 1000));
}

export function useOffer(): number {
  const [left, setLeft] = useState(offerSecondsLeft);
  useEffect(() => {
    const t = window.setInterval(() => setLeft(offerSecondsLeft()), 1000);
    return () => window.clearInterval(t);
  }, []);
  return left;
}

export const fmtTimer = (s: number) => `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
