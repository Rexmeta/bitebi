type Balance={peggedUSD?:number}
type Asset={chainCirculating?:Record<string,{current?:Balance;circulatingPrevWeek?:Balance;circulatingPrevDay?:Balance}>}
export type ChainDelta={chain:string;before:number;after:number;count:number;delta:number}
export function matchedChains(assets:Asset[],period:'circulatingPrevWeek'|'circulatingPrevDay') {
  const totals=new Map<string,ChainDelta>()
  for(const asset of assets) for(const [chain,values] of Object.entries(asset.chainCirculating??{})){
    const before=values?.[period]?.peggedUSD,after=values?.current?.peggedUSD
    if(typeof before!=='number'||typeof after!=='number'||!Number.isFinite(before+after)||before<0||after<0||before+after===0) continue
    const row=totals.get(chain)??{chain,before:0,after:0,count:0,delta:0}
    row.before+=before;row.after+=after;row.delta=row.after-row.before;row.count++
    totals.set(chain,row)
  }
  return [...totals.values()].sort((a,b)=>Math.abs(b.delta)-Math.abs(a.delta))
}
export function chainBalance(rows:ChainDelta[]) {
  const up=rows.reduce((sum,r)=>sum+Math.max(0,r.delta),0)
  const down=rows.reduce((sum,r)=>sum+Math.max(0,-r.delta),0)
  const gross=up+down
  return {up,down,net:up-down,offset:gross?200*Math.min(up,down)/gross:null}
}
