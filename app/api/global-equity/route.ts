import { NextResponse } from 'next/server'

type Country = {
  code: string
  name: string
}

const COUNTRIES: Country[] = [
  { code: 'USA', name: '미국' },
  { code: 'CHN', name: '중국' },
  { code: 'JPN', name: '일본' },
  { code: 'HKG', name: '홍콩' },
  { code: 'IND', name: '인도' },
  { code: 'GBR', name: '영국' },
  { code: 'CAN', name: '캐나다' },
  { code: 'FRA', name: '프랑스' },
  { code: 'DEU', name: '독일' },
  { code: 'SAU', name: '사우디아라비아' },
  { code: 'KOR', name: '한국' },
  { code: 'AUS', name: '호주' },
  { code: 'CHE', name: '스위스' },
  { code: 'NLD', name: '네덜란드' },
  { code: 'BRA', name: '브라질' },
  { code: 'SGP', name: '싱가포르' },
]

const INDICATOR = 'CM.MKT.LCAP.CD'
const CACHE_TTL = 6 * 60 * 60 * 1000
let cache: { data: unknown; timestamp: number } | null = null

function latestValue(rows: any[]): { value: number; year: number } | null {
  const row = rows.find((item) => item?.value != null && Number.isFinite(Number(item.value)))
  if (!row) return null
  return { value: Number(row.value), year: Number(row.date) }
}

async function fetchWorldBank(path: string): Promise<any[]> {
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), 8_000)
  try {
    const response = await fetch(`https://api.worldbank.org/v2/${path}`, {
      signal: controller.signal,
      headers: { accept: 'application/json' },
      cache: 'no-store',
    })
    if (!response.ok) throw new Error(`World Bank HTTP ${response.status}`)
    const json = await response.json()
    return Array.isArray(json?.[1]) ? json[1] : []
  } finally {
    clearTimeout(timer)
  }
}

export async function GET() {
  if (cache && Date.now() - cache.timestamp < CACHE_TTL) {
    return NextResponse.json({ success: true, data: cache.data, cached: true })
  }

  try {
    // The World Bank endpoint is reliable for one country at a time, while
    // large semicolon-separated country requests can stall at the proxy.
    const [countryResults, worldRows] = await Promise.all([
      Promise.allSettled(COUNTRIES.map((country) =>
        fetchWorldBank(`country/${country.code}/indicator/${INDICATOR}?format=json&per_page=100`)
      )),
      fetchWorldBank(`country/WLD/indicator/${INDICATOR}?format=json&per_page=100`),
    ])
    const countryRows = countryResults
      .filter((result): result is PromiseFulfilledResult<any[]> => result.status === 'fulfilled')
      .flatMap((result) => result.value)

    const world = latestValue(worldRows)
    if (!world) throw new Error('World Bank 세계 시총 데이터가 없습니다.')

    const countries = COUNTRIES.map((country) => {
      const latest = latestValue(countryRows.filter((row) => row?.countryiso3code === country.code))
      return latest
        ? {
            ...country,
            marketCap: latest.value,
            share: (latest.value / world.value) * 100,
            year: latest.year,
          }
        : null
    }).filter(Boolean).sort((a: any, b: any) => b.marketCap - a.marketCap)

    const data = {
      worldMarketCap: world.value,
      year: world.year,
      countries,
      source: 'World Bank — Market capitalization of listed domestic companies (CM.MKT.LCAP.CD)',
      sourceUrl: 'https://data.worldbank.org/indicator/CM.MKT.LCAP.CD',
      updatedAt: new Date().toISOString(),
    }
    cache = { data, timestamp: Date.now() }
    return NextResponse.json({ success: true, data })
  } catch (error: any) {
    console.error('[global-equity] fetch failed:', error?.message || error)
    return NextResponse.json(
      { success: false, error: '세계 주식시장 시총 데이터를 불러오지 못했습니다.', reason: error?.name === 'AbortError' ? 'timeout' : 'upstream_failed' },
      { status: 502 },
    )
  }
}