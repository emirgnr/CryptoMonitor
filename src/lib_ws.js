export function startTickerWS(symbol, onMsg){
  let ws = null
  let stopped = false
  let retry = 0

  const open = () => {
    if (stopped) return
    const stream = `${symbol.toLowerCase()}@ticker`
    ws = new WebSocket(`wss://stream.binance.com:9443/ws/${stream}`)
    ws.onmessage = (ev) => {
      try { const j = JSON.parse(ev.data); onMsg && onMsg(j) } catch {}
    }
    ws.onclose = () => {
      if (stopped) return
      retry = Math.min(retry + 1, 6)
      const backoff = 500 * retry
      setTimeout(open, backoff)
    }
    ws.onerror = () => { try{ ws.close() }catch{} }
  }
  open()
  return () => { stopped = true; try{ ws && ws.close() }catch(e){} }
}
