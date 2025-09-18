import { useEffect, useState } from "react";
import { RefreshCw, PlayCircle } from "lucide-react";

export default function Controls({
  symbol,
  onApply,
  onRefresh,
  auto,
  setAuto,
  status,
}) {
  const presets = ["BTCUSDT", "ETHUSDT", "BNBUSDT", "SOLUSDT", "XRPUSDT"];
  const [input, setInput] = useState(symbol || "");

  useEffect(() => {
    setInput(symbol || "");
  }, [symbol]);

  const handlePresetChange = (value) => {
    setInput(value);
    onApply(value);
  };

  const handleApply = () => {
    const base = input || symbol || presets[0] || "";
    const next = base.trim().toUpperCase();
    if (!next) return;
    onApply(next);
  };

  const selectValue = presets.includes(symbol) ? symbol : symbol ? symbol : "";

  return (
    <section id="section-top" className="card p-4">
      <div className="grid grid-cols-2 sm:grid-cols-6 gap-3">
        {/* Presets */}
        <div className="col-span-2 sm:col-span-2">
          <div className="label">Hazır semboller</div>
          <select
            className="select w-full"
            value={selectValue}
            onChange={(e) => handlePresetChange(e.target.value)}
          >
            <option value="" disabled>
              Sembol sec
            </option>
            {!presets.includes(symbol) && symbol && (
              <option value={symbol}>{symbol} (ozel)</option>
            )}
            {presets.map((p) => (
              <option key={p} value={p}>
                {p}
              </option>
            ))}
          </select>
        </div>

        {/* Custom symbol */}
        <div className="col-span-2 sm:col-span-2">
          <div className="label">Özel sembol</div>
          <input
            className="input w-full"
            placeholder="Orn: TONUSDT"
            value={input}
            onChange={(e) => setInput(e.target.value.toUpperCase())}
          />
        </div>

        {/* Apply */}
        <div className="col-span-2 sm:col-span-1 flex items-end">
          <button className="btn btn-primary w-full" onClick={handleApply}>
            <PlayCircle className="mr-2 h-4 w-4" /> Uygula
          </button>
        </div>

        {/* Refresh */}
        <div className="col-span-2 sm:col-span-1 flex items-end">
          <button className="btn btn-ghost w-full" onClick={onRefresh}>
            <RefreshCw className="mr-2 h-4 w-4" /> Yenile
          </button>
        </div>
      </div>

      {/* Subbar: Auto + Status */}
      <div className="control-subbar mt-3 px-3 py-2 rounded-xl">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <input
              id="autoSwitch"
              type="checkbox"
              className="auto-switch"
              checked={!!auto.enabled}
              onChange={(e) =>
                setAuto((a) => ({ ...a, enabled: e.target.checked, rem: 5 }))
              }
            />
            <label htmlFor="autoSwitch" className="auto-label text-muted">
              Otomatik yenile:{" "}
              <span className="badge">
                {auto.enabled ? `${auto.rem} s` : "kapali"}
              </span>
            </label>
          </div>
          <div className="text-xs text-muted" aria-live="polite">
            {status}
          </div>
        </div>
      </div>
    </section>
  );
}
