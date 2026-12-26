import { tr, useLang } from '../lang';
import { useEffect, useState } from 'react';

const PLANNER_STEPS_PL = [
  'Zaznaczamy punkt docelowy — 31 grudnia…',
  'Wyznaczamy kurs wstecz: grudzień, listopad, październik…',
  'Ustawiamy punkty orientacyjne kwartałów…',
  'Sprawdzamy trasę z energią Twoich miesięcy…',
  'Zaznaczamy mielizny i sztormy — i jak je ominąć…',
  'Przygotowujemy strony planera…',
];

const STEPS_PL = [
  'Odczytujemy cyfry daty urodzenia…',
  'Obliczamy liczbę świadomości…',
  'Odkrywamy liczbę misji…',
  'Budujemy matrycę przeznaczenia…',
  'Sprawdzamy, co przyniesie nowy rok…',
  'Zapisujemy Twoją osobistą analizę…',
];

const PLANNER_STEPS_UK = [
  'Фіксуємо пункт призначення — 31 грудня…',
  'Прокладаємо курс назад: грудень, листопад, жовтень…',
  'Ставимо квартальні маяки…',
  'Звіряємо маршрут з енергією ваших місяців…',
  'Позначаємо мілини та шторми — і як їх обійти…',
  'Готуємо сторінки планера…',
];

const STEPS_UK = [
  'Зчитуємо цифри дати народження…',
  'Обчислюємо число свідомості…',
  'Розкриваємо число місії…',
  'Будуємо матрицю долі…',
  'Дивимося, що готує новий рік…',
  'Записуємо ваш персональний розбір…',
];

const PLANNER_STEPS = [
  'Фиксируем пункт назначения — 31 декабря…',
  'Прокладываем курс обратно: декабрь, ноябрь, октябрь…',
  'Ставим квартальные маяки…',
  'Сверяем маршрут с энергией ваших месяцев…',
  'Отмечаем мели и шторма — и как их обойти…',
  'Готовим страницы планера…',
];

const STEPS = [
  'Считываем цифры даты рождения…',
  'Вычисляем число сознания…',
  'Раскрываем число миссии…',
  'Строим матрицу судьбы…',
  'Смотрим, что готовит новый год…',
  'Записываем ваш персональный разбор…',
];

export default function Decoding({ mode = 'report' }: { mode?: 'report' | 'planner' }) {
  const lang = useLang();
  const steps = lang === 'pl' ? (mode === 'planner' ? PLANNER_STEPS_PL : STEPS_PL) : lang === 'uk' ? (mode === 'planner' ? PLANNER_STEPS_UK : STEPS_UK) : mode === 'planner' ? PLANNER_STEPS : STEPS;
  const [i, setI] = useState(0);
  const [code, setCode] = useState('');
  useEffect(() => {
    const a = setInterval(() => setI((x) => Math.min(x + 1, steps.length - 1)), mode === 'planner' ? 12000 : 4500);
    const b = setInterval(() => setCode(Array.from({ length: 12 }, () => '0123456789ᚠᚢᚦᚨᚱ一二三'[Math.floor(Math.random() * 18)]).join(' ')), 90);
    return () => {
      clearInterval(a);
      clearInterval(b);
    };
  }, [mode, steps.length]);
  return (
    <div className="decoding" role="status" aria-live="polite">
      <div className="decoding-orb">
        <img src={lang === 'pl' ? '/seal-pl.webp' : '/seal.webp'} alt="" width={140} height={140} />
      </div>
      <div className="decoding-code" aria-hidden>{code}</div>
      <p className="decoding-text">{steps[i]}</p>
      <p className="muted small">{mode === 'planner' ? tr(lang, 'Обычно это занимает 1–3 минуты', 'Зазвичай це займає 1–3 хвилини', 'Zwykle trwa to 1–3 minuty') : tr(lang, 'Обычно это занимает до 1,5 минут', 'Зазвичай це займає до 1,5 хвилини', 'Zwykle trwa to do 1,5 minuty')}.{' '}
        {tr(lang, 'Не закрывайте страницу.', 'Не закривайте сторінку.', 'Nie zamykaj strony.')}</p>
    </div>
  );
}
