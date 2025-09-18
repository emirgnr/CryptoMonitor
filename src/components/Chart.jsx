import { useEffect, useMemo, useState } from "react";
import { API } from "../lib_api.js";

const intervals = [
  { k: "1m", n: 60, label: "1m" },
  { k: "5m", n: 60, label: "5m" },
  { k: "1h", n: 48, label: "1h" },
  { k: "1d", n: 60, label: "1d" },
];

export default function Chart({ symbol, fetchJSON, livePoint }) {
  const [iv, setIv] = useState("1m");
  const [data, setData] = useState([]);

  useEffect(() => {
    let alive = true;
    const cfg = intervals.find((x) => x.k === iv) || intervals[0];
    fetchJSON(API.KLINES(symbol, cfg.k, cfg.n))
      .then((arr) => {
        if (!alive) return;
        setData(arr.map((k) => Number(k[4])));
      })
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, [symbol, iv, fetchJSON]);

  // live append when 1m
  useEffect(() => {
    if (iv !== "1m") return;
    if (!livePoint) return;
    setData((d) => {
      if (!d?.length) return d;
      const nd = d.slice();
      nd[nd.length - 1] = livePoint;
      return nd;
    });
  }, [livePoint, iv]);

  const path = useMemo(() => {
    const values = data;
    if (!values?.length) return null;
    const w = 600,
      h = 160,
      p = 8;
    const min = Math.min(...values),
      max = Math.max(...values);
    const sx = (i) => (i / (values.length - 1)) * (w - p * 2) + p;
    const sy = (v) => h - ((v - min) / (max - min || 1)) * (h - p * 2) - p;
    const pts = values
      .map((v, i) => `${sx(i).toFixed(1)},${sy(v).toFixed(1)}`)
      .join(" ");
    const area = `M ${sx(0)},${h - p} L ${pts} L ${sx(values.length - 1)},${
      h - p
    } Z`;
    const last = values.at(-1),
      prev = values.at(-2) ?? last;
    const color = last >= prev ? "#22c55e" : "#ef4444";
    return {
      pts,
      area,
      color,
      w,
      h,
      p,
      lastX: sx(values.length - 1),
      lastY: sy(last),
    };
  }, [data]);

  return (
    <div className="card p-4">
      <div className="flex items-center justify-end gap-1">
        <div className="flex gap-1">
          {intervals.map((it) => (
            <button
              key={it.k}
              onClick={() => setIv(it.k)}
              className={`btn btn-xs ${
                iv === it.k ? "btn-accent" : "btn-ghost"
              }`}
            >
              {it.label}
            </button>
          ))}
        </div>
      </div>
      <div className="mt-2">
        {!path ? (
          <div className="text-xs text-muted">Grafik yukleniyor...</div>
        ) : (
          <svg
            className="w-full"
            viewBox={`0 0 ${path.w} ${path.h}`}
            preserveAspectRatio="none"
          >
            <defs>
              <linearGradient id="grad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={path.color} stopOpacity="0.35" />
                <stop offset="100%" stopColor={path.color} stopOpacity="0.02" />
              </linearGradient>
            </defs>
            <path d={path.area} fill="url(#grad)" stroke="none" />
            <polyline
              points={path.pts}
              fill="none"
              stroke={path.color}
              strokeWidth="2"
            />
            <circle cx={path.lastX} cy={path.lastY} r="3.5" fill={path.color} />
          </svg>
        )}
      </div>
    </div>
  );
}
