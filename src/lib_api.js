export const API = { PRICE_ONE: (s)=>`https://api.binance.com/api/v3/ticker/price?symbol=${s}`,
  TICKER_24H: (s) => `https://api.binance.com/api/v3/ticker/24hr?symbol=${s}`,
  PRICES: `https://api.binance.com/api/v3/ticker/price`,
  KLINES: (s, i = '1m', lim = 60) => `https://api.binance.com/api/v3/klines?symbol=${s}&interval=${i}&limit=${lim}`,
}
export const SYM_KEY = 'lastSymbol.v1'
export const AUTO_KEY = 'auto.v1'
export const FAV_KEY = 'favCoins.v2'
