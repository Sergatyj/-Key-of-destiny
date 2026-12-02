import { useState } from 'react';
import { PLANNER_LIMITS, SPHERES, type PlannerInput, type Sphere } from '../../shared/planner';
import { parseDate } from '../../shared/suicai';
import { loadPendingDate, loadPendingPlanner } from '../api';

export default function PlannerForm({ onSubmit, error }: { onSubmit: (i: PlannerInput) => void; error?: string }) {
  const [f, setF] = useState<PlannerInput>(() => ({ name: '', birthDate: loadPendingDate(), sphere: 'money', niche: '', goal: '', metric: '', current: '', why: '', ...loadPendingPlanner() }));
  const [err, setErr] = useState('');
  const set = (k: keyof PlannerInput) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => setF({ ...f, [k]: e.target.value });

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!f.name.trim()) return setErr('Укажите имя');
    if (!parseDate(f.birthDate)) return setErr('Укажите дату рождения');
    if (f.goal.trim().length < 5) return setErr('Опишите цель');
    setErr('');
    onSubmit(f);
  };

  return (
    <form className="card order-form" onSubmit={submit} data-reveal>
      <label htmlFor="pn">Ваше имя</label>
      <input id="pn" autoComplete="given-name" maxLength={60} value={f.name} onChange={set('name')} required />
      <label htmlFor="pd">Дата рождения</label>
      <input id="pd" type="date" min="1900-01-01" max="2100-12-31" value={f.birthDate} onChange={set('birthDate')} required />
      <label htmlFor="ps">Сфера цели</label>
      <select id="ps" value={f.sphere} onChange={set('sphere')}>
        {(Object.keys(SPHERES) as Sphere[]).map((k) => (
          <option key={k} value={k}>
            {SPHERES[k]}
          </option>
        ))}
      </select>
      <label htmlFor="pni">Ваша ниша — чем вы занимаетесь</label>
      <input id="pni" maxLength={PLANNER_LIMITS.niche} value={f.niche} onChange={set('niche')} placeholder="Например: сетевой бизнес, маникюр, IT, мама в декрете" />
      <label htmlFor="pg">Главная цель на год</label>
      <textarea id="pg" rows={3} maxLength={PLANNER_LIMITS.goal} value={f.goal} onChange={set('goal')} placeholder="Например: выйти на доход 3000 € в месяц от своего дела" required />
      <label htmlFor="pm">Как поймёте, что цель достигнута? (число)</label>
      <input id="pm" maxLength={PLANNER_LIMITS.metric} value={f.metric} onChange={set('metric')} placeholder="3000 € в месяц / минус 10 кг / 50 клиентов" />
      <label htmlFor="pc">Где вы сейчас?</label>
      <textarea id="pc" rows={2} maxLength={PLANNER_LIMITS.current} value={f.current} onChange={set('current')} placeholder="Например: 1200 € в месяц, работаю по найму" />
      <label htmlFor="pw">Зачем вам это?</label>
      <textarea id="pw" rows={2} maxLength={PLANNER_LIMITS.why} value={f.why} onChange={set('why')} placeholder="Что изменится в вашей жизни, когда цель будет достигнута" />
      {(err || error) && <p className="error">{err || error}</p>}
      <button className="btn btn-gold btn-lg btn-block">Проложить маршрут</button>
      <p className="small muted center">Подготовка займёт 1–2 минуты. Не закрывайте страницу.</p>
    </form>
  );
}
