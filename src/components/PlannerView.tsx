import { tables } from '../../shared/tables';
import { tr, useLang } from '../lang';
import { plannerToText } from '../../shared/planner';
import { plannerPdfName, type SavedPlanner } from '../api';
import DocActions from './DocActions';
import Seal from './Seal';
import { useReveal } from './useReveal';

export default function PlannerView({ saved }: { saved: SavedPlanner }) {
  const { planner: p, token } = saved;
  const lang = useLang();
  const { PERSONAL_YEAR } = tables(lang);
  useReveal([p.id, lang]);
  return (
    <article className="report planner">
      <header className="report-head" data-reveal>
        <Seal size="sm" />
        <p className="eyebrow">{tr(lang, 'Маршрут к цели', 'Маршрут до мети', 'Droga do celu')} · {p.year}</p>
        <h1 className="report-title">{p.title}</h1>
        <p className="muted">
          {tr(lang, 'Персональный год', 'Персональний рік', 'Rok osobisty')} {p.calc.personalYear} — {PERSONAL_YEAR[p.calc.personalYear].title.toLowerCase()}
        </p>
      </header>

      <section className="card goal-card" data-reveal>
        <p className="eyebrow">{tr(lang, 'Пункт назначения · 31 декабря', 'Пункт призначення · 31 грудня', 'Punkt docelowy · 31 grudnia')}</p>
        <p className="goal-statement">{p.goalStatement}</p>
        <h3 className="card-title">{tr(lang, 'Зачем', 'Навіщо', 'Dlaczego')}</h3>
        <p>{p.why}</p>
        <h3 className="card-title">{tr(lang, 'Кем я становлюсь', 'Ким я стаю', 'Kim się staję')}</h3>
        <p><i>{p.identity}</i></p>
        <h3 className="card-title">{tr(lang, 'Картина финиша', 'Картина фінішу', 'Obraz mety')}</h3>
        <p>{p.finishLine}</p>
        {p.bestMonths.length > 0 && <p className="best-months">{tr(lang, 'Месяцы для рывка:', 'Місяці для ривка:', 'Miesiące na zryw:')} <b>{p.bestMonths.join(' · ')}</b></p>}
      </section>

      <section className="card" data-reveal>
        <h2 className="sec-title">{tr(lang, 'Карта маршрута', 'Карта маршруту', 'Mapa trasy')}</h2>
        <div className="quarters">
          {p.quarters.map((q) => (
            <div className="quarter" key={q.name}>
              <span className="eyebrow">{q.name}</span>
              <b>{q.milestone}</b>
              <small>{tr(lang, 'Фокус', 'Фокус', 'Fokus')}: {q.focus}</small>
            </div>
          ))}
        </div>
        <ol className="route">
          {p.months.map((m) => (
            <li key={m.month}>
              <span className="route-month">{m.month}</span>
              <span className="route-ms">{m.milestone}</span>
            </li>
          ))}
        </ol>
      </section>

      {p.months.map((m) => (
        <section className="card report-section month" key={m.month} data-reveal>
          <h2>
            <span className="glyph" aria-hidden>{m.month.slice(0, 3)}</span>
            {m.month} · {m.theme}
          </h2>
          <p><b>{tr(lang, 'Результат месяца', 'Результат місяця', 'Wynik miesiąca')}:</b> {m.milestone}</p>
          <ul>
            {m.actions.map((a, i) => (
              <li key={i}>{a}</li>
            ))}
          </ul>
          <p className="muted small">{tr(lang, 'Измеряем', 'Вимірюємо', 'Mierzymy')}: {m.metric}</p>
          <p className="muted small">{tr(lang, 'Энергия месяца', 'Енергія місяця', 'Energia miesiąca')}: {m.energy}</p>
        </section>
      ))}

      <section className="card report-section" data-reveal>
        <h2>{tr(lang, 'Шторма на пути: план «если… то…»', 'Шторми на шляху: план «якщо… то…»', 'Sztormy po drodze: plan „jeśli… to…”')}</h2>
        <ul>
          {p.obstacles.map((o, i) => (
            <li key={i}>
              <b>{o.obstacle}.</b> {o.ifThen}
            </li>
          ))}
        </ul>
        <h3 className="card-title">{tr(lang, 'Еженедельный ритуал · 20 минут', 'Щотижневий ритуал · 20 хвилин', 'Cotygodniowy rytuał · 20 minut')}</h3>
        <ul>
          {p.weeklyRitual.map((r, i) => (
            <li key={i}>{r}</li>
          ))}
        </ul>
      </section>

      {p.example && (
        <section className="card report-section" data-reveal>
          <h2>
            {tr(lang, 'Как заполнять планер — пример', 'Як заповнювати планер — приклад', 'Jak wypełniać planer — przykład')}
            {p.input.niche ? tr(lang, ` для сферы «${p.input.niche}»`, ` для сфери «${p.input.niche}»`, ` dla branży „${p.input.niche}”`) : ''}
          </h2>
          <h3 className="card-title">
            {tr(lang, 'Задачи по неделям', 'Завдання за тижнями', 'Zadania na tygodnie')} ({p.example.month.toLowerCase()})
          </h3>
          <ul>
            {p.example.weekTasks.map((t, i) => (
              <li key={i}>
                <b>
                  {tr(lang, 'Неделя', 'Тиждень', 'Tydzień')} {i + 1}:
                </b>{' '}
                {t}
              </li>
            ))}
          </ul>
          <p>
            <b>{tr(lang, 'Привычки для трекера:', 'Звички для трекера:', 'Nawyki do trackera:')}</b> {p.example.habits.join(' · ')}
          </p>
          <p>
            <b>{tr(lang, 'Итоги месяца:', 'Підсумки місяця:', 'Podsumowanie miesiąca:')}</b> {p.example.review.done} {p.example.review.blocked} {p.example.review.change} {tr(lang, 'Прогресс', 'Прогрес', 'Postęp')}:{' '}
            {p.example.review.progress}.
          </p>
          <ul>
            {p.example.tips.map((t, i) => (
              <li key={i}>{t}</li>
            ))}
          </ul>
        </section>
      )}

      <blockquote className="affirmation" data-reveal>{p.lang === 'pl' ? `„${p.affirmation}”` : `«${p.affirmation}»`}</blockquote>

      <p className="center muted small" data-reveal>
        {tr(
          lang,
          'В PDF — до 25 страниц для печати: обязательство с подписью, карта маршрута, страница на каждый месяц с задачами по неделям, трекером привычек и итогами, пример заполнения для вашей ниши и итоги года.',
          'У PDF — до 25 сторінок для друку: зобов\'язання з підписом, карта маршруту, сторінка на кожен місяць із завданнями за тижнями, трекером звичок і підсумками, приклад заповнення для вашої ніші та підсумки року.', 'W pliku PDF — do 25 stron do druku: zobowiązanie z podpisem, mapa trasy, strona na każdy miesiąc z zadaniami na tygodnie, trackerem nawyków i podsumowaniem, przykład wypełnienia dla Twojej branży oraz podsumowanie roku.',
        )}
      </p>
      <DocActions token={token} fileName={plannerPdfName(p)} text={() => plannerToText(p)} pdfLabel={tr(lang, '⬇ Скачать планер (PDF, до 25 стр.)', '⬇ Завантажити планер (PDF, до 25 стор.)', '⬇ Pobierz planer (PDF, do 25 str.)')} />
    </article>
  );
}
