'use client'
import {useRef, useState} from 'react'
import {chainBalance, contributionCheck, type ChainDelta, type CoinComparison} from '@/lib/chainLens'
import type {StablecoinData} from '../hooks/useMoneyTrackerData'
import styles from '../FlowDesk.module.css'

const amount=(n:number)=>`${n<0?'−':n>0?'+':''}$${Intl.NumberFormat('en-US',{notation:'compact',maximumFractionDigits:2}).format(Math.abs(n))}`
const supply = (n: number | null) => n === null ? '미관측' : amount(n).replace(/^\+/, '')

function ComparisonTable({coin, period}: {coin: CoinComparison; period: 'day' | 'week'}) {
  const rank = (row: CoinComparison['chains'][number]) => row[period] === null ? -1 : Math.abs(row[period])
  const rows = [...coin.chains].sort((a,b) => rank(b) - rank(a))
  const missing = rows.filter(row => row[period] === null).length
  return <div className="mt-3 leading-5 text-[#a8bfc1]">
    <h3 className="font-semibold text-white">{coin.symbol} · DefiLlama ID {coin.id} · 체인별 공급 증감</h3>
    <p>각 체인의 유통액 변화입니다. 한 체인의 감소분이 다른 체인으로 직접 이동했다는 뜻은 아닙니다.</p>
    <p className="my-2">{period === 'day' ? '24시간' : '7일'} 절대 변동액 순 · 미관측 {missing}개 체인 (현재 또는 이전 잔액 없음)</p>
    <div className="max-h-72 overflow-y-auto">
      <table className="w-full table-fixed text-right tabular-nums">
        <thead className="sticky top-0 bg-[#193237] text-white"><tr>
          <th className="text-left p-1">체인</th><th>24시간</th><th>7일</th>
        </tr></thead>
        <tbody>{rows.map(({chain, day, week}) => <tr key={chain} className="border-t border-[#294145]">
          <th className="text-left break-all p-1 font-normal text-white">{chain}</th>
          {[day,week].map((value,i) => <td key={i} className="break-all py-1"
            style={{color:value === null ? undefined : value > 0 ? '#61A9BD' : value < 0 ? '#E98E2E' : 'white'}}>
            {value === null ? '미관측' : amount(value)}
          </td>)}
        </tr>)}</tbody>
      </table>
    </div>
  </div>
}

function CoinBreakdown({row, compare, coins}: {row: ChainDelta; compare: (id:string)=>void; coins: CoinComparison[]}) {
  const [showAll, setShowAll] = useState(false)
  if (!row.contributions) return <p className="py-3 text-xs">코인별 자료가 없습니다.</p>
  const ids = new Set(coins.map(coin => coin.id))
  const coinLink = (coin: {id:string; symbol:string}) => ids.has(coin.id)
    ? <button className="text-[#d6ec85] underline underline-offset-2" onClick={()=>compare(coin.id)}
        aria-label={`${coin.symbol} ID ${coin.id} 체인별 비교`}>{coin.symbol}</button>
    : coin.symbol
  const {sum, matches} = contributionCheck(row)
  const newCount = row.contributions.filter(c => c.isNew).length
  const coverage = row.coverage === null ? '산출 불가' : `${row.coverage.toFixed(2)}%`
  return <div className="mb-3 rounded-lg bg-[#0c1c20] p-3 sm:p-4 text-xs leading-5 text-[#a8bfc1]">
    <h3 className="text-sm font-semibold text-white">{row.chain} · 코인별 기여</h3>
    <p className="mt-2">일치 표본 비중 <strong className="text-[#d6ec85]">{coverage}</strong> · {row.count}종 중 체인 내 신규 {newCount}종</p>
    <p>일치 표본 현재액 {supply(row.after)} / 현재 관측 총액 {supply(row.observedAfter)}</p>
    <div className="mt-3 grid grid-cols-4 gap-x-1 text-right tabular-nums">
      <span className="text-left">코인</span><span>이전</span><span>현재</span><span>증감</span>
      {row.contributions.slice(0, showAll ? row.count : 5).map(c =>
        <div key={c.id} className="col-span-4 grid grid-cols-4 gap-1 border-t border-[#294145] py-2 break-all text-white">
          <span className="text-left">{coinLink(c)} {c.isNew && <small className="text-[#d6ec85]">신규</small>}
            {c.name && c.name !== c.symbol && <small className="block break-normal [overflow-wrap:anywhere] text-[#a8bfc1]">{c.name}</small>}
          </span>
          <span>{supply(c.before)}</span><span>{supply(c.after)}</span>
          <span style={{color:c.delta > 0 ? '#61A9BD' : c.delta < 0 ? '#E98E2E' : undefined}}>{amount(c.delta)}</span>
        </div>)}
    </div>
    {row.count > 5 && <button className="py-2 text-[#d6ec85]" aria-expanded={showAll} onClick={()=>setShowAll(!showAll)}>{showAll?'상위 5종만 보기':`일치 표본 ${row.count}종 모두 보기`}</button>}
    <p className="border-t border-[#294145] pt-2 text-white">전체 증감 합계 {amount(sum)} · <span className={matches?'text-[#d6ec85]':'text-[#E98E2E]'}>{matches?'체인 순증감과 일치':'체인 순증감과 불일치'}</span></p>
    <p>반올림 전 금액으로 검증합니다. 신규는 이 체인에서 이전 잔액이 $0으로 확인된 뒤 공급이 생긴 경우입니다.</p>
    {row.unobserved.length > 0 ? <details className="mt-2">
      <summary className="cursor-pointer text-white">미관측 {row.unobserved.length}종 · 증감 합계 제외</summary>
      {row.unobserved.map(c => <p key={c.id} className="flex justify-between gap-2 py-1"><span className="break-all">{coinLink(c)} {c.name}</span><span className="shrink-0">{supply(c.before)} → {supply(c.after)}</span></p>)}
    </details> : <p className="mt-2">미관측 0종</p>}
  </div>
}

export default function ChainMoves({data}:{data:StablecoinData|null}) {
  const [period,setPeriod]=useState<'day'|'week'>('week')
  const [expanded,setExpanded]=useState(false)
  const [selected,setSelected]=useState<string|null>(null)
  const [coinId,setCoinId]=useState('')
  const selector = useRef<HTMLSelectElement>(null)
  const coins = data?.coinComparisons ?? []
  const coin = coins.find(c => c.id === coinId)
  function compare(id:string) {
    setCoinId(id)
    selector.current?.focus({preventScroll:true})
    selector.current?.scrollIntoView({block:'center'})
  }
  const rows=data?.chainMoves?.[period]??[]
  const unmatched=data?.chainMoves?.unmatched?.[period]??[]
  const prior=period==='day'?'24시간 전':'7일 전'
  const {net,offset}=chainBalance(rows)
  const gain=rows.find(row=>row.delta>0),loss=rows.find(row=>row.delta<0)
  const max=Math.max(1,...rows.map(r=>Math.abs(r.delta)))
  return <section className="my-8 rounded-xl border border-[#2a4145] bg-[#122428] p-4 sm:p-6" aria-label="체인별 스테이블코인 유통 변화">
    <div className="flex flex-wrap gap-3 items-center justify-between">
      <h2 className="text-lg font-semibold">어느 체인에서 달러 공급이 늘었나?</h2>
      <div className={styles.period}>{(['day','week'] as const).map(k=><button key={k} aria-pressed={period===k} onClick={()=>{setPeriod(k);setExpanded(false);setSelected(null)}}>{k==='day'?'24시간':'7일'}</button>)}</div>
    </div>
    {(rows.length > 0 || unmatched.length > 0) && <p className="mt-3 text-xs text-[#a8bfc1]">DefiLlama · {data?.stale?'갱신 지연 · ':''}{data?.lastUpdated && new Date(data.lastUpdated).toLocaleString('ko-KR',{timeZone:'Asia/Seoul'})} KST 수집 · 일치 표본 {rows.length}개 체인</p>}
    {coins.length > 0 && <div className="my-3 rounded-lg bg-[#0c1c20] p-3 text-xs">
      <label className="flex flex-wrap items-center gap-2 text-[#d6ec85]">코인별 체인 비교
        <select ref={selector} className="min-w-0 max-w-full rounded border border-[#294145] bg-[#193237] p-2 text-white"
          value={coin?.id ?? ''} onChange={event=>setCoinId(event.target.value)}>
          <option value="">코인 선택</option>
          {coins.map(c=><option key={c.id} value={c.id}>{c.symbol} · {c.name} (ID {c.id})</option>)}
        </select>
      </label>
      {coin && <ComparisonTable key={coin.id} coin={coin} period={period}/>}
    </div>}
    {!rows.length?<p className="mt-4 text-sm">양쪽 시점에 모두 확인된 체인 자료가 없습니다.</p>:<>
      <div className="grid sm:grid-cols-2 gap-4 my-5">
        <div><p className="text-xs text-[#a8bfc1]">표본 순증감</p><strong className="text-2xl tabular-nums">{amount(net)}</strong>
          <p className="text-sm mt-2">{gain && `최대 증가 ${gain.chain} ${amount(gain.delta)} `}{loss && `최대 감소 ${loss.chain} ${amount(loss.delta)}`}</p></div>
        <div><p className="text-xs text-[#a8bfc1]">체인 간 상쇄율</p><strong className="text-2xl text-[#d6ec85] tabular-nums">{offset===null?'—':`${offset.toFixed(1)}%`}</strong>
          <p className="text-sm mt-2">{offset===null?'변화가 없습니다.':offset>=50?'증가와 감소가 절반 이상 상쇄돼 순변화만 보면 체인별 차이를 놓칠 수 있습니다.':`전체 변동은 ${net>0?'공급 확대':'공급 축소'} 쪽으로 기울었습니다.`}</p></div>
      </div>
      <p className="text-xs text-[#d6ec85]">체인을 선택하면 코인별 증감과 일치 표본 비중을 볼 수 있습니다.</p>
      <div className="text-xs flex justify-between text-[#a8bfc1] py-2"><span>절대 변동액 순</span><span>감소 ← 0 → 증가</span><span>유통액 변화</span></div>
      {rows.slice(0,expanded?rows.length:6).map(row=><div key={row.chain}>
        <button aria-expanded={selected===row.chain} onClick={()=>setSelected(selected===row.chain?null:row.chain)} className="w-full text-left hover:bg-[#193237] grid grid-cols-[27%_1fr_29%] items-center border-t border-[#294145] py-2.5 text-xs sm:text-sm" title={`${row.count}종 · $${row.before.toLocaleString()} → $${row.after.toLocaleString()}`}>
        <span className="break-all pr-1"><span aria-hidden="true" className="text-[#d6ec85]">{selected===row.chain?'▾':'▸'} </span>{row.chain}</span>
        <div className="relative h-5 before:absolute before:left-1/2 before:h-full before:border-l before:border-[#557477]"><div className="absolute top-1.5 h-2 rounded-sm transition-all" style={{[row.delta<0?'right':'left']:'50%',width:`${Math.abs(row.delta)/max*50}%`,background:row.delta<0?'#E98E2E':'#61A9BD'}}/></div>
        <span className="text-right tabular-nums">{amount(row.delta)}</span>
        </button>
        {selected===row.chain && <CoinBreakdown key={period} row={row} coins={coins} compare={compare}/>}
      </div>)}
      {rows.length>6 && <button className="text-xs text-[#d6ec85] py-3" onClick={()=>{setExpanded(!expanded);if(expanded)setSelected(null)}} aria-expanded={expanded}>{expanded?'상위 6개만 보기':`전체 ${rows.length}개 보기`}</button>}
      <details className="text-xs leading-6 text-[#a8bfc1]"><summary className="cursor-pointer">상쇄율 계산법과 해석 한계</summary>양쪽 시점에 잔액이 모두 있는 달러 연동 코인만 체인별로 합산합니다. 상쇄율 = (1 − 순증감의 절댓값 ÷ 체인별 증감 절댓값 합) × 100. 한쪽이라도 미관측인 종목은 제외하므로 전체 공급 변화와 다를 수 있습니다. 같은 자금이 체인 사이를 이동했거나 거래소에 입금됐다는 뜻은 아닙니다.</details>
    </>}
    {unmatched.length > 0 && <details className="mt-3 border-t border-[#294145] pt-3 text-xs leading-5 text-[#a8bfc1]">
      <summary className="cursor-pointer text-[#d6ec85]">일치 표본이 없는 체인 {unmatched.length}개 · 누락 사유 보기</summary>
      <p className="mt-2">{prior}과 현재 두 시점 모두 잔액이 확인된 종목이 없어 순증감과 상쇄율 계산에서 제외했습니다. 미관측은 $0과 다릅니다.</p>
      {unmatched.map(row => <div key={row.chain} className="mt-2 rounded-lg bg-[#0c1c20] p-3">
        <h3 className="break-all font-semibold text-white">{row.chain} · {row.unobserved.length}종</h3>
        <div className="grid grid-cols-3 gap-1 py-1 text-right"><span className="text-left">코인</span><span>{prior}</span><span>현재</span></div>
        {row.unobserved.map(c => <div key={c.id} className="grid grid-cols-3 gap-1 break-all border-t border-[#294145] py-2 text-right tabular-nums text-white">
          <span className="text-left">{c.symbol}{c.name && c.name !== c.symbol && <small className="block text-[#a8bfc1]">{c.name}</small>}</span>
          <span>{supply(c.before)}</span><span>{supply(c.after)}</span>
        </div>)}
      </div>)}
    </details>}
  </section>
}
