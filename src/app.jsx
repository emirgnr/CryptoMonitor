import React, { useCallback, useEffect, useRef, useState } from "react";
import Header from "./components/Header.jsx";
import Controls from "./components/Controls.jsx";
import SymbolSearch from "./components/SymbolSearch.jsx";
import Chart from "./components/Chart.jsx";
import HeadBlock from "./components/HeadBlock.jsx";
import StatsGrid from "./components/StatsGrid.jsx";
import Favorites from "./components/Favorites.jsx";
import LogCard from "./components/LogCard.jsx";
import BottomBar from "./components/BottomBar.jsx";
import RefreshFAB from "./components/RefreshFAB.jsx";
import SettingsSheet from "./components/SettingsSheet.jsx";
import PriceAlert from "./components/PriceAlert.jsx";

import { API, SYM_KEY, AUTO_KEY, FAV_KEY } from "./lib_api.js";
import { fmt } from "./lib_fmt.js";
import { storage } from "./lib_storage.js";
import useLogger from "./hooks_useLogger.js";
import useAbortableFetch from "./hooks_useAbortableFetch.js";
import usePriceCache from "./hooks_usePriceCache.js";
import { applyTheme, getSavedTheme } from "./lib_theme.js";
import { startTickerWS } from "./lib_ws.js";
import { startKline1mWS } from "./lib_ws_kline.js";
import { notifyCross } from "./lib_alert.js";
import { refreshFxUSDTTRY } from "./lib_fx.js";

const AUTO_INTERVAL_SEC = 5;
const AUTO_TICK_MS = 250;

export default function App() {
  const logger = useLogger();
  const { fetchJSON, cancelInflight } = useAbortableFetch(logger);
  const priceCache = usePriceCache(fetchJSON);

  const [symbol, setSymbol] = useState(storage.get(SYM_KEY, "BTCUSDT"));
  const [auto, setAuto] = useState({
    enabled: !!storage.get(AUTO_KEY, false),
    rem: AUTO_INTERVAL_SEC,
  });
  const [status, setStatus] = useState("INFO: Favori hesap");
  const [stats, setStats] = useState({
    change: "—",
    high: "—",
    low: "—",
    vol: "—",
    updated: "—",
    priceText: "—",
    changeSign: "good",
  });
  const [favorites, setFavorites] = useState(storage.get(FAV_KEY, []));
  const [showSettings, setShowSettings] = useState(false);
  const [fxRate, setFxRate] = useState(0);
  const [livePoint, setLivePoint] = useState(null);
  const busyRef = useRef(false);
  const autoTimerRef = useRef(null);
  const deadlineRef = useRef(null);
  const lastAutoRemRef = useRef(AUTO_INTERVAL_SEC);
  const symbolRef = useRef(symbol);
  const autoEnabledRef = useRef(auto.enabled);
  const pendingRefreshRef = useRef(null);

  const resetAutoCountdown = useCallback(
    (sec = AUTO_INTERVAL_SEC) => {
      try {
        deadlineRef.current = Date.now() + sec * 1000;
        lastAutoRemRef.current = sec;
        setAuto((a) => (a.enabled ? { ...a, rem: sec } : a));
      } catch {}
    },
    [setAuto]
  );

  useEffect(() => {
    symbolRef.current = symbol;
  }, [symbol]);
  useEffect(() => {
    autoEnabledRef.current = auto.enabled;
  }, [auto.enabled]);
  useEffect(() => cancelInflight, [cancelInflight]);

  // helpers
  const setStatusClean = useCallback((level, msg) => {
    const strip = (s) =>
      String(s || "")
        .replace(/https?:\/\/\S+/gi, "")
        .replace(/(?:^|\s)\/api\/\S+/gi, "")
        .replace(/\s{2,}/g, " ")
        .trim();
    const clamp = (s, n = 48) => (s.length > n ? s.slice(0, n - 1) + "..." : s);
    setStatus(`${level}: ${clamp(strip(msg))}`);
  }, []);

  const updateFavPrices = useCallback(async () => {
    const need = [...new Set([symbol, ...favorites.map((f) => f.symbol)])];
    await priceCache.ensure(need);
    setFavorites((cur) =>
      cur.map((f) => {
        const price = priceCache.get(f.symbol);
        const qty = Number(f.qty) || 0,
          ref = Number(f.ref) || 0;
        const side =
          (f.side || "buy").toLowerCase() === "sell" ? "SELL" : "BUY";
        const diff = ref ? price - ref : null;
        const pnl =
          ref && qty
            ? side === "BUY"
              ? (price - ref) * qty
              : (ref - price) * qty
            : null;
        const total = Number.isFinite(price * qty) ? price * qty : 0;
        return { ...f, _price: price, _diff: diff, _pnl: pnl, _total: total };
      })
    );
  }, [favorites, priceCache, symbol]);

  // Unified loader that fetches ticker + klines and updates all dependent UI

  const loadAllFor = useCallback(
    async (sym) => {
      const sTarget = (sym || symbol).toUpperCase();
      try {
        const [tick, kl] = await Promise.all([
          fetchJSON(API.TICKER_24H(sTarget)),
          fetchJSON(API.KLINES(sTarget, "1m", 60)),
        ]);
        const price = Number(tick.lastPrice);
        const chg = Number(tick.priceChange);
        const pct = Number(tick.priceChangePercent);
        const high = Number(tick.highPrice);
        const low = Number(tick.lowPrice);
        const vol = Number(tick.volume);
        const updated = new Date(tick.closeTime).toLocaleString("tr-TR");

        setStats((prev) => ({
          ...prev,
          change: `${chg >= 0 ? "+" : ""}${fmt(chg)} (${
            Number.isFinite(pct) ? pct.toFixed(2) : "0.00"
          }%)`,
          changeSign: pct >= 0 ? "good" : "bad",
          high: fmt(high),
          low: fmt(low),
          vol: fmt(vol, 0, 2),
          updated,
          priceText: fmt(price),
        }));

        // push latest price to live point so chart marker jumps
        setLivePoint(price);
      } catch (e) {
        console.error(e);
      }
    },
    [symbol, fmt, fetchJSON]
  );

  const refreshAll = useCallback(
    async (nextSym) => {
      const target = nextSym || symbol;
      if (busyRef.current) {
        pendingRefreshRef.current = target;
        return;
      }
      busyRef.current = true;
      pendingRefreshRef.current = null;
      setStatusClean("INFO", "Yenileniyor...");
      try {
        const need = new Set([target, ...favorites.map((f) => f.symbol)]);
        await priceCache.ensure([...need]);
        await loadAllFor(target);
        await new Promise((r) => setTimeout(r, 120));
        await updateFavPrices();
        setStatusClean("INFO", "Yenileme tamam");
      } catch (e) {
        const message = e?.message || String(e);
        if (!/abort/i.test(message) && message !== "refresh-cancelled") {
          logger.error(message);
        }
      } finally {
        busyRef.current = false;
        const pending = pendingRefreshRef.current;
        pendingRefreshRef.current = null;
        if (pending) {
          await refreshAll(pending);
        }
      }
    },
    [
      symbol,
      favorites,
      priceCache,
      loadAllFor,
      updateFavPrices,
      setStatusClean,
      logger,
    ]
  );
  const manualRefresh = useCallback(async () => {
    resetAutoCountdown();
    await refreshAll();
  }, [refreshAll]);

  // boot: theme + deep link + first refresh
  useEffect(() => {
    applyTheme(getSavedTheme());
    try {
      const p = new URLSearchParams(location.search);
      const s = p.get("symbol");
      if (s) {
        const v = String(s).toUpperCase();
        setSymbol(v);
        storage.set(SYM_KEY, v);
      } else {
        try {
          const ok = /^[A-Z0-9]{3,12}$/.test(String(symbol || ""));
          if (!ok) {
            setSymbol("BTCUSDT");
            storage.set(SYM_KEY, "BTCUSDT");
          }
        } catch {
          setSymbol("BTCUSDT");
          storage.set(SYM_KEY, "BTCUSDT");
        }
      }
    } catch {}
    refreshAll();
    // FX boot + loop
    refreshFxUSDTTRY(fetchJSON).then((r) => setFxRate(Number(r) || 0));
    const fxId = setInterval(() => {
      refreshFxUSDTTRY(fetchJSON).then((r) => setFxRate(Number(r) || 0));
    }, 60_000);
    return () => clearInterval(fxId);
  }, []);

  const applySymbol = useCallback(
    async (s) => {
      const v = String(s || "")
        .toUpperCase()
        .trim();
      if (!v) return;
      setSymbol(v);
      storage.set(SYM_KEY, v);
      logger.info(`Sembol: ${v}`);
      resetAutoCountdown();
      try {
        await refreshAll(v);
      } catch {}
    },
    [logger, refreshAll]
  );

  // persistence
  useEffect(() => {
    storage.set(AUTO_KEY, auto.enabled);
  }, [auto.enabled]);
  useEffect(() => {
    storage.set(SYM_KEY, symbol);
  }, [symbol]);
  useEffect(() => {
    storage.set(FAV_KEY, favorites);
  }, [favorites]);

  // Auto-refresh engine (start/stop with absolute deadline)
  function stopAuto() {
    if (autoTimerRef.current) {
      clearInterval(autoTimerRef.current);
      autoTimerRef.current = null;
    }
    deadlineRef.current = null;
  }
  function startAuto() {
    stopAuto();
    if (!autoEnabledRef.current) return;
    resetAutoCountdown();
    autoTimerRef.current = setInterval(async () => {
      if (!autoEnabledRef.current || !deadlineRef.current) return;
      const now = Date.now();
      const remainingMs = Math.max(0, deadlineRef.current - now);
      const remaining = Math.max(0, Math.ceil(remainingMs / 1000));
      if (remaining !== lastAutoRemRef.current) {
        lastAutoRemRef.current = remaining;
        setAuto((a) => (a.enabled ? { ...a, rem: remaining } : a));
      }
      if (remaining === 0) {
        try {
          await refreshAll(symbolRef.current);
        } finally {
          resetAutoCountdown();
        }
      }
    }, AUTO_TICK_MS);
  }
  useEffect(() => {
    auto.enabled ? startAuto() : stopAuto();
    return stopAuto;
  }, [auto.enabled, symbol]);
  // WS: live ticker -> priceText
  useEffect(() => {
    if (!symbol) return;
    const stop = startTickerWS(symbol, (j) => {
      const p = Number(j.c || j.l || j.P || 0);
      if (!Number.isFinite(p)) return;
      setStats((s) => ({
        ...s,
        priceText: p.toLocaleString("tr-TR", {
          minimumFractionDigits: 2,
          maximumFractionDigits: 8,
        }),
      }));
    });
    return () => {
      try {
        stop && stop();
      } catch {}
    };
  }, [symbol]);

  // WS: kline 1m -> chart last point + alert crossing
  useEffect(() => {
    if (!symbol) return;
    const stop = startKline1mWS(symbol, (k) => {
      const last = Number(k.c);
      if (Number.isFinite(last)) {
        setLivePoint(last);
        try {
          const st = JSON.parse(localStorage.getItem("alert_v1") || "{}");
          const t = Number(st.t);
          if (t && last >= t) {
            notifyCross("Hedef fiyat", `${symbol} -> ${last}`);
            localStorage.setItem("alert_v1", JSON.stringify({ t: "" }));
          }
        } catch {}
      }
    });
    return () => {
      try {
        stop && stop();
      } catch {}
    };
  }, [symbol]);

  // favorites helpers
  const addFav = useCallback(
    (sym, qty, side, price) => {
      const s = String(sym || "")
        .toUpperCase()
        .trim();
      let sd = (side || "buy").toLowerCase();
      if (sd === "alis") sd = "buy";
      if (sd === "satis") sd = "sell";
      if (!["buy", "sell"].includes(sd)) sd = "buy";
      const amount = Number(qty),
        ref = Number(price);
      if (!s || !/^[A-Z0-9]{3,12}$/.test(s))
        return alert("Sembol formati hatali");
      if (!(amount >= 0)) return alert("Miktar sayisal olmali");
      if (!(ref >= 0)) return alert("Birim fiyat sayisal olmali");
      if (favorites.length >= 4) return alert("Favori limiti dolu (4)");
      if (favorites.some((f) => f.symbol === s)) return alert("Zaten ekli");
      setFavorites((cur) => [
        ...cur,
        { symbol: s, qty: amount, side: sd, ref },
      ]);
      logger.info(`Favori eklendi: ${s}`);
      setTimeout(updateFavPrices, 0);
    },
    [favorites, logger, updateFavPrices]
  );

  const removeFav = useCallback(
    (idx) => {
      setFavorites((cur) => {
        const r = cur[idx];
        const next = cur.filter((_, i) => i !== idx);
        logger.info(`Favori silindi: ${r?.symbol || idx}`);
        return next;
      });
      setTimeout(updateFavPrices, 0);
    },
    [logger, updateFavPrices]
  );

  return (
    <div className="min-h-screen">
      <Header
        onOpenSettings={() => setShowSettings(true)}
        onToggleTheme={() => {
          const cur = getSavedTheme();
          const next = cur === "dark" ? "light" : "dark";
          applyTheme(next);
        }}
      />
      <main className="max-w-6xl mx-auto px-4 py-4 pb-24 sm:pb-10 grid gap-4">
        <Controls
          symbol={symbol}
          onApply={applySymbol}
          onRefresh={manualRefresh}
          auto={auto}
          setAuto={setAuto}
          status={status}
        />
        <SymbolSearch onPick={applySymbol} />
        <HeadBlock symbol={symbol} priceText={stats.priceText} />
        <Chart symbol={symbol} fetchJSON={fetchJSON} livePoint={livePoint} />
        <StatsGrid stats={stats} />
        <PriceAlert price={stats.priceText} />

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <section id="section-fav">
            <Favorites
              favorites={favorites}
              setFavorites={setFavorites}
              onRemove={removeFav}
              onAdd={addFav}
            />
          </section>
          <section id="section-log">
            <LogCard logger={logger} />
          </section>
        </div>
      </main>
      <BottomBar
        onRefresh={manualRefresh}
        onOpenSettings={() => setShowSettings(true)}
      />
      <RefreshFAB onClick={manualRefresh} />
      {showSettings && (
        <SettingsSheet
          auto={auto}
          setAuto={setAuto}
          fxRate={fxRate}
          onClose={() => setShowSettings(false)}
        />
      )}
    </div>
  );
}
