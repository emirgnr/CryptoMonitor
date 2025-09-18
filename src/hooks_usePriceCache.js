import { useCallback, useRef } from 'react'
import { API } from './lib_api.js'
export default function usePriceCache(fetchJSON){
  const cache = useRef(new Map()); const stamp = useRef(0); const ttl=3000; const pending = useRef(null)
  const preload = useCallback(async (force=false)=>{
    if (!force && Date.now()-stamp.current<ttl && cache.current.size) return
    if (pending.current) return pending.current
    pending.current = (async ()=>{
      const arr = await fetchJSON(API.PRICES)
      cache.current.clear(); for (const it of arr) cache.current.set(it.symbol, Number(it.price))
      stamp.current = Date.now()
    })().finally(()=>{ pending.current=null })
    return pending.current
  }, [fetchJSON])
  const ensure = useCallback(async (symbols=[])=>{
    if (Date.now()-stamp.current>=ttl || !cache.current.size) await preload()
    if (symbols.some(s=>!cache.current.has(s))) await preload(true)
  }, [preload])
  const get = useCallback(sym => cache.current.get(sym) ?? null, [])
  return { ensure, get }
}
