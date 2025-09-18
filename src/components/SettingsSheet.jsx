import { useEffect, useState } from "react";
import { storage } from "../lib_storage.js";

const KEY = "settings_v1";

export default function SettingsSheet({ auto, setAuto, fxRate = 0, onClose }) {
  const [currency, setCurrency] = useState(
    storage.get(KEY, { currency: "USD" }).currency
  );
  useEffect(() => {
    storage.set(KEY, { currency });
  }, [currency]);

  const fx =
    fxRate ||
    JSON.parse(localStorage.getItem("fx_usdt_try_v1") || "{}").rate ||
    32;

  return (
    <div className="fixed inset-0 z-40">
      <div className="absolute inset-0 bg-black/40" onClick={onClose}></div>
      <div className="absolute bottom-0 inset-x-0 sm:right-6 sm:bottom-6 sm:inset-x-auto sm:w-[420px] bg-card/95 border border-white/10 rounded-t-2xl sm:rounded-2xl p-4 shadow-soft backdrop-blur">
        <div className="flex items-center gap-2">
          <div className="font-semibold">Ayarlar</div>
          <button className="ml-auto btn btn-ghost" onClick={onClose}>
            Kapat
          </button>
        </div>
        <div className="grid grid-cols-2 gap-3 mt-3">
          <label className="text-sm">
            <div className="text-xs text-muted">Para Birimi</div>
            <select
              className="select w-full"
              value={currency}
              onChange={(e) => setCurrency(e.target.value)}
            >
              <option value="USD">USD</option>
              <option value="TRY">TRY</option>
            </select>
          </label>
          <label className="text-sm">
            <div className="text-xs text-muted">USD to TRY (canli)</div>
            <input className="input w-full" value={fx} readOnly />
            <div className="text-[11px] text-muted mt-1">
              Kaynak: Binance USDTTRY
            </div>
          </label>

          <label className="text-sm col-span-2">
            <div className="text-xs text-muted">Otomatik Yenile</div>
            <div className="flex items-center gap-2">
              <input
                type="checkbox"
                className="h-4 w-4 accent-accent"
                checked={!!auto.enabled}
                onChange={(e) =>
                  setAuto((a) => ({ ...a, enabled: e.target.checked, rem: 5 }))
                }
              />
              <span>
                {auto.enabled ? (
                  <>
                    Acik <span className="badge">{`${auto.rem} s`}</span>
                  </>
                ) : (
                  "Kapali"
                )}
              </span>
            </div>
          </label>
        </div>
      </div>
    </div>
  );
}
