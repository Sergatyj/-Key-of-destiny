import { useEffect, useState } from 'react';

const STEPS = [
  'Считываем цифры даты рождения…',
  'Вычисляем число сознания…',
  'Раскрываем число миссии…',
  'Строим матрицу судьбы…',
  'Смотрим, что готовит новый год…',
  'Записываем ваш персональный разбор…',
];

export default function Decoding() {
  const [i, setI] = useState(0);
  const [code, setCode] = useState('');
  useEffect(() => {
    const a = setInterval(() => setI((x) => Math.min(x + 1, STEPS.length - 1)), 4500);
    const b = setInterval(() => setCode(Array.from({ length: 12 }, () => '0123456789ᚠᚢᚦᚨᚱ一二三'[Math.floor(Math.random() * 18)]).join(' ')), 90);
    return () => {
      clearInterval(a);
      clearInterval(b);
    };
  }, []);
  return (
    <div className="decoding" role="status" aria-live="polite">
      <div className="decoding-orb">
        <img src="/seal.webp" alt="" width={140} height={140} />
      </div>
      <div className="decoding-code" aria-hidden>{code}</div>
      <p className="decoding-text">{STEPS[i]}</p>
      <p className="muted small">Обычно это занимает 20–40 секунд. Не закрывайте страницу.</p>
    </div>
  );
}
