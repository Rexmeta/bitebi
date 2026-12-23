'use client'
import {useState} from 'react'
import {chainBalance} from '@/lib/chainLens'
import type {StablecoinData} from '../hooks/useMoneyTrackerData'
import styles from '../FlowDesk.module.css'

const amount=(n:number)=>`${n<0?'−':n>0?'+':''}$${Intl.NumberFormat('en-US',{notation:'compact',maximumFractionDigits:2}).format(Math.abs(n))}`
export default function ChainMoves({data}:{data:StablecoinData|null}) {
  const [period,setPeriod]=useState<'day'|'week'>('week')
  const [expanded,setExpanded]=useState(false)
  const rows=data?.chainMoves?.[period]??[]
  const {net,offset}=chainBalance(rows)
  const gain=rows.find(row=>row.delta>0),loss=rows.find(row=>row.delta<0)
  const max=Math.max(1,...rows.map(r=>Math.abs(r.delta)))
  return <section className="my-8 rounded-xl border border-[#2a4145] bg-[#122428] p-4 sm:p-6" aria-label="체인별 스테이블코인 유통 변화">
    <div className="flex flex-wrap gap-3 items-center justify-between">
      <h2 className="text-lg font-semibold">어느 체인에서 달러 공급이 늘었나?</h2>
      <div className={styles.period}>{(['day','week'] as const).map(k=><button key={k} aria-pressed={period===k} onClick={()=>{setPeriod(k);setExpanded(false)}}>{k==='day'?'24시간':'7일'}</button>)}</div>
    </div>
    {!rows.length?<p className="mt-4 text-sm">양쪽 시점에 모두 확인된 체인 자료가 없습니다.</p>:<>
      <p className="mt-3 text-xs text-[#a8bfc1]">DefiLlama · {data?.stale?'갱신 지연 · ':''}{data?.lastUpdated && new Date(data.lastUpdated).toLocaleString('ko-KR',{timeZone:'Asia/Seoul'})} KST 수집 · 일치 표본 {rows.length}개 체인</p>
      <div className="grid sm:grid-cols-2 gap-4 my-5">
        <div><p className="text-xs text-[#a8bfc1]">표본 순증감</p><strong className="text-2xl tabular-nums">{amount(net)}</strong>
          <p className="text-sm mt-2">{gain && `최대 증가 ${gain.chain} ${amount(gain.delta)} `}{loss && `최대 감소 ${loss.chain} ${amount(loss.delta)}`}</p></div>
        <div><p className="text-xs text-[#a8bfc1]">체인 간 상쇄율</p><strong className="text-2xl text-[#d6ec85] tabular-nums">{offset===null?'—':`${offset.toFixed(1)}%`}</strong>
          <p className="text-sm mt-2">{offset===null?'변화가 없습니다.':offset>=50?'증가와 감소가 절반 이상 상쇄돼 순변화만 보면 체인별 차이를 놓칠 수 있습니다.':`전체 변동은 ${net>0?'공급 확대':'공급 축소'} 쪽으로 기울었습니다.`}</p></div>
      </div>
      <div className="text-xs flex justify-between text-[#a8bfc1] py-2"><span>절대 변동액 순</span><span>감소 ← 0 → 증가</span><span>유통액 변화</span></div>
      {rows.slice(0,expanded?rows.length:6).map(row=><div key={row.chain} className="grid grid-cols-[27%_1fr_29%] items-center border-t border-[#294145] py-2.5 text-xs sm:text-sm" title={`${row.count}종 · $${row.before.toLocaleString()} → $${row.after.toLocaleString()}`}>
        <span className="break-all pr-1">{row.chain}</span>
        <div className="relative h-5 before:absolute before:left-1/2 before:h-full before:border-l before:border-[#557477]"><div className="absolute top-1.5 h-2 rounded-sm transition-all" style={{[row.delta<0?'right':'left']:'50%',width:`${Math.abs(row.delta)/max*50}%`,background:row.delta<0?'#E98E2E':'#61A9BD'}}/></div>
        <span className="text-right tabular-nums">{amount(row.delta)}</span>
      </div>)}
      {rows.length>6 && <button className="text-xs text-[#d6ec85] py-3" onClick={()=>setExpanded(!expanded)} aria-expanded={expanded}>{expanded?'상위 6개만 보기':`전체 ${rows.length}개 보기`}</button>}
      <details className="text-xs leading-6 text-[#a8bfc1]"><summary className="cursor-pointer">상쇄율 계산법과 해석 한계</summary>양쪽 시점에 잔액이 모두 있는 달러 연동 코인만 체인별로 합산합니다. 상쇄율 = (1 − 순증감의 절댓값 ÷ 체인별 증감 절댓값 합) × 100. 신규·누락 종목을 제외하므로 전체 공급 변화와 다를 수 있습니다. 같은 자금이 체인 사이를 이동했거나 거래소에 입금됐다는 뜻은 아닙니다.</details>
    </>}
  </section>
}
