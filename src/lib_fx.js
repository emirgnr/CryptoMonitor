import { storage } from './lib_storage.js'
import { API } from './lib_api.js'

const FX_KEY = 'fx_usdt_try_v1'

export async function refreshFxUSDTTRY(fetchJSON){
  try{
    const j = await fetchJSON(API.PRICE_ONE('USDTTRY'))
    const rate = Number(j?.price)
    if (Number.isFinite(rate) && rate > 0){
      storage.set(FX_KEY, { rate, ts: Date.now() })
      return rate
    }
  }catch{}
  // fallback: keep old or 32
  const old = storage.get(FX_KEY, { rate: 32 })
  return Number(old.rate)||32
}

export function getFxUSDTTRY(){
  const v = storage.get(FX_KEY, { rate: 32 })
  return Number(v?.rate)||32
}
