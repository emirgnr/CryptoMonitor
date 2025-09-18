import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
export default function useLogger(){
  const [items, setItems] = useState([])
  const seq = useRef(0)
  const wrapRef = useRef(null)
  const push = useCallback(rec => setItems(p=>[...p, rec].slice(-2000)), [])
  const write = useCallback((level, msg, meta={}) => {
    push({ id: ++seq.current, ts: Date.now(), level: (level||'INFO').toUpperCase(), msg: String(msg??''), src: meta.src||'App', symbol: meta.symbol||null, meta })
  }, [push])
  const api = useMemo(()=> ({
    info:(m,meta)=>write('INFO', m, meta),
    warn:(m,meta)=>write('WARN', m, meta),
    error:(m,meta)=>write('ERROR', m, meta),
    clear:()=>setItems([]),
    items, wrapRef
  }), [items, write])
  useEffect(()=>{
    const w=wrapRef.current
    if (!w) return
    w.scrollTop = w.scrollHeight
  }, [items])
  return api
}