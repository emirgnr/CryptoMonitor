import { useCallback, useRef } from 'react'
export default function useAbortableFetch(logger){
  const inflight = useRef(new Set())
  const fetchJSON = useCallback(async (url, { timeout=8000, ...opts }={})=>{
    const endpoint = (url.match(/\/api\/v3\/[a-zA-Z0-9/_-]+/) || ['İstek'])[0]
    const ctrl = new AbortController(); const t=setTimeout(()=>ctrl.abort('timeout'), timeout); inflight.current.add(ctrl)
    try{
      const res = await fetch(url, { ...opts, signal: ctrl.signal })
      const json = await res.clone().json().catch(()=>null)
      if (!res.ok) { logger.error(`HTTP ${res.status}`, { src:'NET', endpoint }); throw new Error(`HTTP ${res.status} — ${endpoint}`) }
      return json
    } finally { clearTimeout(t); inflight.current.delete(ctrl) }
  }, [logger])
  const cancelInflight = useCallback(()=>{ inflight.current.forEach(c=>c.abort('refresh-cancelled')); inflight.current.clear() }, [])
  return { fetchJSON, cancelInflight }
}
