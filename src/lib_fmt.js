import { getFxUSDTTRY } from './lib_fx.js'
import { storage } from './lib_storage.js'

export const toNum = (v, def = 0) => {
  const n = Number(String(v).replace(',', '.'))
  return Number.isFinite(n) ? n : def
}

export const fmt = (v, min = 2, max = 8) => {
  const n = Number(v)
  return Number.isFinite(n) ? n.toLocaleString('tr-TR', { minimumFractionDigits: min, maximumFractionDigits: max }) : '—'
}

export const fmtMoney = (v) => {
  const n = Number(v)
  if (!Number.isFinite(n)) return '—'
  try {
    const s = storage.get('settings_v1', { currency:'USD' })
    const cur = (s?.currency || 'USD').toUpperCase()
    const rate = getFxUSDTTRY()
    const val = cur === 'TRY' ? n * rate : n
    const currency = cur === 'TRY' ? 'TRY' : 'USD'
    return val.toLocaleString('tr-TR', { style:'currency', currency, minimumFractionDigits: 2, maximumFractionDigits: 8 })
  } catch {
    return n.toLocaleString('tr-TR', { style:'currency', currency:'USD', minimumFractionDigits: 2, maximumFractionDigits: 8 })
  }
}

// Backwards compatibility
export const fmtUSD = fmtMoney
