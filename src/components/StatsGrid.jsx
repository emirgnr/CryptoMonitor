export default function StatsGrid({ stats }) {
  const items = [
    {
      k: "24s Degisim",
      v: stats.change,
      cls: stats.changeSign === "bad" ? "text-red-400" : "text-green-400",
    },
    { k: "24s Yuksek", v: stats.high },
    { k: "24s Dusuk", v: stats.low },
    { k: "Hacim (Base)", v: stats.vol },
    { k: "Son Guncelleme", v: stats.updated },
  ];
  return (
    <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
      {items.map((it, i) => (
        <div key={i} className="card px-3 py-2">
          <div className="text-[11px] text-muted">{it.k}</div>
          <div className={`text-sm font-medium truncate ${it.cls || ""}`}>
            {it.v}
          </div>
        </div>
      ))}
    </div>
  );
}
