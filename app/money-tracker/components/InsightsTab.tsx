'use client'
import React, { useEffect, useRef } from 'react'
import Chart from 'chart.js/auto'
import type { MonetaryData, FearGreedItem, Signal, StablecoinData } from '../hooks/useMoneyTrackerData'
import { UpdateTimestamp } from './UpdateTimestamp'
import { SkeletonCard } from './SkeletonCard'
import GlobalM2EstimateBadge, { regionLabel } from './GlobalM2EstimateBadge'

interface InsightsTabProps {
  monetaryData: MonetaryData | null
  fearGreedData: FearGreedItem[] | null
  stablecoinData: StablecoinData | null
  signals: Signal[]
  loading: boolean
}

// CryptoQuant 스타일 상태 배지
function StatusBadge({ type }: { type: 'positive' | 'warning' | 'danger' | 'neutral' }) {
  const cfg = {
    positive: { label: '증가',  cls: 'bg-emerald-400/10 text-emerald-400 border-emerald-400/30' },
    warning:  { label: '참고',  cls: 'bg-yellow-400/10 text-yellow-400 border-yellow-400/30' },
    danger:   { label: '감소',  cls: 'bg-red-400/10 text-red-400 border-red-400/30' },
    neutral:  { label: '참고',  cls: 'bg-gray-400/10 text-gray-400 border-gray-400/30' },
  }[type]
  return (
    <span className={`text-xs px-2 py-0.5 rounded-full border font-medium ${cfg.cls}`}>
      {cfg.label}
    </span>
  )
}

// 공포/탐욕 게이지 컴포넌트
function FearGreedGauge({ value, classification }: { value: number; classification: string }) {
  const color = value < 25 ? '#f87171' : value < 45 ? '#fb923c' : value < 55 ? '#facc15' : value < 75 ? '#4ade80' : '#34d399'
  const bgClass = value < 25 ? 'text-red-400' : value < 45 ? 'text-orange-400' : value < 55 ? 'text-yellow-400' : value < 75 ? 'text-green-400' : 'text-emerald-300'
  const circumference = 2 * Math.PI * 40
  const offset = circumference - (circumference * value) / 100

  return (
    <div className="flex flex-col items-center">
      <div className="relative w-36 h-36">
        <svg className="w-full h-full -rotate-90" viewBox="0 0 100 100">
          <circle cx="50" cy="50" r="40" fill="none" stroke="#21262d" strokeWidth="10" />
          <circle
            cx="50" cy="50" r="40" fill="none"
            stroke={color} strokeWidth="10"
            strokeDasharray={circumference}
            strokeDashoffset={offset}
            strokeLinecap="round"
            style={{ transition: 'stroke-dashoffset 0.8s ease' }}
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className={`text-3xl font-black ${bgClass}`}>{value}</span>
          <span className="text-[10px] text-gray-400 mt-0.5">{classification}</span>
        </div>
      </div>
      <div className="mt-2 flex gap-1.5 text-[10px] text-gray-500">
        <span className="text-red-400">공포</span>
        <span>·</span>
        <span className="text-yellow-400">중립</span>
        <span>·</span>
        <span className="text-emerald-400">탐욕</span>
      </div>
    </div>
  )
}

export default function InsightsTab({ monetaryData, fearGreedData, stablecoinData, signals, loading }: InsightsTabProps) {
  const correlationChartRef = useRef<Chart | null>(null)
  const correlationCanvasRef = useRef<HTMLCanvasElement>(null)
  const sentimentChartRef = useRef<Chart | null>(null)
  const sentimentCanvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    if (correlationChartRef.current) { correlationChartRef.current.destroy(); correlationChartRef.current = null }
    if (sentimentChartRef.current) { sentimentChartRef.current.destroy(); sentimentChartRef.current = null }

    // 1. Global M2 vs Nasdaq-100 월별 비교 차트
    if (
      correlationCanvasRef.current &&
      monetaryData?.globalM2History &&
      monetaryData.globalM2History.length > 0 &&
      monetaryData.marketIndices?.nasdaq100History &&
      monetaryData.marketIndices.nasdaq100History.length > 0
    ) {
      const ctx = correlationCanvasRef.current.getContext('2d')
      if (ctx) {
        const m2Hist = monetaryData.globalM2History
        const nasdaqHist = monetaryData.marketIndices.nasdaq100History
        const labels = m2Hist.map(d => d.date.substring(0, 7))
        const m2Data = m2Hist.map(d => d.value / 1e12)
        const monthly=new Map([...nasdaqHist].sort((a,b)=>a.date.localeCompare(b.date)).map(p=>[p.date.slice(0,7),p.value]))
        const nasdaqData=labels.map(label=>monthly.get(label)??null)

        correlationChartRef.current = new Chart(ctx, {
          type: 'line',
          data: {
            labels,
            datasets: [
              {
                label: '글로벌 M2 유동성 (조$)',
                data: m2Data,
                borderColor: '#818cf8',
                backgroundColor: 'rgba(129, 140, 248, 0.08)',
                yAxisID: 'y',
                tension: 0.4,
                fill: true,
                pointRadius: 0,
              },
              {
                label: 'Nasdaq-100 지수',
                data: nasdaqData,
                borderColor: '#34d399',
                backgroundColor: 'transparent',
                yAxisID: 'y1',
                tension: 0.4,
                pointRadius: 0,
              },
            ],
          },
          options: {
            responsive: true,
            maintainAspectRatio: false,
            interaction: { mode: 'index', intersect: false },
            plugins: {
              legend: { labels: { color: '#9ca3af', font: { size: 11 } } },
              tooltip: { backgroundColor: '#1c2128', borderColor: '#30363d', borderWidth: 1, titleColor: '#e6edf3', bodyColor: '#8b949e' },
            },
            scales: {
              y:  { type: 'linear', position: 'left',  ticks: { color: '#6b7280' }, grid: { color: '#21262d' }, title: { display: true, text: '유동성 (T$)', color: '#6b7280' } },
              y1: { type: 'linear', position: 'right', ticks: { color: '#6b7280' }, grid: { drawOnChartArea: false }, title: { display: true, text: 'Nasdaq', color: '#6b7280' } },
              x:  { ticks: { color: '#6b7280', maxTicksLimit: 8 }, grid: { color: '#21262d' } },
            },
          },
        })
      }
    }

    // 2. 공포/탐욕 히스토리 차트
    if (sentimentCanvasRef.current && fearGreedData && fearGreedData.length > 0) {
      const ctx = sentimentCanvasRef.current.getContext('2d')
      if (ctx) {
        const history = [...fearGreedData].reverse()
        const labels = history.map(d => {
          const date = new Date(parseInt(d.timestamp) * 1000)
          return `${date.getMonth() + 1}/${date.getDate()}`
        })
        const data = history.map(d => parseInt(d.value))

        sentimentChartRef.current = new Chart(ctx, {
          type: 'line',
          data: {
            labels,
            datasets: [{
              label: '공포/탐욕 지수',
              data,
              borderColor: '#f59e0b',
              backgroundColor: 'rgba(245,158,11,0.08)',
              fill: true,
              pointRadius: 0,
              tension: 0.3,
            }],
          },
          options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
              legend: { display: false },
              tooltip: { backgroundColor: '#1c2128', borderColor: '#30363d', borderWidth: 1, titleColor: '#e6edf3', bodyColor: '#8b949e' },
            },
            scales: {
              y: { min: 0, max: 100, ticks: { color: '#6b7280' }, grid: { color: '#21262d' } },
              x: { ticks: { color: '#6b7280', maxTicksLimit: 8 }, grid: { color: '#21262d' } },
            },
          },
        })
      }
    }

    return () => {
      if (correlationChartRef.current) correlationChartRef.current.destroy()
      if (sentimentChartRef.current) sentimentChartRef.current.destroy()
    }
  }, [monetaryData, fearGreedData])

  if (loading && !monetaryData) {
    return (
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {[...Array(3)].map((_, i) => <SkeletonCard key={i} />)}
      </div>
    )
  }

  const latestFNG = fearGreedData?.[0]
  const fngValue = latestFNG ? parseInt(latestFNG.value) : NaN
  const fngClass = latestFNG?.value_classification || '참고'

  // 글로벌 M2 트렌드
  const m2Hist = monetaryData?.globalM2History || []
  const m2Latest = m2Hist[m2Hist.length - 1]?.value || 0
  const m2Prev   = m2Hist[m2Hist.length - 2]?.value || 0
  const m2Trend  = m2Prev > 0 ? ((m2Latest - m2Prev) / m2Prev) * 100 : 0
  const m2TrendUp = m2Trend > 0
  const globalM2Estimated = !!(monetaryData?.globalM2Estimated || monetaryData?.diagnostics?.globalM2Estimated)
  const globalM2MissingRegions =
    monetaryData?.globalM2MissingRegions || monetaryData?.diagnostics?.globalM2MissingRegions || []

  // 인사이트 서사 생성
  const narrative = !Number.isFinite(fngValue) || !m2Latest || !m2Prev ? '심리와 통화량을 함께 해석할 자료가 부족합니다.' :
    `공포·탐욕 ${fngValue}점, 글로벌 M2는 직전 관측 대비 ${m2Trend.toFixed(2)}%입니다. ` +
    (m2Trend>0 && fngValue<30?'통화량이 늘어도 심리는 위축돼 있습니다. 스테이블 공급과 예치액도 함께 늘어나는지 확인하세요.':
      m2Trend<0 && fngValue>70?'통화량 감소와 낙관적 심리가 엇갈립니다. 가격 상승에 공급이 따라오는지 확인하세요.':'심리 지수는 일별, 통화량은 저빈도 자료입니다. 심리 변화만으로 자금 이동을 판단하지 마세요.')

  // 시그널 분류
  const positiveSignals = signals.filter(s => s.type === 'positive')
  const dangerSignals   = signals.filter(s => s.type === 'danger')
  const warningSignals  = signals.filter(s => s.type === 'warning')

  return (
    <div className="space-y-6">

      {/* ── 상단 3열 ── */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">

        {/* 시장 서사 카드 */}
        <div className="lg:col-span-2 bg-[#161b22] border border-[#21262d] rounded-xl p-5">
          <h2 className="flex items-center gap-2 text-sm font-bold text-white mb-4">
            <span>🧠</span> 데이터 기반 시장 서사 (Market Narrative)
          </h2>
          <div className="space-y-4">
            <div className="flex items-start gap-3 p-4 bg-[#21262d] rounded-lg">
              <span className="text-2xl">📊</span>
              <div>
                <div className="text-xs text-gray-400 mb-1 flex items-center gap-1.5">
                  글로벌 M2 유동성
                  <GlobalM2EstimateBadge
                    estimated={globalM2Estimated}
                    missingRegions={globalM2MissingRegions}
                    size="xs"
                  />
                </div>
                <div className="text-white font-bold text-lg">{monetaryData?.globalM2?`$${(monetaryData.globalM2/1e12).toFixed(2)}T`:'—'}</div>
                <div className={`text-xs mt-0.5 ${m2TrendUp ? 'text-emerald-400' : 'text-red-400'}`}>
                  {m2Latest && m2Prev ? `${m2Trend.toFixed(2)}% (직전 관측 대비)`:'비교 자료 없음'}
                </div>
                {globalM2Estimated && globalM2MissingRegions.length > 0 && (
                  <div
                    className="text-[10px] text-amber-300/80 mt-1 leading-snug"
                    title="누락된 지역은 미국 M2 기준 프록시 비율(eu=0.78, jp=0.36, uk=0.14)로 보간되었습니다."
                  >
                    {globalM2MissingRegions.map(r => regionLabel(r)).join(', ')} 데이터가 비어 있어 미국 M2 프록시로 보간된 추정치입니다.
                  </div>
                )}
              </div>
            </div>

            <div className="border-l-2 border-indigo-500 pl-4 py-1">
              <h3 className="text-xs font-bold text-indigo-400 mb-1.5">인사이트 요약</h3>
              <p className="text-sm text-gray-300 leading-relaxed">{narrative}</p>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="bg-[#21262d] border border-[#30363d] rounded-lg p-3">
                <div className="text-xs text-gray-500 mb-1">🥇 Safe Haven (Gold)</div>
                <div className="text-base font-bold text-yellow-400">
                  {monetaryData?.marketIndices?.gold ? `$${monetaryData.marketIndices.gold.toLocaleString()}`:'—'}
                </div>
                <div className="text-xs text-gray-500 mt-0.5">인플레이션 헤지</div>
              </div>
              <div className="bg-[#21262d] border border-[#30363d] rounded-lg p-3">
                <div className="text-xs text-gray-500 mb-1">📈 Risk-on (S&P 500)</div>
                <div className="text-base font-bold text-emerald-400">
                  {monetaryData?.marketIndices?.sp500?.toLocaleString() || '—'}
                </div>
                <div className="text-xs text-gray-500 mt-0.5">기관 투자 신뢰도</div>
              </div>
            </div>

            <UpdateTimestamp timestamp={monetaryData?.lastUpdated || null} />
          </div>
        </div>

        {/* 공포/탐욕 게이지 + 히스토리 */}
        <div className="bg-[#161b22] border border-[#21262d] rounded-xl p-5 flex flex-col items-center">
          <h2 className="text-sm font-bold text-white mb-4 w-full">🎭 대중 심리 (Fear & Greed)</h2>

          {Number.isFinite(fngValue)?<FearGreedGauge value={fngValue} classification={fngClass} />:<p>심리 데이터 없음</p>}

          <div className="w-full mt-4">
            <div className="text-xs text-gray-500 mb-2 text-center">최근 30일 추이</div>
            <div className="h-24">
              <canvas ref={sentimentCanvasRef} />
            </div>
          </div>

          {/* 심리 해석 레이블 */}
          <div className="mt-4 w-full space-y-1.5">
            {[
              { range: '0–24',  label: '극도의 공포',  color: 'bg-red-500/20 text-red-400 border-red-500/30' },
              { range: '25–44', label: '공포',         color: 'bg-orange-500/20 text-orange-400 border-orange-500/30' },
              { range: '45–55', label: '중립',         color: 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30' },
              { range: '56–75', label: '탐욕',         color: 'bg-green-500/20 text-green-400 border-green-500/30' },
              { range: '76–100',label: '극도의 탐욕',  color: 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30' },
            ].map(item => (
              <div key={item.range} className={`flex justify-between text-[10px] px-2 py-1 rounded border ${item.color}`}>
                <span>{item.label}</span>
                <span className="font-mono">{item.range}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ── 신호 패널 ── */}
      <div className="bg-[#161b22] border border-[#21262d] rounded-xl overflow-hidden">
        <div className="flex items-center justify-between px-5 py-4 border-b border-[#21262d]">
          <h2 className="text-sm font-bold text-white flex items-center gap-2">
            <span>🔔</span> 자동 데이터 신호 ({signals.length}개)
          </h2>
          <div className="flex items-center gap-2 text-xs">
            <span className="px-2 py-0.5 rounded-full bg-emerald-400/10 text-emerald-400 border border-emerald-400/30">{positiveSignals.length} 증가</span>
            <span className="px-2 py-0.5 rounded-full bg-yellow-400/10 text-yellow-400 border border-yellow-400/30">{warningSignals.length} 참고</span>
            <span className="px-2 py-0.5 rounded-full bg-red-400/10 text-red-400 border border-red-400/30">{dangerSignals.length} 감소</span>
          </div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3 p-4">
          {signals.map((signal, idx) => {
            const cfg = signal.type === 'positive'
              ? { icon: '↑', cls: 'border-emerald-500/30 bg-emerald-500/5', tCls: 'text-emerald-400', badgeCls: 'bg-emerald-400/10 text-emerald-400 border-emerald-400/30', label: '증가' }
              : signal.type === 'danger'
              ? { icon: '↓', cls: 'border-red-500/30 bg-red-500/5', tCls: 'text-red-400', badgeCls: 'bg-red-400/10 text-red-400 border-red-400/30', label: '감소' }
              : { icon: '→', cls: 'border-yellow-500/30 bg-yellow-500/5', tCls: 'text-yellow-400', badgeCls: 'bg-yellow-400/10 text-yellow-400 border-yellow-400/30', label: '참고' }
            return (
              <div key={idx} className={`border rounded-lg p-3.5 ${cfg.cls}`}>
                <div className="flex items-center justify-between mb-2">
                  <span className={`text-xs font-bold ${cfg.tCls}`}>{cfg.icon} {signal.title}</span>
                  <span className={`text-xs px-1.5 py-0.5 rounded border ${cfg.badgeCls}`}>{cfg.label}</span>
                </div>
                <p className="text-xs text-gray-400 leading-relaxed">{signal.description}</p>
                {signal.value && <span className={`text-xs font-mono font-bold ${cfg.tCls} mt-1.5 block`}>{signal.value}</span>}
              </div>
            )
          })}
        </div>
      </div>

      {/* ── 상관관계 차트 ── */}
      <div className="bg-[#161b22] border border-[#21262d] rounded-xl p-5">
        <h2 className="text-sm font-bold text-white flex items-center gap-2 mb-4">
          <span>📊</span> 글로벌 유동성 vs Nasdaq-100 월별 비교
        </h2>
        <div className="h-64">
          {monetaryData?.globalM2History?.length && monetaryData?.marketIndices?.nasdaq100History?.length ? (
            <canvas ref={correlationCanvasRef} />
          ) : (
            <div className="flex items-center justify-center h-full text-gray-500 text-sm">
              M2 또는 Nasdaq 데이터 로딩 중...
            </div>
          )}
        </div>
        <p className="text-[10px] text-gray-600 mt-3 text-right">
          * 글로벌 M2 (US+EU+JP+UK) 와 나스닥 지수의 월간 동기화 차트
          {globalM2Estimated && (
            <span
              className="ml-1 text-amber-300/80"
              title="누락 지역은 미국 M2 기반 프록시(eu=0.78, jp=0.36, uk=0.14)로 보간되었습니다."
            >
              · 추정치 포함{globalM2MissingRegions.length > 0
                ? ` (${globalM2MissingRegions.map(r => regionLabel(r)).join('/')} 보간)`
                : ''}
            </span>
          )}
        </p>
      </div>

    </div>
  )
}
