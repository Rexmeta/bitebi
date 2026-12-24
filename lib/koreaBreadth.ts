type Ticker = { market:string; signed_change_rate:number; acc_trade_price_24h:number }
export function koreaBreadth(input:Ticker[]) {
  const rows = [...new Map(input.filter(t => /^KRW-.+/.test(t?.market) && Number.isFinite(t.signed_change_rate) && Number.isFinite(t.acc_trade_price_24h) && t.acc_trade_price_24h >= 0).map(t=>[t.market,t])).values()]
  const volume = rows.reduce((sum,t)=>sum+t.acc_trade_price_24h,0)
  const rising = rows.filter(t=>t.signed_change_rate>0).length
  const falling = rows.filter(t=>t.signed_change_rate<0).length
  const leaders = rows.slice().sort((a,b)=>b.acc_trade_price_24h-a.acc_trade_price_24h).slice(0,5)
  return {
    volume24hKrw:volume || null,
    breadth:rows.length ? {count:rows.length,rising,falling,rate:100*rising/rows.length,
      concentration:volume ? 100*leaders.reduce((sum,t)=>sum+t.acc_trade_price_24h,0)/volume : null,
      leaders:leaders.map(t=>t.market.slice(4))} : null,
    topGainers:rows.sort((a,b)=>b.signed_change_rate-a.signed_change_rate).slice(0,10).map(t=>({market:t.market,changeRate:t.signed_change_rate*100}))
  }
}
