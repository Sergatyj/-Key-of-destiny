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
    if (!f.name.trim()) return setErr(tr(lang, 'Укажите имя', "Вкажіть ім'я", 'Podaj imię'));
    if (!parseDate(f.birthDate)) return setErr(tr(lang, 'Укажите дату рождения', 'Вкажіть дату народження', 'Podaj datę urodzenia'));
    if (f.goal.trim().length < 5) return setErr(tr(lang, 'Опишите цель', 'Опишіть мету', 'Opisz cel'));
    setErr('');
    onSubmit(f);
  };

  return (
    <form className="card order-form" onSubmit={submit} data-reveal>
      <label htmlFor="pn">{tr(lang, 'Ваше имя', "Ваше ім'я", 'Twoje imię')}</label>
      <input id="pn" autoComplete="given-name" maxLength={60} value={f.name} onChange={set('name')} required />
      <label htmlFor="pd">{tr(lang, 'Дата рождения', 'Дата народження', 'Data urodzenia')}</label>
      <input id="pd" type="date" min="1900-01-01" max="2100-12-31" value={f.birthDate} onChange={set('birthDate')} required />
      <label htmlFor="ps">{tr(lang, 'Сфера цели', 'Сфера мети', 'Obszar celu')}</label>
      <select id="ps" value={f.sphere} onChange={set('sphere')}>
        {(Object.keys(SPHERES) as Sphere[]).map((k) => (
          <option key={k} value={k}>
            {SPHERES[k]}
          </option>
        ))}
      </select>
      <label htmlFor="pni">{tr(lang, 'Ваша ниша — чем вы занимаетесь', 'Ваша ніша — чим ви займаєтеся', 'Twoja branża — czym się zajmujesz')}</label>
      <input id="pni" maxLength={PLANNER_LIMITS.niche} value={f.niche} onChange={set('niche')} placeholder={tr(lang, 'Например: сетевой бизнес, маникюр, IT, мама в декрете', 'Наприклад: мережевий бізнес, манікюр, IT, мама в декреті', 'Na przykład: marketing sieciowy, manicure, IT, urlop macierzyński')} />
      <label htmlFor="pg">{tr(lang, 'Главная цель на год', 'Головна мета на рік', 'Główny cel na rok')}</label>
      <textarea id="pg" rows={3} maxLength={PLANNER_LIMITS.goal} value={f.goal} onChange={set('goal')} placeholder={tr(lang, 'Например: выйти на доход 3000 € в месяц от своего дела', 'Наприклад: вийти на дохід 3000 € на місяць від своєї справи', 'Na przykład: zarabiać 3000 € miesięcznie na własnej działalności')} required />
      <label htmlFor="pm">{tr(lang, 'Как поймёте, что цель достигнута? (число)', 'Як зрозумієте, що мету досягнуто? (число)', 'Po czym poznasz, że cel został osiągnięty? (liczba)')}</label>
      <input id="pm" maxLength={PLANNER_LIMITS.metric} value={f.metric} onChange={set('metric')} placeholder={tr(lang, '3000 € в месяц / минус 10 кг / 50 клиентов', '3000 € на місяць / мінус 10 кг / 50 клієнтів', '3000 € miesięcznie / minus 10 kg / 50 klientów')} />
      <label htmlFor="pc">{tr(lang, 'Где вы сейчас?', 'Де ви зараз?', 'Gdzie jesteś teraz?')}</label>
      <textarea id="pc" rows={2} maxLength={PLANNER_LIMITS.current} value={f.current} onChange={set('current')} placeholder={tr(lang, 'Например: 1200 € в месяц, работаю по найму', 'Наприклад: 1200 € на місяць, працюю найманим працівником', 'Na przykład: 1200 € miesięcznie, praca na etacie')} />
      <label htmlFor="pw">{tr(lang, 'Зачем вам это?', 'Навіщо вам це?', 'Dlaczego to dla Ciebie ważne?')}</label>
      <textarea id="pw" rows={2} maxLength={PLANNER_LIMITS.why} value={f.why} onChange={set('why')} placeholder={tr(lang, 'Что изменится в вашей жизни, когда цель будет достигнута', 'Що зміниться у вашому житті, коли мету буде досягнуто', 'Co zmieni się w Twoim życiu, gdy cel zostanie osiągnięty')} />
      {(err || error) && <p className="error">{err || error}</p>}
      <button className="btn btn-gold btn-lg btn-block">{tr(lang, 'Проложить маршрут', 'Прокласти маршрут', 'Wyznacz trasę')}</button>
      <p className="small muted center">{tr(lang, 'Подготовка займёт 1–3 минуты. Не закрывайте страницу.', 'Підготовка займе 1–3 хвилини. Не закривайте сторінку.', 'Przygotowanie potrwa 1–3 minuty. Nie zamykaj strony.')}</p>
    </form>
  );
}
