import { tr, useLang } from '../lang';
import { useState } from 'react';
import { PLANNER_LIMITS, type PlannerInput, type Sphere } from '../../shared/planner';
import { tables } from '../../shared/tables';
import { parseDate } from '../../shared/suicai';
import { loadPendingDate, loadPendingPlanner } from '../api';

export default function PlannerForm({ onSubmit, error }: { onSubmit: (i: PlannerInput) => void; error?: string }) {
  const [f, setF] = useState<PlannerInput>(() => ({ name: '', birthDate: loadPendingDate(), sphere: 'money', niche: '', goal: '', metric: '', current: '', why: '', ...loadPendingPlanner() }));
  const [err, setErr] = useState('');
  const lang = useLang();
  const { SPHERES } = tables(lang);
  const set = (k: keyof PlannerInput) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => setF({ ...f, [k]: e.target.value });

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!f.name.trim()) return setErr(tr(lang, 'Укажите имя', "Вкажіть ім'я"));
    if (!parseDate(f.birthDate)) return setErr(tr(lang, 'Укажите дату рождения', 'Вкажіть дату народження'));
    if (f.goal.trim().length < 5) return setErr(tr(lang, 'Опишите цель', 'Опишіть мету'));
    setErr('');
    onSubmit(f);
  };

  return (
    <form className="card order-form" onSubmit={submit} data-reveal>
      <label htmlFor="pn">{tr(lang, 'Ваше имя', "Ваше ім'я")}</label>
      <input id="pn" autoComplete="given-name" maxLength={60} value={f.name} onChange={set('name')} required />
      <label htmlFor="pd">{tr(lang, 'Дата рождения', 'Дата народження')}</label>
      <input id="pd" type="date" min="1900-01-01" max="2100-12-31" value={f.birthDate} onChange={set('birthDate')} required />
      <label htmlFor="ps">{tr(lang, 'Сфера цели', 'Сфера мети')}</label>
      <select id="ps" value={f.sphere} onChange={set('sphere')}>
        {(Object.keys(SPHERES) as Sphere[]).map((k) => (
          <option key={k} value={k}>
            {SPHERES[k]}
          </option>
        ))}
      </select>
      <label htmlFor="pni">{tr(lang, 'Ваша ниша — чем вы занимаетесь', 'Ваша ніша — чим ви займаєтеся')}</label>
      <input id="pni" maxLength={PLANNER_LIMITS.niche} value={f.niche} onChange={set('niche')} placeholder={tr(lang, 'Например: сетевой бизнес, маникюр, IT, мама в декрете', 'Наприклад: мережевий бізнес, манікюр, IT, мама в декреті')} />
      <label htmlFor="pg">{tr(lang, 'Главная цель на год', 'Головна мета на рік')}</label>
      <textarea id="pg" rows={3} maxLength={PLANNER_LIMITS.goal} value={f.goal} onChange={set('goal')} placeholder={tr(lang, 'Например: выйти на доход 3000 € в месяц от своего дела', 'Наприклад: вийти на дохід 3000 € на місяць від своєї справи')} required />
      <label htmlFor="pm">{tr(lang, 'Как поймёте, что цель достигнута? (число)', 'Як зрозумієте, що мету досягнуто? (число)')}</label>
      <input id="pm" maxLength={PLANNER_LIMITS.metric} value={f.metric} onChange={set('metric')} placeholder={tr(lang, '3000 € в месяц / минус 10 кг / 50 клиентов', '3000 € на місяць / мінус 10 кг / 50 клієнтів')} />
      <label htmlFor="pc">{tr(lang, 'Где вы сейчас?', 'Де ви зараз?')}</label>
      <textarea id="pc" rows={2} maxLength={PLANNER_LIMITS.current} value={f.current} onChange={set('current')} placeholder={tr(lang, 'Например: 1200 € в месяц, работаю по найму', 'Наприклад: 1200 € на місяць, працюю найманим працівником')} />
      <label htmlFor="pw">{tr(lang, 'Зачем вам это?', 'Навіщо вам це?')}</label>
      <textarea id="pw" rows={2} maxLength={PLANNER_LIMITS.why} value={f.why} onChange={set('why')} placeholder={tr(lang, 'Что изменится в вашей жизни, когда цель будет достигнута', 'Що зміниться у вашому житті, коли мету буде досягнуто')} />
      {(err || error) && <p className="error">{err || error}</p>}
      <button className="btn btn-gold btn-lg btn-block">{tr(lang, 'Проложить маршрут', 'Прокласти маршрут')}</button>
      <p className="small muted center">{tr(lang, 'Подготовка займёт 1–3 минуты. Не закрывайте страницу.', 'Підготовка займе 1–3 хвилини. Не закривайте сторінку.')}</p>
    </form>
  );
}
