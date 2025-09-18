export default function Sparkline({ values }) {
  if (!values?.length)
    return (
      <div className="card p-3">
        <div className="text-xs text-muted">Grafik yukleniyor...</div>
      </div>
    );
  const w = 500,
    h = 100,
    p = 6;
  const min = Math.min(...values),
    max = Math.max(...values);
  const sx = (i) => (i / (values.length - 1)) * (w - p * 2) + p;
  const sy = (v) => h - ((v - min) / (max - min || 1)) * (h - p * 2) - p;
  const pts = values
    .map((v, i) => `${sx(i).toFixed(1)},${sy(v).toFixed(1)}`)
    .join(" ");
  const last = values.at(-1),
    prev = values.at(-2) ?? last;
  const color = last >= prev ? "#22c55e" : "#ef4444";
  return (
    <div className="card p-4">
      <svg className="w-full" viewBox="0 0 500 100" preserveAspectRatio="none">
        <polyline points={pts} fill="none" stroke={color} strokeWidth="2" />
        <circle cx={sx(values.length - 1)} cy={sy(last)} r="3" fill={color} />
      </svg>
    </div>
  );
}
