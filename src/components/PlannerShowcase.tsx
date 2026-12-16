import { tr, useLang } from '../lang';
// «Фотографии» планера — настоящие страницы PDF.
const CAPTIONS_UK = ['Обкладинка з вашою метою', 'Пункт призначення і зобов\'язання', 'Карта маршруту: 4 квартали, 12 результатів місяців', '12 сторінок місяців: завдання, звички, підсумки', 'Шторми на шляху: план «якщо… то…»'];

const PAGES = [
  { src: '/planner/cover.webp', caption: 'Обложка с вашей целью' },
  { src: '/planner/goal.webp', caption: 'Пункт назначения и обязательство' },
  { src: '/planner/map.webp', caption: 'Карта маршрута: 4 квартала, 12 результатов месяцев' },
  { src: '/planner/month.webp', caption: '12 страниц месяцев: задачи, привычки, итоги' },
  { src: '/planner/storms.webp', caption: 'Шторма на пути: план «если… то…»' },
];

export default function PlannerShowcase() {
  const lang = useLang();
  return (
    <div className="showcase" data-reveal>
      <div className="showcase-track">
        {PAGES.map((p0, i) => {
          const p = { ...p0, caption: lang === 'uk' ? CAPTIONS_UK[i] : p0.caption };
          return (
          <figure className="sheet" key={p.src} style={{ ['--r' as string]: `${(i % 2 ? 1 : -1) * (1.5 + (i % 3))}deg` }}>
            <img src={p.src} alt={p.caption} width={720} height={1018} loading="lazy" />
            <figcaption>{p.caption}</figcaption>
          </figure>
          );
        })}
      </div>
      <p className="showcase-hint muted small">{tr(lang, 'Листайте → · Пример планера: цель «200 партнёров за год»', 'Гортайте → · Приклад планера: мета «200 партнерів за рік»')}</p>
    </div>
  );
}
