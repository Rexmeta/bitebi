import { NextResponse } from 'next/server'
import { SITE_URL, loaders } from '@/lib/marketSnapshot'

// Always compute per request; CDN caching is controlled via Cache-Control below.
export const dynamic = 'force-dynamic'

export async function GET() {
  const [fearAndGreed, etfFlows, koreaPulse, macroMonetary] = await Promise.all([
    loaders.fearAndGreed(),
    loaders.etfFlows(),
    loaders.koreaPulse(),
    loaders.macroMonetary(),
  ])

  const sections = { fearAndGreed, etfFlows, koreaPulse, macroMonetary }
  const errors = Object.fromEntries(
    Object.entries(sections)
      .filter(([, section]) => section.error)
      .map(([key, section]) => [key, section.error]),
  )

  return NextResponse.json(
    {
      source: 'bitebi',
      updatedAt: new Date().toISOString(),
      description: 'Machine-readable crypto and global macro liquidity brief for AI agents.',
      data: {
        fearAndGreed: fearAndGreed.data,
        etfFlows: etfFlows.data,
        koreaPulse: koreaPulse.data,
        macroMonetary: macroMonetary.data,
      },
      errors,
      links: {
        dashboard: `${SITE_URL}/money-tracker`,
        whaleTracker: `${SITE_URL}/whale-tracker`,
        stablecoins: `${SITE_URL}/stablecoins`,
      },
    },
    {
      headers: {
        'Cache-Control': 'public, s-maxage=300, stale-while-revalidate=600',
        'Access-Control-Allow-Origin': '*',
      },
    },
  )
}
