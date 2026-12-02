import { plannerToText } from '../../shared/planner';
import { PERSONAL_YEAR } from '../../shared/suicai';
import { plannerPdfName, type SavedPlanner } from '../api';
import DocActions from './DocActions';
import Seal from './Seal';
import { useReveal } from './useReveal';

export default function PlannerView({ saved, defaultEmail }: { saved: SavedPlanner; defaultEmail?: string | null }) {
  const { planner: p, token } = saved;
  useReveal([p.id]);
  return (
    <article className="report planner">
      <header className="report-head" data-reveal>
        <Seal size="sm" />
        <p className="eyebrow">Маршрут к цели · {p.year}</p>
        <h1 className="report-title">{p.title}</h1>
        <p className="muted">
          Персональный год {p.calc.personalYear} — {PERSONAL_YEAR[p.calc.personalYear].title.toLowerCase()}
        </p>
      </header>

      <section className="card goal-card" data-reveal>
        <p className="eyebrow">Пункт назначения · 31 декабря</p>
        <p className="goal-statement">{p.goalStatement}</p>
        <h3 className="card-title">Зачем</h3>
        <p>{p.why}</p>
        <h3 className="card-title">Кем я становлюсь</h3>
        <p><i>{p.identity}</i></p>
        <h3 className="card-title">Картина финиша</h3>
        <p>{p.finishLine}</p>
        {p.bestMonths.length > 0 && <p className="best-months">Месяцы для рывка: <b>{p.bestMonths.join(' · ')}</b></p>}
      </section>

      <section className="card" data-reveal>
        <h2 className="sec-title">Карта маршрута</h2>
        <div className="quarters">
          {p.quarters.map((q) => (
            <div className="quarter" key={q.name}>
              <span className="eyebrow">{q.name}</span>
              <b>{q.milestone}</b>
              <small>Фокус: {q.focus}</small>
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
          <p><b>Веха:</b> {m.milestone}</p>
          <ul>
            {m.actions.map((a, i) => (
              <li key={i}>{a}</li>
            ))}
          </ul>
          <p className="muted small">Измеряем: {m.metric}</p>
          <p className="muted small">Энергия месяца: {m.energy}</p>
        </section>
      ))}

      <section className="card report-section" data-reveal>
        <h2>Шторма на пути: план «если… то…»</h2>
        <ul>
          {p.obstacles.map((o, i) => (
            <li key={i}>
              <b>{o.obstacle}.</b> {o.ifThen}
            </li>
          ))}
        </ul>
        <h3 className="card-title">Еженедельный ритуал · 20 минут</h3>
        <ul>
          {p.weeklyRitual.map((r, i) => (
            <li key={i}>{r}</li>
          ))}
        </ul>
      </section>

      {p.example && (
        <section className="card report-section" data-reveal>
          <h2>Как заполнять планер — пример{p.input.niche ? ` для сферы «${p.input.niche}»` : ''}</h2>
          <h3 className="card-title">Задачи по неделям ({p.example.month.toLowerCase()})</h3>
          <ul>
            {p.example.weekTasks.map((t, i) => (
              <li key={i}>
                <b>Неделя {i + 1}:</b> {t}
              </li>
            ))}
          </ul>
          <p>
            <b>Привычки для трекера:</b> {p.example.habits.join(' · ')}
          </p>
          <p>
            <b>Итоги месяца:</b> {p.example.review.done} {p.example.review.blocked} {p.example.review.change} Прогресс: {p.example.review.progress}.
          </p>
          <ul>
            {p.example.tips.map((t, i) => (
              <li key={i}>{t}</li>
            ))}
          </ul>
        </section>
      )}

      <blockquote className="affirmation" data-reveal>«{p.affirmation}»</blockquote>

      <p className="center muted small" data-reveal>
        В PDF — 18 страниц для печати: обязательство с подписью, карта маршрута, страница на каждый месяц с задачами по неделям, трекером привычек и итогами, пример заполнения для вашей ниши и итоги года.
      </p>
      <DocActions token={token} fileName={plannerPdfName(p)} text={() => plannerToText(p)} defaultEmail={defaultEmail} pdfLabel="⬇ Скачать планер (PDF, 18 стр.)" />
    </article>
  );
}
