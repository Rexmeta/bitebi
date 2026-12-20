import { NextResponse } from 'next/server'
import { GET as getFearGreed } from '../../fear-greed/route'
import { GET as getEtfFlows } from '../../etf-flows/route'
import { GET as getKorea } from '../../korea/route'
import { GET as getMonetary } from '../../monetary/route'

// Always compute per request; CDN caching is controlled via Cache-Control below.
export const dynamic = 'force-dynamic'

const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || 'https://bitebi.vercel.app').replace(/\/+$/, '')

type Section = { data: unknown; error: string | null }

// Calls the sibling route handlers in-process (no HTTP self-fetch) and reports
// failures explicitly instead of silently returning empty data.
async function load(name: string, run: () => Promise<Response>): Promise<Section> {
  try {
    const res = await run()
    if (!res.ok) return { data: null, error: `${name} responded with HTTP ${res.status}` }
    return { data: await res.json(), error: null }
  } catch (error) {
    return { data: null, error: error instanceof Error ? error.message : `${name} failed` }
  }
}

export async function GET() {
  const [fearAndGreed, etfFlows, koreaPulse, macroMonetary] = await Promise.all([
    load('fearAndGreed', () => getFearGreed()),
    load('etfFlows', () => getEtfFlows()),
    load('koreaPulse', () => getKorea()),
    load('macroMonetary', () => getMonetary(new Request(`${SITE_URL}/api/monetary`))),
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
