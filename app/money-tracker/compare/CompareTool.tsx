'use client'
import { trackEvent } from '@/lib/analytics'
import React, { useEffect, useMemo, useRef, useState } from 'react'
import Chart from 'chart.js/auto'
import { listMetrics } from '@/lib/metrics'

interface Point { date: string; value: number }

async function loadMetric(id: string): Promise<{ history: Point[]; current: any; estimated:boolean; stale:boolean } | null> {
  try {
    const r = await fetch(`/api/metric-data/${id}`)
    const j = await r.json()
    if (!j.success) return null
    return j.data
  } catch { return null }
}

import {alignByDate,pearson,bestLag} from '@/lib/compareSeries'

export default function CompareTool() {
  const metrics = listMetrics().filter(m=>m.historySelector!==undefined)
  const [a, setA] = useState<string>('btc-price')
  const [b, setB] = useState<string>('stablecoin-supply')
  const [aData, setAData] = useState<Point[]>([])
  const [bData, setBData] = useState<Point[]>([])
  const [loading, setLoading] = useState(true)
  const [notes,setNotes]=useState('')
  const [copied,setCopied]=useState('')

  const canvasRef = useRef<HTMLCanvasElement>(null)
  const chartRef = useRef<Chart | null>(null)

  // load from URL on mount
  useEffect(() => {
    if (typeof window === 'undefined') return
    const u = new URL(window.location.href)
    const ap = u.searchParams.get('a'), bp = u.searchParams.get('b')
    if (ap && metrics.find(m => m.id === ap)) setA(ap)
    if (bp && metrics.find(m => m.id === bp) && bp!==(ap||a)) setB(bp)
    else if(ap===b) setB(a)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // sync url
  useEffect(() => {
    if (typeof window === 'undefined') return
    const u = new URL(window.location.href)
    u.searchParams.set('a', a); u.searchParams.set('b', b)
    window.history.replaceState({}, '', u.toString())
  }, [a, b])

  // load data
  useEffect(() => {
    let cancelled = false
    setLoading(true); setAData([]); setBData([]); setCopied(''); setNotes('')
    Promise.all([loadMetric(a), loadMetric(b)]).then(([da, db]) => {
      if (cancelled) return
      if (alignByDate(da?.history || [],db?.history || []).dates.length) trackEvent('mt_compare_render',{metric:a,second:b})
      setAData(da?.history || [])
      setBData(db?.history || [])
      setNotes([da,db].map((m,i)=>!m ? `${i?'B':'A'} 조회 실패` : [m.estimated?'추정 포함':'',m.stale?'갱신 지연':''].filter(Boolean).map(t=>`${i?'B':'A'} ${t}`).join(' · ')).filter(Boolean).join(' · '))
      setLoading(false)
    })
    return () => { cancelled = true }
  }, [a, b])

  const aligned = useMemo(() => alignByDate(aData, bData), [aData, bData])
  const corr = useMemo(() => pearson(aligned.av, aligned.bv), [aligned])
  const lag = useMemo(() => bestLag(aligned), [aligned])

  useEffect(() => {
    if (chartRef.current) { chartRef.current.destroy(); chartRef.current = null }
    if (!canvasRef.current || !aligned.dates.length) return
    const ctx = canvasRef.current.getContext('2d'); if (!ctx) return
    const ma = listMetrics().find(m => m.id === a)
    const mb = listMetrics().find(m => m.id === b)
    chartRef.current = new Chart(ctx, {
      type: 'line',
      data: {
        labels: aligned.dates,
        datasets: [
          { label: ma?.shortTitle || a, data: aligned.av, borderColor: '#818cf8', backgroundColor: 'rgba(129,140,248,0.08)', yAxisID: 'y',  tension: 0.3, fill: true,  pointRadius: 0 },
          { label: mb?.shortTitle || b, data: aligned.bv, borderColor: '#34d399', backgroundColor: 'transparent',           yAxisID: 'y1', tension: 0.3, fill: false, pointRadius: 0 },
        ],
      },
      options: {
        responsive: true, maintainAspectRatio: false,
        interaction: { mode: 'index', intersect: false },
        plugins: { legend: { labels: { color: '#9ca3af', font: { size: 11 } } } },
        scales: {
          x:  { ticks: { color: '#6b7280', maxTicksLimit: 8 }, grid: { color: '#21262d' } },
          y:  { type: 'linear', position: 'left',  ticks: { color: '#6b7280' }, grid: { color: '#21262d' } },
          y1: { type: 'linear', position: 'right', ticks: { color: '#6b7280' }, grid: { drawOnChartArea: false } },
        },
      },
    })
    return () => { if (chartRef.current) chartRef.current.destroy() }
  }, [aligned, a, b])

  const downloadPng = () => {
    if (!canvasRef.current) return
    trackEvent('mt_export_click',{metric:a,second:b,format:'png'})
    const url = canvasRef.current.toDataURL('image/png')
    const link = document.createElement('a')
    link.href = url
    link.download = `compare-${a}-vs-${b}.png`
    link.click()
  }

  const copyShare = async () => {
    if (typeof window === 'undefined') return
    try {await navigator.clipboard.writeText(window.location.href);setCopied('복사됨')} catch {setCopied('주소창에서 복사하세요')}
  }

  return (
    <div className="space-y-4">
      <div className="bg-[#161b22] border border-[#21262d] rounded-xl p-4 md:p-5 grid grid-cols-1 md:grid-cols-3 gap-3">
        <Selector label="좌측 축 (A)" value={a} onChange={setA} options={metrics.filter(m=>m.id!==b).map(m => ({ id: m.id, label: m.shortTitle }))} />
        <Selector label="우측 축 (B)" value={b} onChange={setB} options={metrics.filter(m=>m.id!==a).map(m => ({ id: m.id, label: m.shortTitle }))} />
        <div className="flex items-end gap-2">
          <button onClick={copyShare} className="text-xs px-3 py-2 rounded-lg bg-[#21262d] hover:bg-[#30363d] border border-[#30363d] text-gray-200">{copied||'공유 URL 복사'}</button>
          <button disabled={!aligned.dates.length || loading} onClick={downloadPng} className="text-xs px-3 py-2 rounded-lg bg-[#21262d] hover:bg-[#30363d] border border-[#30363d] text-gray-200">PNG 다운로드</button>
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        {[["btc-price","stablecoin-supply","BTC와 대기자금"],["stablecoin-supply","defi-tvl","공급과 예치액"],["btc-price","fear-greed","가격과 심리"]].map(([x,y,label])=><button key={label} aria-pressed={a===x&&b===y} onClick={()=>{setA(x);setB(y)}} className="rounded-lg px-4 py-2 text-sm bg-slate-800 aria-pressed:bg-teal-900 aria-pressed:text-teal-200">{label}</button>)}
      </div>
      {notes && <p role="status" className="text-amber-300">{notes}</p>}
      {!!aligned.dates.length && <p className="text-sm text-gray-300">{aligned.dates[0]} — {aligned.dates.at(-1)} · {Number.isFinite(corr)?`두 지표의 수준은 ${Math.abs(corr)<0.3?'뚜렷한 선형 관계를 보이지 않았습니다.':corr>0?'같은 방향으로 움직이는 경향이 있었습니다.':'반대 방향으로 움직이는 경향이 있었습니다.'}`:'표본 부족 또는 변동 없음으로 해석을 보류합니다.'}</p>}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <Stat label="공통 관측일" value={`${aligned.dates.length}`} />
        <Stat label="피어슨 상관계수" value={isFinite(corr) ? corr.toFixed(3) : '-'} valueClass={corr > 0.5 ? 'text-emerald-400' : corr < -0.5 ? 'text-red-400' : 'text-gray-200'} />
        <Stat label="최대 상관 시차" value={isFinite(lag.corr)?`${lag.lag}일`:'—'} sub={isFinite(lag.corr) ? `r=${lag.corr.toFixed(2)}` : ''} />
        <Stat label="해석" value={!isFinite(lag.corr)||lag.corr<=0?'판단 보류':lag.lag > 0 ? 'A가 선행' : lag.lag < 0 ? 'B가 선행' : '동시'} valueClass="text-amber-300" />
      </div>

      <p className="text-xs text-gray-400">상관계수는 5개 이상, 시차는 공통 관측일의 70% 이상이면서 최소 10개가 겹치는 날짜만 사용합니다. 값의 상관은 수익률이나 미래 예측력이 아닙니다.</p>
      <div className="bg-[#161b22] border border-[#21262d] rounded-xl p-4 md:p-5">
        <div className="h-[420px]">
          {loading
            ? <div className="flex items-center justify-center h-full text-gray-500 text-sm">데이터 로딩 중…</div>
            : aligned.dates.length
              ? <canvas ref={canvasRef} />
              : <div className="flex items-center justify-center h-full text-gray-500 text-sm">두 지표의 공통 날짜가 없습니다.</div>}
        </div>
      </div>
    </div>
  )
}

function Selector({ label, value, onChange, options }: { label: string; value: string; onChange: (v: string) => void; options: { id: string; label: string }[] }) {
  return (
    <div>
      <div className="text-xs text-gray-400 mb-1">{label}</div>
      <select value={value} onChange={e => onChange(e.target.value)} className="w-full bg-[#0d1117] border border-[#30363d] rounded-lg px-3 py-2 text-sm text-white">
        {options.map(o => <option key={o.id} value={o.id}>{o.label}</option>)}
      </select>
    </div>
  )
}

function Stat({ label, value, sub, valueClass = 'text-white' }: { label: string; value: string; sub?: string; valueClass?: string }) {
  return (
    <div className="bg-[#161b22] border border-[#21262d] rounded-xl p-4">
      <div className="text-xs text-gray-400 mb-1">{label}</div>
      <div className={`text-xl font-bold ${valueClass}`}>{value}</div>
      {sub && <div className="text-[11px] text-gray-500 mt-0.5">{sub}</div>}
    </div>
  )
}
