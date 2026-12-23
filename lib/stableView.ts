import type { StablecoinStats } from '../app/types'

export function stableRows(payload: {data?:Record<string,StablecoinStats>}) {
  return Object.values(payload?.data ?? {}).filter(c=>c && typeof c.name==='string' && typeof c.symbol==='string' && Number.isFinite(c.circulating_supply) && c.circulating_supply>0)
    .map(c=>({...c,circulation:c.circulating_supply,chains:(c.chains||[]).filter(x=>x.circulating>0)}))
}
export function change(value:number | null) {
  return typeof value==='number' && Number.isFinite(value)?`${value>0?'+':''}${value.toFixed(2)}%`:'—'
}
export function price(value:number | null) {
  return typeof value==='number' && Number.isFinite(value)?`$${value.toFixed(4)}`:'—'
}
export function collected(at?:string) {
  return at && Number.isFinite(Date.parse(at)) ? `${new Date(at).toLocaleString('ko-KR',{timeZone:'Asia/Seoul'})} KST` : '시각 미제공'
}
