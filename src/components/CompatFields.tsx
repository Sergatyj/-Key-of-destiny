import type { CompatInput } from '../../shared/compat';
import { tr, useLang } from '../lang';

/** Поля пары: он и она — имя и дата рождения. */
export default function CompatFields({ v, set, prefix }: { v: Partial<CompatInput>; set: (k: keyof CompatInput, val: string) => void; prefix: string }) {
  const lang = useLang();
  return (
    <div className="compat-fields">
      <fieldset>
        <legend>♂ {tr(lang, 'Он', 'Він', 'On')}</legend>
        <label htmlFor={`${prefix}-na`}>{tr(lang, 'Имя', "Ім'я", 'Imię')}</label>
        <input id={`${prefix}-na`} maxLength={60} value={v.nameA || ''} onChange={(e) => set('nameA', e.target.value)} placeholder={tr(lang, 'Например, Андрей', 'Наприклад, Андрій', 'Na przykład Andrzej')} />
        <label htmlFor={`${prefix}-da`}>{tr(lang, 'Дата рождения', 'Дата народження', 'Data urodzenia')}</label>
        <input id={`${prefix}-da`} type="date" min="1900-01-01" max="2100-12-31" value={v.dateA || ''} onChange={(e) => set('dateA', e.target.value)} />
      </fieldset>
      <fieldset>
        <legend>♀ {tr(lang, 'Она', 'Вона', 'Ona')}</legend>
        <label htmlFor={`${prefix}-nb`}>{tr(lang, 'Имя', "Ім'я", 'Imię')}</label>
        <input id={`${prefix}-nb`} maxLength={60} value={v.nameB || ''} onChange={(e) => set('nameB', e.target.value)} placeholder={tr(lang, 'Например, Ольга', 'Наприклад, Ольга', 'Na przykład Ola')} />
        <label htmlFor={`${prefix}-db`}>{tr(lang, 'Дата рождения', 'Дата народження', 'Data urodzenia')}</label>
        <input id={`${prefix}-db`} type="date" min="1900-01-01" max="2100-12-31" value={v.dateB || ''} onChange={(e) => set('dateB', e.target.value)} />
      </fieldset>
    </div>
  );
}
