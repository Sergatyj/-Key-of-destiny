import { tr, useLang } from '../lang';
import { useState } from 'react';
import { PLANNER_LIMITS, type Sphere } from '../../shared/planner';
import { tables } from '../../shared/tables';
import { loadPendingPlanner, savePendingPlanner, type PendingPlanner } from '../api';

/** Шаг 1 перед оплатой планера: сфера, ниша и цель. Сохраняется на устройстве и подставляется после оплаты. */
export default function PlannerPrefill() {
  const lang = useLang();
  const { SPHERES } = tables(lang);
  const [f, setF] = useState<PendingPlanner>(() => ({ sphere: 'money', ...loadPendingPlanner() }));
  const set = (k: keyof PendingPlanner) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const next = { ...f, [k]: e.target.value };
    setF(next);
    savePendingPlanner(next);
    document.getElementById('planner-prefill')?.classList.remove('need');
  };
  return (
    <div className="prefill" id="planner-prefill">
      <p className="eyebrow">{tr(lang, 'Шаг 1 · расскажите о своей цели', 'Крок 1 · розкажіть про свою мету', 'Krok 1 · opowiedz o swoim celu')}</p>
      <label htmlFor="pf-sphere">{tr(lang, 'Сфера', 'Сфера', 'Obszar')}</label>
      <select id="pf-sphere" value={f.sphere} onChange={set('sphere')}>
        {(Object.keys(SPHERES) as Sphere[]).map((k) => (
          <option key={k} value={k}>
            {SPHERES[k]}
          </option>
        ))}
      </select>
      <label htmlFor="pf-niche">{tr(lang, 'Ваша ниша — чем вы занимаетесь', 'Ваша ніша — чим ви займаєтеся', 'Twoja branża — czym się zajmujesz')}</label>
      <input id="pf-niche" maxLength={PLANNER_LIMITS.niche} value={f.niche || ''} onChange={set('niche')} placeholder={tr(lang, 'Например: сетевой бизнес, маникюр, IT', 'Наприклад: мережевий бізнес, манікюр, IT', 'Na przykład: marketing sieciowy, manicure, IT')} />
      <label htmlFor="pf-goal">{tr(lang, 'Чего хотите достичь к 31 декабря', 'Чого хочете досягти до 31 грудня', 'Co chcesz osiągnąć do 31 grudnia')}</label>
      <textarea id="pf-goal" rows={2} maxLength={PLANNER_LIMITS.goal} value={f.goal || ''} onChange={set('goal')} placeholder={tr(lang, 'Например: 200 человек в команде и 3000 € в месяц', 'Наприклад: 200 людей у команді та 3000 € на місяць', 'Na przykład: 200 osób w zespole i 3000 € miesięcznie')} />
      <p className="need-hint">
        {tr(lang, 'Заполните нишу и цель — по ним мы построим планер и пример заполнения именно для вас ↑', 'Заповніть нішу та мету — за ними ми побудуємо планер і приклад заповнення саме для вас ↑', 'Podaj branżę i cel — na ich podstawie zbudujemy planer i przykład wypełnienia właśnie dla Ciebie ↑')}
      </p>
      <p className="eyebrow step2">{tr(lang, 'Шаг 2 · оплата', 'Крок 2 · оплата', 'Krok 2 · płatność')}</p>
    </div>
  );
}
