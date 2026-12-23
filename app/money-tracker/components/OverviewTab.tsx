'use client'
import React, { useEffect, useRef } from 'react'
import Link from 'next/link'
import Chart from 'chart.js/auto'
import type { StablecoinData, DefiStatsData, Signal, MonetaryData, FetchStatus, SourceStatus } from '../hooks/useMoneyTrackerData'
import { SkeletonCard } from './SkeletonCard'
import { UpdateTimestamp } from './UpdateTimestamp'
import AdBanner from '../../components/AdBanner'
import ChainMoves from './ChainMoves'
import CoreKpiGrid from './CoreKpiGrid'
import Watchlist from './Watchlist'
import SignalHistoryPanel from './SignalHistoryPanel'
import KoreaPulse from './KoreaPulse'

interface OverviewTabProps {
  stablecoinData: StablecoinData | null
  monetaryData: MonetaryData | null
  defiStats: DefiStatsData | null
  loading: boolean
  signals: Signal[]
  onRetry: () => void
  monetaryStatus?: FetchStatus
  monetaryError?: string | null
  sourceStatus: SourceStatus
}

// 카드 래퍼 (CryptoQuant 다크 스타일)
function DarkCard({ title, icon, children, timestamp, className = '' }: {
  title: string; icon: string; children: React.ReactNode; timestamp?: string | null; className?: string
}) {
  return (
    <div className={`bg-[#161b22] border border-[#21262d] rounded-xl p-4 sm:p-6 ${className}`}>
      <div className="flex items-center justify-between mb-4">
        <h2 className="flex items-center gap-2 text-sm font-bold text-white">
          <span>{icon}</span> {title}
        </h2>
        {timestamp && <UpdateTimestamp timestamp={timestamp} />}
      </div>
      {children}
    </div>
  )
}

export default function OverviewTab({ stablecoinData, monetaryData, defiStats, loading, signals, onRetry, monetaryStatus, monetaryError, sourceStatus }: OverviewTabProps) {
  const marketCanvasRef = useRef<HTMLCanvasElement>(null)
  const marketChartRef  = useRef<Chart | null>(null)
  const tvlCanvasRef    = useRef<HTMLCanvasElement>(null)
  const tvlChartRef     = useRef<Chart | null>(null)
  const sourceLabels: Record<keyof SourceStatus, string> = {
    stablecoins: '스테이블코인',
    monetary: '통화량',
    defi: 'DeFi',
    fearGreed: '심리 지수',
  }
  const sourceEntries = Object.entries(sourceStatus) as [keyof SourceStatus, FetchStatus][]
  const completedSources = sourceEntries.filter(([, status]) => status === 'ok' || status === 'error').length
  const failedSources = sourceEntries.filter(([, status]) => status === 'error').length

  useEffect(() => {
    if (marketChartRef.current) { marketChartRef.current.destroy(); marketChartRef.current = null }
    if (tvlChartRef.current)    { tvlChartRef.current.destroy();    tvlChartRef.current = null }

    // 스테이블코인 도넛 차트
    const stables = stablecoinData?.stablecoins || defiStats?.stablecoins
    if (marketCanvasRef.current && stables && stables.length > 0) {
      const ctx = marketCanvasRef.current.getContext('2d')
      if (ctx) {
        const top5 = stables.slice(0, 5)
        const otherMcap = stables.slice(5).reduce((sum, s) => sum + (('marketCap' in s ? s.marketCap : (s as any).market_cap) || 0), 0)
        const labels = [...top5.map(s => s.symbol || s.name), '기타']
        const data   = [...top5.map(s => 'marketCap' in s ? s.marketCap : (s as any).market_cap || 0), otherMcap]
        const colors = ['#3b82f6', '#8b5cf6', '#06b6d4', '#10b981', '#f59e0b', '#374151']
        marketChartRef.current = new Chart(ctx, {
          type: 'doughnut',
          data: { labels, datasets: [{ data, backgroundColor: colors, borderWidth: 0 }] },
          options: {
            plugins: {
              legend: { position: 'right', labels: { color: '#9ca3af', font: { size: 11 }, padding: 8 } },
              tooltip: { callbacks: { label: (c) => `${c.label}: $${((c.raw as number) / 1e9).toFixed(2)}B` } },
            },
            responsive: true, maintainAspectRatio: false,
          },
        })
      }
    }

    // DeFi TVL 라인 차트
    if (tvlCanvasRef.current && defiStats?.tvlHistory && defiStats.tvlHistory.length > 0) {
      const ctx = tvlCanvasRef.current.getContext('2d')
      if (ctx) {
        const recent = defiStats.tvlHistory.slice(-30)
        const labels = recent.map(d => {
          const date = new Date(d.date * 1000)
          return `${date.getMonth() + 1}/${date.getDate()}`
        })
        tvlChartRef.current = new Chart(ctx, {
          type: 'line',
          data: {
            labels,
            datasets: [{
              label: 'DeFi TVL (B$)',
              data: recent.map(d => d.tvl / 1e9),
              borderColor: '#3b82f6',
              backgroundColor: 'rgba(59,130,246,0.08)',
              tension: 0.4, fill: true, pointRadius: 0,
            }],
          },
          options: {
            responsive: true, maintainAspectRatio: false,
            scales: {
              y: { beginAtZero: false, ticks: { color: '#6b7280' }, grid: { color: '#21262d' } },
              x: { display: true, ticks: { color: '#6b7280', maxTicksLimit: 7 }, grid: { color: '#21262d' } },
            },
            plugins: {
              legend: { display: false },
              tooltip: { callbacks: { label: (c) => `TVL: $${(c.raw as number).toFixed(1)}B` } },
            },
          },
        })
      }
    }

    return () => {
      if (marketChartRef.current) marketChartRef.current.destroy()
      if (tvlChartRef.current)    tvlChartRef.current.destroy()
    }
  }, [stablecoinData, defiStats])

  // Show skeleton only on the very first load (no data anywhere yet) AND
  // we are still loading. Once any source has returned, prefer rendering
  // partial KPIs over an indefinite skeleton — even if monetary failed.
  if (loading && !stablecoinData && !defiStats && !monetaryData) {
    return (
      <div className="space-y-4">
        <LoadingProgress sourceEntries={sourceEntries} sourceLabels={sourceLabels} completedSources={completedSources} failedSources={failedSources} />
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-6">
          {[...Array(4)].map((_, i) => <SkeletonCard key={i} />)}
        </div>
      </div>
    )
  }

  const stables    = stablecoinData?.stablecoins
  const totalSupply = stablecoinData?.totalSupply || defiStats?.totalStablecoinSupply || 0
  const currentTvl = defiStats?.currentTvl || 0

  return (
    <div className="space-y-6">
      {loading && (
        <LoadingProgress sourceEntries={sourceEntries} sourceLabels={sourceLabels} completedSources={completedSources} failedSources={failedSources} />
      )}

      <ChainMoves data={stablecoinData} />

      {/* ── 6-블록 핵심 KPI (벤치마크 기반 신규 그리드) ──────── */}
      <div>
        <div className="flex flex-wrap gap-3 items-center justify-between mb-3">
          <h2 className="text-sm font-bold text-white flex items-center gap-2">
            <span>🎯</span> 핵심 시장 지표
          </h2>
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <Link href="/money-tracker/korea" className="px-2.5 py-1 rounded-lg bg-[#21262d] hover:bg-[#30363d] text-gray-200 border border-[#30363d]">🇰🇷 Korea Pulse</Link>
            <Link href="/money-tracker/compare" className="px-2.5 py-1 rounded-lg bg-[#21262d] hover:bg-[#30363d] text-gray-200 border border-[#30363d]">📊 비교 차트</Link>
          <Link href="/money-tracker/global-equity" className="px-2.5 py-1 rounded-lg bg-cyan-400/10 hover:bg-cyan-400/20 text-cyan-300 border border-cyan-400/30">🌍 세계 주식 시총</Link>
          </div>
        </div>
        <CoreKpiGrid />
      </div>
      <AdBanner ready={!loading && failedSources===0 && (totalSupply>0 || (monetaryData?.globalM2??0)>0 || currentTvl>0)} />

      {/* ── Korea Pulse (메인 흐름에 임베드) ──────────────── */}
      <div>
        <div className="flex flex-wrap gap-3 items-center justify-between mb-3">
          <h2 className="text-sm font-bold text-white flex items-center gap-2">
            <span>🇰🇷</span> Korea Pulse — 김치프리미엄 · 업비트/빗썸 거래대금
          </h2>
          <Link href="/money-tracker/korea" className="text-xs text-blue-400 hover:underline">전체 보기 →</Link>
        </div>
        <KoreaPulse />
      </div>

      {/* ── 워치리스트 + 시그널 히스토리 ─────────────────── */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 md:gap-6">
        <div id="watchlist" className="scroll-mt-36 min-w-0"><Watchlist /></div>
        <SignalHistoryPanel currentSignals={signals} />
      </div>

      {/* ── 차트 2개 + 신호 ──────────────────────────── */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-6">
        {/* 스테이블코인 도넛 */}
        <DarkCard title="스테이블코인 시장 점유율" icon="🥧" timestamp={stablecoinData?.lastUpdated || defiStats?.lastUpdated || null}>
          <div className="h-52">
            {stables && stables.length > 0
              ? <canvas ref={marketCanvasRef} />
              : <p className="text-gray-500 text-center py-16">데이터 로딩 중...</p>}
          </div>
        </DarkCard>

        {/* TVL 라인 */}
        <DarkCard title="DeFi TVL 추이 (30일)" icon="📈" timestamp={defiStats?.lastUpdated || null}>
          <div className="grid grid-cols-2 gap-3 mb-4">
            <div className="bg-[#21262d] rounded-lg p-3 text-center">
              <div className="text-lg font-bold text-white">{currentTvl > 0 ? `$${(currentTvl/1e9).toFixed(1)}B` : '-'}</div>
              <div className="text-xs text-gray-400 mt-0.5">현재 TVL</div>
            </div>
            <div className="bg-[#21262d] rounded-lg p-3 text-center">
              <div className="text-lg font-bold text-white">{stables?.length ?? '-'}</div>
              <div className="text-xs text-gray-400 mt-0.5">추적 스테이블코인</div>
            </div>
          </div>
          <div className="h-36">
            {defiStats?.tvlHistory && defiStats.tvlHistory.length > 0
              ? <canvas ref={tvlCanvasRef} />
              : <p className="text-gray-500 text-center py-10">TVL 데이터 로딩 중...</p>}
          </div>
        </DarkCard>

        {/* 체인별 분포 */}
        <DarkCard title="체인별 스테이블코인 분포" icon="🔗">
          {defiStats?.chainDistribution && defiStats.chainDistribution.length > 0 ? (
            <div className="space-y-3">
              {defiStats.chainDistribution.slice(0, 7).map((chain) => {
                const percent = totalSupply > 0 ? (chain.totalCirculating / totalSupply) * 100 : 0
                return (
                  <div key={chain.chain}>
                    <div className="flex justify-between mb-1 text-xs">
                      <span className="text-gray-300 font-medium">{chain.chain}</span>
                      <span className="text-gray-400">${(chain.totalCirculating/1e9).toFixed(2)}B <span className="text-gray-600">({percent.toFixed(1)}%)</span></span>
                    </div>
                    <div className="bg-[#21262d] h-2 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-gradient-to-r from-blue-500 to-purple-500 rounded-full transition-all duration-500"
                        style={{ width: `${Math.min(percent, 100)}%` }}
                      />
                    </div>
                  </div>
                )
              })}
            </div>
          ) : (
            <p className="text-gray-500 text-center py-8">데이터 로딩 중...</p>
          )}
        </DarkCard>

        {/* 신호 패널 */}
        <DarkCard title="관측 요약 · 7일 및 거시 지표" icon="🔔">
          <div className="space-y-2.5">
            {!signals.length && <p>비교 가능한 관측값이 부족합니다.</p>}
            {signals.map((signal, idx) => {
              const cfg = signal.type === 'positive'
                ? { icon: '↑', cls: 'border-emerald-500/30 bg-emerald-500/5', tCls: 'text-emerald-400', label: '증가' }
                : signal.type === 'danger'
                ? { icon: '↓', cls: 'border-red-500/30 bg-red-500/5', tCls: 'text-red-400', label: '감소' }
                : { icon: '→', cls: 'border-yellow-500/30 bg-yellow-500/5', tCls: 'text-yellow-400', label: '참고' }
              return (
                <div key={idx} className={`border rounded-lg p-3 ${cfg.cls}`}>
                  <div className="flex items-center justify-between mb-1">
                    <span className={`text-xs font-bold ${cfg.tCls}`}>{cfg.icon} {signal.title}</span>
                    <span className={`text-xs px-1.5 py-0.5 rounded ${cfg.tCls} bg-current/10 opacity-80`}>{cfg.label}</span>
                  </div>
                  <p className="text-xs text-gray-400 leading-relaxed">{signal.description}</p>
                  {signal.value && <span className={`text-xs font-mono font-bold ${cfg.tCls} mt-1 block`}>{signal.value}</span>}
                </div>
              )
            })}
          </div>
        </DarkCard>
      </div>
    </div>
  )
}

function LoadingProgress({
  sourceEntries,
  sourceLabels,
  completedSources,
  failedSources,
}: {
  sourceEntries: [keyof SourceStatus, FetchStatus][]
  sourceLabels: Record<keyof SourceStatus, string>
  completedSources: number
  failedSources: number
}) {
  const percent = Math.round((completedSources / sourceEntries.length) * 100)
  return (
    <div className="rounded-xl border border-blue-400/20 bg-blue-400/5 px-4 py-3" role="status" aria-live="polite">
      <div className="flex items-center justify-between gap-3 mb-2">
        <div className="flex items-center gap-2 text-sm text-blue-100">
          <span className="inline-block h-2 w-2 rounded-full bg-blue-400 animate-pulse" />
          데이터 업데이트 중
        </div>
        <span className="text-xs text-blue-300">
          {completedSources}/{sourceEntries.length} 완료{failedSources > 0 ? ` · ${failedSources}개 실패` : ''}
        </span>
      </div>
      <div className="h-1.5 overflow-hidden rounded-full bg-[#212b3a]">
        <div className="h-full rounded-full bg-gradient-to-r from-blue-500 to-cyan-400 transition-all duration-500" style={{ width: `${percent}%` }} />
      </div>
      <div className="mt-2 flex flex-wrap gap-x-3 gap-y-1 text-[10px] text-gray-500">
        {sourceEntries.map(([key, status]) => (
          <span key={key} className={status === 'ok' ? 'text-emerald-400' : status === 'error' ? 'text-red-400' : 'text-gray-500'}>
            {status === 'ok' ? '✓' : status === 'error' ? '!' : '…'} {sourceLabels[key]}
          </span>
        ))}
      </div>
    </div>
  )
}
