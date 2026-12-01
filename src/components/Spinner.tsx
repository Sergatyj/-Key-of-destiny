import { useEffect, useState } from 'react';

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
  const steps = mode === 'planner' ? PLANNER_STEPS : STEPS;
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
        <img src="/seal.webp" alt="" width={140} height={140} />
      </div>
      <div className="decoding-code" aria-hidden>{code}</div>
      <p className="decoding-text">{steps[i]}</p>
      <p className="muted small">{mode === 'planner' ? 'Обычно это занимает 1–2 минуты' : 'Обычно это занимает 20–60 секунд'}. Не закрывайте страницу.</p>
    </div>
  );
}
