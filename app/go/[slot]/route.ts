import { NextRequest, NextResponse } from 'next/server'

type Region = 'US' | 'KR' | 'GLOBAL'

// Partner URLs come from AFF_* env vars; official homepages are the safe fallback.
function partnerUrls(): Record<string, Record<Region, string>> {
  const wallet = process.env.AFF_WALLET_GLOBAL || 'https://shop.ledger.com'
  const chart = process.env.AFF_CHART_GLOBAL || 'https://www.tradingview.com'
  const exchangeGlobal = process.env.AFF_EXCHANGE_GLOBAL || 'https://www.bybit.com'
  return {
    exchange: {
      US: process.env.AFF_EXCHANGE_US || 'https://www.kraken.com',
      KR: process.env.AFF_EXCHANGE_KR || exchangeGlobal,
      GLOBAL: exchangeGlobal,
    },
    wallet: { US: wallet, KR: wallet, GLOBAL: wallet },
    chart: { US: chart, KR: chart, GLOBAL: chart },
  }
}

// Works behind Vercel, Cloudflare, or a proxy that sets a country header.
function detectRegion(request: NextRequest): Region {
  const country = (
    request.headers.get('x-vercel-ip-country') ||
    request.headers.get('cf-ipcountry') ||
    request.headers.get('x-country-code') ||
    ''
  ).toUpperCase()
  if (country === 'US') return 'US'
  if (country === 'KR') return 'KR'
  return 'GLOBAL'
}

// request.url shows the internal host behind a proxy; prefer the forwarded host.
function homeUrl(request: NextRequest): URL {
  const host = request.headers.get('x-forwarded-host') || request.headers.get('host')
  const proto = request.headers.get('x-forwarded-proto') || 'https'
  return host && !host.startsWith('localhost') ? new URL(`${proto}://${host}/`) : new URL('/', request.url)
}

function isHttpsUrl(value: string): boolean {
  try {
    return new URL(value).protocol === 'https:'
  } catch {
    return false
  }
}

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ slot: string }> },
) {
  const { slot } = await params
  const slotConfig = Object.prototype.hasOwnProperty.call(partnerUrls(), slot)
    ? partnerUrls()[slot]
    : undefined

  if (!slotConfig) {
    return NextResponse.redirect(homeUrl(request), 307)
  }

  const target = slotConfig[detectRegion(request)]
  if (!isHttpsUrl(target)) {
    console.error(`Affiliate redirect for "${slot}" has an invalid URL configured; sending visitor home.`)
    return NextResponse.redirect(homeUrl(request), 307)
  }

  return NextResponse.redirect(target, {
    status: 307,
    headers: { 'X-Robots-Tag': 'noindex, nofollow', 'Cache-Control': 'private, no-store' },
  })
}
