export function startKline1mWS(symbol, onCandle){
  let ws=null, stopped=false, retry=0
  const open = ()=>{
    if (stopped) return
    const stream = `${symbol.toLowerCase()}@kline_1m`
    ws = new WebSocket(`wss://stream.binance.com:9443/ws/${stream}`)
    ws.onmessage = (ev)=>{
      try{
        const j = JSON.parse(ev.data)
        if (j?.k) onCandle(j.k)
      }catch{}
    }
    ws.onclose = ()=>{ if (stopped) return; retry=Math.min(retry+1,6); setTimeout(open, 400*retry) }
    ws.onerror = ()=>{ try{ ws.close() }catch{} }
  }
  open()
  return ()=>{ stopped=true; try{ ws && ws.close() }catch{} }
}
