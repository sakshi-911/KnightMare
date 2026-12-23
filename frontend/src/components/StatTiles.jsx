// Figures with a small coloured icon: [label, value, icon, colour]
const StatTiles = ({ stats, className = "" }) => (
  <dl className={`grid gap-3 ${className}`}>
    {stats.map(([label, value, icon, tone]) => (
      <div key={label} className="panel panel-lift p-4 flex flex-col">
        <dt className="flex items-center gap-2 text-sm text-soft"><span className={tone}>{icon}</span>{label}</dt>
        <dd className="mt-1 text-2xl font-semibold tabular-nums">{value}</dd>
      </div>
    ))}
  </dl>
);

export default StatTiles;
