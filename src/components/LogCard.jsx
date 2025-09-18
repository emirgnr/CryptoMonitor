export default function LogCard({ logger }) {
  return (
    <div className="card p-4 h-full">
      <div className="flex items-center gap-3">
        <h3 className="font-semibold">İşlemler</h3>
        <button className="btn btn-ghost ml-auto" onClick={logger.clear}>
          Temizle
        </button>
      </div>
      <div
        ref={logger.wrapRef}
        className="mt-3 space-y-2 max-h-[320px] overflow-auto pr-1"
      >
        {logger.items.length === 0 && (
          <div className="text-xs text-muted border border-white/10 rounded-xl p-4 text-center">
            Kayıt yok.
          </div>
        )}
        {logger.items.map((it) => (
          <div key={it.id} className="border border-white/10 rounded-xl p-3">
            <div className="flex items-center gap-3 text-xs">
              <span className="text-muted">
                {new Date(it.ts).toLocaleTimeString("tr-TR")}
              </span>
              <span
                className={`pill ${
                  it.level === "ERROR"
                    ? "border-red-500/50 text-red-300"
                    : it.level === "WARN"
                    ? "border-yellow-500/50 text-yellow-200"
                    : "border-accent/50 text-blue-200"
                }`}
              >
                {it.level}
              </span>
              <span className="ml-auto text-muted">
                {it.src || "UI"}
                {it.symbol ? ` • ${it.symbol}` : ""}
              </span>
            </div>
            <div className="mt-1 text-sm">{it.msg}</div>
            {it.meta && Object.keys(it.meta).length > 0 && (
              <details className="mt-2">
                <summary className="cursor-pointer text-xs text-muted">
                  detaylar
                </summary>
                <pre className="mt-1 text-[11px] bg-[#0b0f14] border border-white/10 rounded-xl p-2 overflow-auto">
                  {JSON.stringify(it.meta, null, 2)}
                </pre>
              </details>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
