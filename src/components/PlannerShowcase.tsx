// «Фотографии» планера — настоящие страницы PDF.
const PAGES = [
  { src: '/planner/cover.webp', caption: 'Обложка с вашей целью' },
  { src: '/planner/goal.webp', caption: 'Пункт назначения и обязательство' },
  { src: '/planner/map.webp', caption: 'Карта маршрута: 4 квартала, 12 вех' },
  { src: '/planner/month.webp', caption: '12 страниц месяцев: задачи, привычки, итоги' },
  { src: '/planner/storms.webp', caption: 'Шторма на пути: план «если… то…»' },
];

export default function PlannerShowcase() {
  return (
    <div className="showcase" data-reveal>
      <div className="showcase-track">
        {PAGES.map((p, i) => (
          <figure className="sheet" key={p.src} style={{ ['--r' as string]: `${(i % 2 ? 1 : -1) * (1.5 + (i % 3))}deg` }}>
            <img src={p.src} alt={p.caption} width={720} height={1018} loading="lazy" />
            <figcaption>{p.caption}</figcaption>
          </figure>
        ))}
      </div>
      <p className="showcase-hint muted small">Листайте → · Пример планера: цель «200 партнёров за год»</p>
    </div>
  );
}
