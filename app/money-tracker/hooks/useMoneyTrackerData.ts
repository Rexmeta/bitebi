import type {ChainMovesData, CoinComparison} from '@/lib/chainLens'
import {analyzeFlow} from '@/lib/flowLens'
import { useState, useEffect, useCallback, useRef } from 'react'

export interface MarketIndexData {
  sp500: number
  sp500History: { date: string; value: number }[]
  nasdaq100: number
  nasdaq100History: { date: string; value: number }[]
  gold: number
  goldHistory: { date: string; value: number }[]
}

export interface FearGreedItem {
  value: string
  value_classification: string
  timestamp: string
}

export interface MonetaryData {
  usM2: number | null
  usM2History: { date: string; value: number }[]
  fedFundsRate: number | null
  fedFundsHistory: { date: string; value: number }[]
  globalM2: number | null
  globalM2History: { date: string; value: number }[]
  globalM2Estimated?: boolean
  globalM2MissingRegions?: string[]
  regionalM2: { eu: number; jp: number; uk: number; cn: number; kr: number }
  marketIndices: MarketIndexData
  lastUpdated: string
  hasFredKey: boolean
  fredKeyInvalid?: boolean
  diagnostics?: {
    source: 'fred' | 'hybrid' | 'fallback'
    isEstimated: boolean
    completeness: number
    available: number
    total: number
    missing: string[]
    missingReasons?: Record<string, string>
    fredKeyInvalid?: boolean
    fallbackUsed?: boolean
    globalM2Estimated?: boolean
    globalM2MissingRegions?: string[]
    buildDurationMs?: number
    sourceLatencies?: {
      label: string
      status: number
      ok: boolean
      durationMs: number
      attempts: number
      bytes: number | null
      errorName?: string
      finishedAt: string
      slow?: boolean
    }[]
  }
}

export interface StablecoinItem {
  id: string
  name: string
  symbol: string
  circulating_supply: number
  market_cap: number
  dominance: number
  change_7d: number
  change_30d: number
  chains: { chain: string; circulating: number }[]
}

export interface StablecoinData {
  coinComparisons?: CoinComparison[]
  stale?:boolean
  chainMoves?: ChainMovesData
  totalSupplyHistory?:{date:string;value:number}[]
  stablecoins: StablecoinItem[]
  totalSupply: number
  source: string
  lastUpdated: string
}

export interface DefiStatsData {
  stale?:boolean
  stablecoins: { name: string; symbol: string; marketCap: number; change7d: number; change30d: number }[]
  totalStablecoinSupply: number
  chainDistribution: { chain: string; totalCirculating: number }[]
  tvlHistory: { date: number; tvl: number }[]
  currentTvl: number
  btcPriceHistory: { date: number; price: number }[]
  lastUpdated: string
}

export interface Signal {
  type: 'positive' | 'warning' | 'danger'
  title: string
  description: string
  value?: string
}

export type FetchStatus = 'idle' | 'loading' | 'ok' | 'error'
export type MoneyTrackerSource = 'stablecoins' | 'monetary' | 'defi' | 'fearGreed'
export type SourceStatus = Record<MoneyTrackerSource, FetchStatus>

export interface MoneyTrackerState {
  stablecoinData: StablecoinData | null
  monetaryData: MonetaryData | null
  defiStats: DefiStatsData | null
  fearGreedData: FearGreedItem[] | null
  loading: boolean
  error: string | null
  lastFetchTime: string | null
  signals: Signal[]
  monetaryStatus: FetchStatus
  monetaryError: string | null
  sourceStatus: SourceStatus
  refetch: (opts?: { force?: boolean }) => void
}

const AUTO_REFRESH_INTERVAL = 5 * 60 * 1000
const CLIENT_FETCH_TIMEOUT = 10_000
// /api/monetary aggregates several external sources and can take ~5–15s on a
// cold start. Use a longer timeout for it specifically so we don't abort just
// before the response arrives.
const MONETARY_FETCH_TIMEOUT = 25_000

async function fetchJsonWithTimeout(url: string, timeoutMs = CLIENT_FETCH_TIMEOUT): Promise<any> {
  const ctrl = new AbortController()
  const timer = setTimeout(() => ctrl.abort(), timeoutMs)
  try {
    const r = await fetch(url, { signal: ctrl.signal })
    const ct = r.headers.get('content-type') || ''
    if (!ct.includes('application/json')) {
      throw new Error(`non-JSON response (${r.status} ${ct || 'no content-type'})`)
    }
    const body=await r.json()
    if(!r.ok || body?.error || body?.success===false) throw new Error(`자료 요청 실패 (${r.status})`)
    return body
  } finally {
    clearTimeout(timer)
  }
}

function generateSignals(
  stablecoinData: StablecoinData | null,
  monetaryData: MonetaryData | null,
  defiStats: DefiStatsData | null,
  fearGreedData: FearGreedItem[] | null
): Signal[] {
  const signals: Signal[] = []
  const flow=analyzeFlow(stablecoinData,defiStats,7)
  if(flow.headline!=='종합 판단 보류') {
    for(const row of flow.rows) {
      if(row.change===null) continue
      signals.push({type:row.change>0?'positive':row.change<0?'danger':'warning', title:`${row.label} · 7일`,value:`${row.change.toFixed(2)}%`,
        description:`${flow.asOf} UTC 기준. ${row.key==='tvl'?'예치자산 가격 변동 포함, 순입금과 다릅니다.':row.key==='supply'?'발행·상환에 따른 시장 전체 공급 변화입니다.':'달러 기준 가격 변화이며 매수 자금 총액이 아닙니다.'}`})
    }
  }
  const sentiment=Number(fearGreedData?.[0]?.value)
  if(Number.isFinite(sentiment) && (sentiment<25 || sentiment>75)) signals.push({type:'warning',title:sentiment<25?'극도의 공포':'극도의 탐욕',description:'심리 지수는 실제 거래 흐름이나 반전 시점을 알려주지 않습니다.',value:`${sentiment}/100`})
  const m2=monetaryData?.globalM2History
  if(m2 && m2.length>=2 && m2.at(-2)!.value>0 && m2.at(-1)!.value>0){
    const diff=100*(m2.at(-1)!.value/m2.at(-2)!.value-1)
    signals.push({type:diff>0?'positive':diff<0?'danger':'warning',title:'글로벌 M2 · 직전 관측 대비',description:`${m2.at(-1)!.date} 기준${monetaryData?.globalM2Estimated?' · 추정치 포함':''}. 통화량 변화는 코인 시장으로의 직접 유입이 아닙니다.`,value:`${diff.toFixed(2)}%`})
  }
  return signals

}

export function useMoneyTrackerData(): MoneyTrackerState {
  const [stablecoinData, setStablecoinData] = useState<StablecoinData | null>(null)
  const [monetaryData, setMonetaryData] = useState<MonetaryData | null>(null)
  const [defiStats, setDefiStats] = useState<DefiStatsData | null>(null)
  const [fearGreedData, setFearGreedData] = useState<FearGreedItem[] | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [lastFetchTime, setLastFetchTime] = useState<string | null>(null)
  const [signals, setSignals] = useState<Signal[]>([])
  const [monetaryStatus, setMonetaryStatus] = useState<FetchStatus>('idle')
  const [monetaryError, setMonetaryError] = useState<string | null>(null)
  const [sourceStatus, setSourceStatus] = useState<SourceStatus>({
    stablecoins: 'idle',
    monetary: 'idle',
    defi: 'idle',
    fearGreed: 'idle',
  })
  const intervalRef = useRef<NodeJS.Timeout | null>(null)
  // Hold the latest monetary value across refetches so the UI can keep showing
  // the previous value while a new fetch is in flight or has just failed.
  const monetaryRef = useRef<MonetaryData | null>(null)

  const generation=useRef(0)
  const fetchData = useCallback(async (opts?: { force?: boolean }) => {
    const current=++generation.current
    setLoading(true)
    setError(null)
    setMonetaryStatus('loading')
    setMonetaryError(null)
    setSourceStatus({
      stablecoins: 'loading',
      monetary: 'loading',
      defi: 'loading',
      fearGreed: 'loading',
    })

    const monetaryUrl = opts?.force ? '/api/monetary?force=1' : '/api/monetary'
    const tracked = <T,>(key: MoneyTrackerSource, request: Promise<T>) =>
      request.then(
        (value) => {
          if(current===generation.current) setSourceStatus((prev) => ({ ...prev, [key]: 'ok' }))
          return value
        },
        (reason) => {
          if(current===generation.current) setSourceStatus((prev) => ({ ...prev, [key]: 'error' }))
          throw reason
        }
      )

    try {
      // Do not block the main chart on slower macro sources or mix refresh cycles.
      const market=Promise.allSettled([
        tracked('stablecoins', fetchJsonWithTimeout('/api/stablecoins')),
        tracked('defi', fetchJsonWithTimeout('/api/defi-stats')),
      ]).then(([stable,defi])=>{
        if(current===generation.current){
          setStablecoinData(stable.status==='fulfilled'?stable.value:null)
          setDefiStats(defi.status==='fulfilled' && defi.value?.success?{...defi.value.data,stale:defi.value.stale}:null)
        }
        return [stable,defi] as const
      })
      const [[stableRes,defiRes],[monetaryRes,fearRes]]=await Promise.all([market,Promise.allSettled([
        tracked('monetary', fetchJsonWithTimeout(monetaryUrl, MONETARY_FETCH_TIMEOUT)),
        tracked('fearGreed', fetchJsonWithTimeout('/api/fear-greed')),
      ])])
      if(current!==generation.current) return

      let newStable: StablecoinData | null = null
      let newMonetary: MonetaryData | null = null
      let newDefi: DefiStatsData | null = null
      let newFear: FearGreedItem[] | null = null

      if (stableRes.status === 'fulfilled' && stableRes.value && !stableRes.value.error) {
        newStable = stableRes.value
      }

      if (monetaryRes.status === 'fulfilled' && monetaryRes.value?.success && monetaryRes.value?.data) {
        newMonetary = monetaryRes.value.data
        monetaryRef.current = newMonetary
        setMonetaryData(newMonetary)
        setMonetaryStatus('ok')
        setSourceStatus((prev) => ({ ...prev, monetary: 'ok' }))
      } else {
        // Failure / non-success / timeout: preserve previous monetaryData so
        // the user does not see a permanent "-".
        const reason = monetaryRes.status === 'rejected'
          ? (monetaryRes.reason?.name === 'AbortError'
              ? '요청 시간 초과'
              : (monetaryRes.reason?.message || '네트워크 오류'))
          : (monetaryRes.value?.error || '서버 응답 오류')
        setMonetaryError(reason)
        // Use cached/previous value for downstream signals where possible.
        newMonetary = monetaryRef.current
        setMonetaryStatus('error')
        setSourceStatus((prev) => ({ ...prev, monetary: 'error' }))
        console.warn('[useMoneyTrackerData] /api/monetary failed:', reason)
      }

      if (defiRes.status === 'fulfilled' && defiRes.value?.success) {
        newDefi = {...defiRes.value.data,stale:defiRes.value.stale}
      }

      if (fearRes.status === 'fulfilled' && fearRes.value?.success) {
        newFear = fearRes.value.data
        setFearGreedData(newFear)
      } else setFearGreedData(null)

      const failures = [stableRes, monetaryRes, defiRes, fearRes].filter(r => r.status === 'rejected').length
      if (failures > 0) {
        console.warn(`[useMoneyTrackerData] ${failures}/4 sources failed/timed out`)
      }

      const newSignals = generateSignals(newStable, newMonetary, newDefi, newFear)
      setSignals(newSignals)

      if (!newStable && !newMonetary && !newDefi) {
        setError('모든 데이터 소스에서 데이터를 가져올 수 없습니다')
      }

      setLastFetchTime(new Date().toISOString())
    } catch (e) {
      setError('데이터를 불러오는 중 오류가 발생했습니다')
      setMonetaryStatus('error')
      setMonetaryError(e instanceof Error ? e.message : '알 수 없는 오류')
    } finally {
      if(current===generation.current) setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchData()
    intervalRef.current = setInterval(() => fetchData(), AUTO_REFRESH_INTERVAL)
    return () => {
      generation.current++
      if (intervalRef.current) clearInterval(intervalRef.current)
    }
  }, [fetchData])

  return {
    stablecoinData,
    monetaryData,
    defiStats,
    fearGreedData,
    loading,
    error,
    lastFetchTime,
    signals,
    monetaryStatus,
    monetaryError,
    sourceStatus,
    refetch: fetchData,
  }
}
