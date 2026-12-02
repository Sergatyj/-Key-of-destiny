import { useState } from 'react';
import { PLANNER_LIMITS, SPHERES, type Sphere } from '../../shared/planner';
import { loadPendingPlanner, savePendingPlanner, type PendingPlanner } from '../api';

/** Шаг 1 перед оплатой планера: сфера, ниша и цель. Сохраняется на устройстве и подставляется после оплаты. */
export default function PlannerPrefill() {
  const [f, setF] = useState<PendingPlanner>(() => ({ sphere: 'money', ...loadPendingPlanner() }));
  const set = (k: keyof PendingPlanner) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const next = { ...f, [k]: e.target.value };
    setF(next);
    savePendingPlanner(next);
    document.getElementById('planner-prefill')?.classList.remove('need');
  };
  return (
    <div className="prefill" id="planner-prefill">
      <p className="eyebrow">Шаг 1 · расскажите о своей цели</p>
      <label htmlFor="pf-sphere">Сфера</label>
      <select id="pf-sphere" value={f.sphere} onChange={set('sphere')}>
        {(Object.keys(SPHERES) as Sphere[]).map((k) => (
          <option key={k} value={k}>
            {SPHERES[k]}
          </option>
        ))}
      </select>
      <label htmlFor="pf-niche">Ваша ниша — чем вы занимаетесь</label>
      <input id="pf-niche" maxLength={PLANNER_LIMITS.niche} value={f.niche || ''} onChange={set('niche')} placeholder="Например: сетевой бизнес, маникюр, IT" />
      <label htmlFor="pf-goal">Чего хотите достичь к 31 декабря</label>
      <textarea id="pf-goal" rows={2} maxLength={PLANNER_LIMITS.goal} value={f.goal || ''} onChange={set('goal')} placeholder="Например: 200 человек в команде и 3000 € в месяц" />
      <p className="need-hint">Заполните нишу и цель — по ним мы построим планер и пример заполнения именно для вас ↑</p>
      <p className="eyebrow step2">Шаг 2 · оплата</p>
    </div>
  );
}
