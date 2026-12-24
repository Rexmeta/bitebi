import type { StablecoinData, DefiStatsData } from '../app/money-tracker/hooks/useMoneyTrackerData'

type Key = 'supply' | 'tvl' | 'btc'
type Point = {date:string;value:number}
const day=86_400_000
const iso=(ms:number)=>new Date(ms).toISOString().slice(0,10)
const pct=(start:number,end:number)=>(end/start-1)*100
const signed=(value:number)=>`${value>0?'+':''}${value.toFixed(2)}%`

// At most one observation per UTC day. Prefer the daily anchor to an intraday quote.
function daily(input: {date:string|number;value:number}[],today:number) {
  const map=new Map<number,number>()
  const times=new Map<number,number>()
  for(const {date,value} of input){
    const time=typeof date==='number' ? date*(date<1e12?1000:1) : Date.parse(date)
    if(!Number.isFinite(time)||time<=0||time>=today||!Number.isFinite(value)||value<=0) continue
    const key=Math.floor(time/day)*day
    if(time>=(times.get(key)??Infinity)) continue
    times.set(key,time);map.set(key,value)
  }
  return map
}

function interpret(s:number,t:number,b:number){
  const headline=s>0
    ? t>0 ? b>0?'공급·예치액·BTC 동반 상승':'공급과 예치액 확대, BTC는 정체 또는 하락'
      : b>0?'공급과 BTC는 상승, DeFi는 뒤처짐':'공급 확대에도 위험자산 반응은 미약'
    : s<0 ? b>0 ? '공급이 줄었는데 BTC는 상승' : t>0?'공급 감소 속 DeFi 예치액 반등':'공급 감소, 예치액과 BTC도 약세'
    : '스테이블코인 공급 보합'
  const explanation=`달러 스테이블 공급 ${signed(s)}, DeFi 예치액 ${signed(t)}, BTC ${signed(b)}. `+
    (b>s?'BTC 가격이 공급보다 강해 스테이블코인의 상대 구매력이 낮아졌습니다.':b<s?(s<=0?'BTC가 더 크게 하락해 환산 구매력은 늘었습니다. 신규 자금 유입으로 볼 수는 없습니다.':'공급을 BTC 수량으로 환산한 상대 구매력이 커졌습니다.'):'BTC 환산 구매력은 그대로입니다.')
  const watch=t>s ? '예치액 증가율이 공급 증가율 아래로 내려가면 DeFi의 상대 우위가 사라집니다. 예치 자산의 가격 효과도 확인하세요.' :
    '예치액 증가율이 공급 증가율을 웃도는지 확인하세요. 그 전에는 공급이 늘어도 DeFi 수요 증가로 해석하기 어렵습니다.'
  return {headline,explanation,watch}
}

export const minimumSamples = 3

function summarize(values: number[]) {
  const count = values.length
  if (count < minimumSamples) return { count, stats: null }
  values.sort((a, b) => a - b)
  const mid = Math.floor(count / 2)
  const median = count % 2 ? values[mid] : (values[mid - 1] + values[mid]) / 2
  return { count, stats: { median, min: values[0], max: values[count - 1] } }
}

function historicalReturns(
  dates: number[], supply: Map<number, number>, tvl: Map<number, number>,
  btc: Map<number, number>, days: number, currentSupply: number, currentTvl: number,
) {
  const asOf = dates[dates.length - 1]
  // Classify each date from its trailing window only, before reading forward prices.
  let left = 0
  const regimes = new Map<number, boolean>()
  dates.forEach((date, index) => {
    const start = date - days * day
    while (dates[left] < start) left++
    if (dates[left] !== start || index - left + 1 < 0.9 * (days + 1)) return
    const s = pct(supply.get(start)!, supply.get(date)!)
    const t = pct(tvl.get(start)!, tvl.get(date)!)
    regimes.set(date, Math.sign(s) === Math.sign(currentSupply) && Math.sign(t) === Math.sign(currentTvl))
  })

  return ([7, 30] as const).map(horizon => {
    const all: number[] = [], similar: number[] = []
    const step = horizon * day
    // Fix the same non-overlapping grid for both groups. Missing quotes never shift it.
    for (let date = dates[0] + days * day; date + step <= asOf; date += step) {
      if (!regimes.has(date) || !btc.has(date + step)) continue
      const result = pct(btc.get(date)!, btc.get(date + step)!)
      if (!Number.isFinite(result)) continue
      all.push(result)
      if (regimes.get(date)) similar.push(result)
    }
    return { horizon, all: summarize(all), similar: summarize(similar) }
  })
}

export function analyzeFlow(stable:Pick<StablecoinData,'totalSupplyHistory'|'stale'>|null,defi:Pick<DefiStatsData,'btcPriceHistory'|'tvlHistory'|'stale'>|null,days:7|30|90,now=Date.now()) {
  const today=Math.floor(now/day)*day
  const supply=daily(stable?.totalSupplyHistory??[],today)
  const tvl=daily((defi?.tvlHistory??[]).map(p=>({date:p.date,value:p.tvl})),today)
  const btc=daily((defi?.btcPriceHistory??[]).map(p=>({date:p.date,value:p.price})),today)
  const groups:[Key,string,Map<number,number>][]=[['supply','스테이블코인 공급',supply],['tvl','DeFi 예치액',tvl],['btc','BTC 가격',btc]]
  const available=groups.filter(([, ,map])=>map.size)
  const dates=Array.from(available[0]?.[2].keys()??[]).filter(d=>available.every(([,,map])=>map.has(d))).sort((a,b)=>a-b)
  const endDate=dates.at(-1)??0
  const lag=endDate?(today-endDate)/day:null
  const startDate=endDate-day*days
  const rows=groups.map(([key,label,map])=>{
    const start=map.get(startDate)??null,end=map.get(endDate)??null
    const series:Point[]=dates.filter(d=>d>=startDate && map.has(d)).map(d=>({date:iso(d),value:map.get(d)!}))
    return {key,label,start,end,series,change:start && end ? pct(start,end):null}
  })
  const [s,t,b]=rows.map(r=>r.change)
  const previous=supply.get(startDate-days*day)
  const acceleration=s!==null && previous ? s-pct(previous,supply.get(startDate)!):null
  const gap=t!==null && s!==null?t-s:null
  const power=s!==null && b!==null?pct(supply.get(startDate)!/btc.get(startDate)!,supply.get(endDate)!/btc.get(endDate)!):null
  const indicators=[
    {label:'공급 가속도',value:acceleration,unit:'%p',meaning:acceleration===null?'직전 구간과 비교할 자료가 부족합니다.':acceleration===0?'공급 변화율이 이전과 같습니다.':acceleration>0?(s!<0?'공급은 줄었지만 직전 기간보다 감소폭이 작아졌습니다.':'공급 변화율이 직전 기간보다 높아졌습니다.'):(s!>0?'공급은 늘었지만 직전 기간보다 증가폭이 작아졌습니다.':'공급 변화율이 직전 기간보다 낮아졌습니다.'),formula:`최근 ${days}일 공급 변화율 − 직전 ${days}일 공급 변화율`},
    {label:'예치 확산 격차',value:gap,unit:'%p',meaning:gap===null?'비교할 자료가 부족합니다.':gap===0?'예치액과 공급의 변화율이 같습니다.':`예치액 변화율이 공급보다 ${gap>0?'높습니다':'낮습니다'}. 자산 가격 변동도 반영됩니다.`,formula:'DeFi TVL 변화율 − 달러 스테이블 공급 변화율'},
    {label:'BTC 환산 구매력',value:power,unit:'%',meaning:power===null?'환산할 자료가 부족합니다.':`공급액을 BTC로 환산한 수량이 ${power>0?'늘었습니다':power<0?'줄었습니다':'같습니다'}. 실제 매수량은 아닙니다.`,formula:'[(기말 공급액 ÷ BTC 가격) ÷ (기초 공급액 ÷ BTC 가격) − 1] × 100'},
  ]
  const missing=rows.filter(r=>r.change===null).map(r=>r.label)
  const delayed=stable?.stale||defi?.stale|| (lag!==null && lag>3)
  const sampled=dates.filter(d=>d>=startDate).length
  const quality=missing.length?`${missing.join(' · ')} 비교 자료 부족`:delayed?'자료 갱신 지연':sampled<days+1?`공통 관측 ${sampled}/${days+1}일`:'공통 관측일 기준'
  const valid=s!==null&&t!==null&&b!==null&&!delayed&&sampled>=0.9*(days+1)
  const history=valid?historicalReturns(dates,supply,tvl,btc,days,s,t):null
  const conclusion=valid?interpret(s,t,b):{
    headline:'종합 판단 보류',explanation:`${quality}. 확인된 과거 수치만 표시합니다.`,watch:'세 자료의 시작일과 종료일, 관측 누락 및 갱신 상태를 확인하세요.'}
  const nextStart=startDate+day
  const nextSupplyBase=supply.get(nextStart),nextTvlBase=tvl.get(nextStart)
  const scenario=valid && nextSupplyBase && nextTvlBase ? {
    date:iso(endDate+day),supplyBase:nextSupplyBase,tvlBase:nextTvlBase,
    supplyNow:supply.get(endDate)!,tvlNow:tvl.get(endDate)!,
  }:null
  return {history,scenario,days,asOf:endDate?iso(endDate):null,lag,quality,rows,indicators,...conclusion}
}

// Next day's rolling window drops the original first day. Solve for equal returns.
export function parityLevel(input:NonNullable<ReturnType<typeof analyzeFlow>['scenario']>,supplyMove:number) {
  const hypothetical=input.supplyNow*(1+supplyMove/100)
  const target=input.tvlBase*hypothetical/input.supplyBase
  return {target,move:pct(input.tvlNow,target)}
}
