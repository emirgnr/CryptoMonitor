import { useEffect, useMemo, useState } from "react";
export default function SymbolSearch({ onPick }) {
  const [all, setAll] = useState([]);
  const [q, setQ] = useState("");
  const [open, setOpen] = useState(false);

  useEffect(() => {
    // cache in session
    const cacheKey = "exchangeInfo_cache_v1";
    const saved = sessionStorage.getItem(cacheKey);
    if (saved) {
      try {
        setAll(JSON.parse(saved));
      } catch {}
    }
    fetch("https://api.binance.com/api/v3/exchangeInfo")
      .then((r) => r.json())
      .then((j) => {
        const syms = (j.symbols || [])
          .map((s) => s.symbol)
          .filter((s) => s.endsWith("USDT"));
        setAll(syms);
        sessionStorage.setItem(cacheKey, JSON.stringify(syms));
      })
      .catch(() => {});
  }, []);

  const list = useMemo(() => {
    const s = q.trim().toUpperCase();
    if (!s) return all.slice(0, 50);
    return all.filter((x) => x.includes(s)).slice(0, 50);
  }, [all, q]);

  return (
    <div className="card p-4">
      <div className="flex items-center gap-2">
        <div className="font-semibold">Sembol Ara</div>
        <div className="text-xs text-muted">(/api/v3/exchangeInfo)</div>
        <button
          className="ml-auto btn btn-ghost"
          onClick={() => setOpen((o) => !o)}
        >
          {open ? "Gizle" : "Göster"}
        </button>
      </div>
      {open && (
        <div className="mt-3">
          <input
            className="input w-full"
            placeholder="orn. TONUSDT veya TON"
            value={q}
            onChange={(e) => setQ(e.target.value)}
          />
          <div className="mt-2 max-h-60 overflow-auto grid grid-cols-2 sm:grid-cols-4 gap-2 pr-1">
            {list.map((sym) => (
              <button
                key={sym}
                className="btn btn-ghost"
                onClick={() => onPick(sym)}
              >
                {sym}
              </button>
            ))}
            {list.length === 0 && (
              <div className="text-xs text-muted">Eslesme yok.</div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
