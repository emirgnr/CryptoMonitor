import { toNum, fmt, fmtUSD } from "../lib_fmt.js";
export default function Favorites({
  favorites,
  setFavorites,
  onRemove,
  onAdd,
}) {
  const handleAdd = (e) => {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    onAdd(form.get("sym"), form.get("qty"), form.get("side"), form.get("ref"));
    e.currentTarget.reset();
  };
  return (
    <div className="card p-4 h-full">
      <div className="flex items-center gap-3">
        <h3 className="font-semibold">Favorilerim</h3>
        <span className="ml-auto text-xs text-muted">
          Limit: {favorites.length}/4
        </span>
        <button className="btn btn-ghost" onClick={() => setFavorites([])}>
          Tümünü Sil
        </button>
      </div>

      <form
        onSubmit={handleAdd}
        className="grid grid-cols-2 md:grid-cols-6 gap-3 mt-4"
      >
        <div className="col-span-2">
          <div className="label">Sembol</div>
          <input className="input w-full" name="sym" placeholder="BTCUSDT" />
        </div>
        <div>
          <div className="label">Miktar</div>
          <input
            className="input w-full"
            name="qty"
            placeholder="0.05"
            inputMode="decimal"
          />
        </div>
        <div>
          <div className="label">Tür</div>
          <select className="select w-full" name="side">
            <option value="buy">Alış</option>
            <option value="sell">Satış</option>
          </select>
        </div>
        <div>
          <div className="label">Birim fiyat</div>
          <input
            className="input w-full"
            name="ref"
            placeholder="Ref fiyat"
            inputMode="decimal"
          />
        </div>
        <div className="flex items-end">
          <button
            className="btn btn-primary w-full"
            disabled={favorites.length >= 4}
            type="submit"
          >
            Ekle
          </button>
        </div>
      </form>

      {/* List */}
      <div className="mt-4 space-y-2 max-h-[340px] overflow-auto pr-1">
        {favorites.length === 0 && (
          <div className="text-xs text-muted border border-white/10 rounded-xl p-4 text-center">
            Favori yok.
          </div>
        )}
        {favorites.map((f, i) => {
          const side = (f.side || "buy").toLowerCase();
          const pill =
            side === "sell"
              ? "border-red-500/40 text-red-300"
              : "border-green-500/40 text-green-300";
          const diffSign =
            f._diff == null
              ? ""
              : f._diff >= 0
              ? "text-green-400"
              : "text-red-400";
          const pnlSign =
            f._pnl == null
              ? ""
              : f._pnl >= 0
              ? "text-green-400"
              : "text-red-400";
          return (
            <div
              key={i}
              className="flex flex-col gap-3 border border-white/10 rounded-xl p-3 sm:flex-row sm:items-start sm:gap-4"
            >
              <div className="flex items-start gap-3 sm:flex-1 sm:gap-4">
                <div className="text-xs text-muted sm:w-10">#{i + 1}</div>
                <div className="flex-1 min-w-[180px] sm:min-w-[220px]">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="kbd">{f.symbol}</span>
                    <span className={`pill ${pill}`}>{side === "sell" ? "Satis" : "Alis"}</span>
                  </div>
                  <div className="grid grid-cols-[max-content_auto] gap-x-3 gap-y-1 mt-1 text-sm sm:gap-x-6">
                    <div className="text-muted">Miktar</div>
                    <div className="text-right font-medium">{toNum(f.qty)}</div>
                    <div className="text-muted">Ref</div>
                    <div className="text-right">{fmt(f.ref)}</div>
                  </div>
                </div>
              </div>
              <div className="grid grid-cols-[max-content_auto] gap-x-3 gap-y-1 text-sm w-full sm:w-[320px] sm:ml-auto">
                <div className="text-muted">Guncel</div>
                <div className="text-right">{fmt(f._price)}</div>
                <div className="text-muted">Fark</div>
                <div className={`text-right ${diffSign}`}>
                  {f._diff == null
                    ? "-"
                    : `${f._diff >= 0 ? "+" : ""}${fmt(f._diff)}`}
                </div>
                <div className="text-muted">P/L</div>
                <div className={`text-right ${pnlSign}`}>
                  {f._pnl == null
                    ? "-"
                    : `${f._pnl >= 0 ? "+" : ""}${fmtUSD(f._pnl)}`}
                </div>
                <div className="text-muted">Toplam</div>
                <div className="text-right">{fmtUSD(f._total)}</div>
              </div>
              <button
                className="btn btn-ghost self-end sm:self-start sm:ml-2"
                onClick={() => onRemove(i)}
              >
                Sil
              </button>
            </div>
          );
        })}
      </div>

      {/* Footer sums */}
      <div className="mt-4 grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div className="card px-3 py-2">
          <div className="text-[11px] text-muted">Piyasa Degeri</div>
          <div className="text-sm font-semibold">
            {fmtUSD(favorites.reduce((s, f) => s + (Number(f._total) || 0), 0))}
          </div>
        </div>
        <div className="card px-3 py-2">
          <div className="text-[11px] text-muted">Ref Toplam</div>
          <div className="text-sm font-semibold">
            {(() => {
              const val = favorites.reduce(
                (s, f) => s + Number(f.ref || 0) * Number(f.qty || 0),
                0
              );
              return val > 0 ? fmtUSD(val) : "—";
            })()}
          </div>
        </div>
        <div className="card px-3 py-2">
          <div className="text-[11px] text-muted">Genel P/L</div>
          <div className="text-sm font-bold">
            {(() => {
              const hasRef = favorites.some((f) => Number(f.ref));
              if (!hasRef) return "—";
              const pnl = favorites.reduce(
                (s, f) => s + (Number(f._pnl) || 0),
                0
              );
              const sign = pnl >= 0 ? "+" : "";
              return (
                <span className={pnl >= 0 ? "text-green-400" : "text-red-400"}>
                  {sign}
                  {fmtUSD(pnl)}
                </span>
              );
            })()}
          </div>
        </div>
      </div>
    </div>
  );
}

