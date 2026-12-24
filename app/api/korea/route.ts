import { NextResponse } from 'next/server'

import { koreaBreadth } from '@/lib/koreaBreadth'

interface KoreaPulseData {
  kimchiPremium: { value: number | null; upbitKrw: number; coinbaseUsd: number; usdKrw: number }
  upbit: ReturnType<typeof koreaBreadth>
  bithumb: { volume24hKrw: number | null }
  marketShare: { upbit: number | null; bithumb: number | null }
  source: string
  lastUpdated: string
}

interface CacheEntry { data: KoreaPulseData; timestamp: number }
let cache: CacheEntry | null = null
const CACHE_TTL = 2 * 60 * 1000

async function safeJson(url: string, init?: RequestInit): Promise<any | null> {
  try {
    const r = await fetch(url, { ...init, signal: AbortSignal.timeout(6500), next: { revalidate: 120 } })
    if (!r.ok) return null
    return await r.json()
  } catch { return null }
}

async function fetchUsdKrw(): Promise<number | null> {
  const j = await safeJson('https://api.exchangerate.host/latest?base=USD&symbols=KRW')
  const v = j?.rates?.KRW
  if (typeof v === 'number') return v
  // fallback: open.er-api.com
  const j2 = await safeJson('https://open.er-api.com/v6/latest/USD')
  return j2?.rates?.KRW ?? null
}

export async function GET() {
  try {
    if (cache && Date.now() - cache.timestamp < CACHE_TTL) {
      return NextResponse.json({ success: true, data: cache.data, cached: true })
    }

    const [upbitTicker, coinbaseSpot, usdKrw, bithumbAll] = await Promise.all([
      safeJson('https://api.upbit.com/v1/ticker/all?quote_currencies=KRW'),
      safeJson('https://api.coinbase.com/v2/prices/BTC-USD/spot'),
      fetchUsdKrw(),
      safeJson('https://api.bithumb.com/public/ticker/ALL_KRW'),
    ])

    const upbitBtc = Array.isArray(upbitTicker) ? upbitTicker.find(t=>t.market==='KRW-BTC') : null
    const upbitKrw = upbitBtc?.trade_price || 0
    const coinbaseUsd = parseFloat(coinbaseSpot?.data?.amount || '0')
    const usdKrwRate = usdKrw || 0

    let kimchi = null
    if (upbitKrw > 0 && coinbaseUsd > 0 && usdKrwRate > 0) {
      const fairKrw = coinbaseUsd * usdKrwRate
      kimchi = ((upbitKrw - fairKrw) / fairKrw) * 100
    }

    const upbit = koreaBreadth(Array.isArray(upbitTicker) ? upbitTicker : [])
    let bithumbVol = 0
    if (bithumbAll?.data) {
      for (const k of Object.keys(bithumbAll.data)) {
        if (k === 'date') continue
        const v = parseFloat(bithumbAll.data[k]?.acc_trade_value_24H || '0')
        if (isFinite(v)) bithumbVol += v
      }
    }

    const upbitVol = upbit.volume24hKrw ?? 0
    const totalVol = upbitVol && bithumbVol ? upbitVol + bithumbVol : 0
    if (!upbit.breadth && !bithumbVol && kimchi === null) throw new Error('한국 거래소 응답 지연')
    const data: KoreaPulseData = {
      kimchiPremium: { value: kimchi, upbitKrw, coinbaseUsd, usdKrw: usdKrwRate },
      upbit,
      bithumb: { volume24hKrw: bithumbVol || null },
      marketShare: {
        upbit: totalVol > 0 ? (upbitVol / totalVol) * 100 : null,
        bithumb: totalVol > 0 ? (bithumbVol / totalVol) * 100 : null,
      },
      source: 'upbit+bithumb+coinbase+exchangerate',
      lastUpdated: new Date().toISOString(),
    }

    cache = { data, timestamp: Date.now() }
    return NextResponse.json({ success: true, data })
  } catch (e: any) {
    if (cache) return NextResponse.json({ success: true, data: cache.data, stale: true })
    return NextResponse.json({ success: false, error: e?.message || 'korea fetch failed' }, { status: 502 })
  }
}
