import { useEffect, useState } from "react";
import { ensureNotifyPermission } from "../lib_alert.js";
import { storage } from "../lib_storage.js";
const KEY = "alert_v1";
export default function PriceAlert({ price }) {
  const [target, setTarget] = useState(() => storage.get(KEY, { t: "" }).t);
  useEffect(() => {
    storage.set(KEY, { t: target });
  }, [target]);
  return (
    <div className="card p-4">
      <div className="flex items-center gap-2">
        <div className="font-semibold">Hedef Fiyat Uyarısı</div>
        <button
          className="ml-auto btn btn-ghost h-8 px-3 text-xs"
          onClick={() => ensureNotifyPermission()}
        >
          İzin Ver
        </button>
      </div>
      <div className="mt-2 grid grid-cols-2 gap-3">
        <label className="text-sm col-span-2 sm:col-span-1">
          <div className="text-xs text-muted">Hedef (USD)</div>
          <input
            className="input w-full"
            value={target}
            onChange={(e) => setTarget(e.target.value)}
            placeholder="orn. 85000"
            inputMode="decimal"
          />
        </label>
        <div className="text-xs text-muted col-span-2 sm:col-span-1">
          Anlık: <span className="badge">{price}</span>
        </div>
      </div>
    </div>
  );
}
