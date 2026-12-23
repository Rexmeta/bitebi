import { MetadataRoute } from 'next'
import { listMetrics } from '@/lib/metrics'
import { published, sections, type Section } from '@/lib/publications'

const SITE_URL = 'https://bitebi.com'

const TOP_COINS = [
  'bitcoin', 'ethereum', 'tether', 'binancecoin', 'solana',
  'ripple', 'usd-coin', 'cardano', 'dogecoin', 'avalanche-2',
  'polkadot', 'chainlink', 'tron', 'polygon-ecosystem-token', 'shiba-inu',
  'litecoin', 'bitcoin-cash', 'uniswap', 'stellar', 'cosmos',
  'monero', 'ethereum-classic', 'hedera-hashgraph', 'filecoin', 'internet-computer',
  'lido-dao', 'aptos', 'arbitrum', 'optimism', 'vechain',
  'near', 'the-graph', 'injective-protocol', 'render-token', 'sui',
  'aave', 'algorand', 'fantom', 'theta-token', 'axie-infinity',
]

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {


  const staticPages: MetadataRoute.Sitemap = [
    { url: SITE_URL, changeFrequency: 'hourly', priority: 1.0 },
    { url: `${SITE_URL}/news`, changeFrequency: 'hourly', priority: 0.9 },
    { url: `${SITE_URL}/social`, changeFrequency: 'hourly', priority: 0.8 },
    { url: `${SITE_URL}/stablecoins`, changeFrequency: 'daily', priority: 0.7 },
    { url: `${SITE_URL}/money-tracker`, changeFrequency: 'daily', priority: 0.7 },
    { url: `${SITE_URL}/money-tracker/global-equity`, changeFrequency: 'daily', priority: 0.7 },
    { url: `${SITE_URL}/youtube`, changeFrequency: 'hourly', priority: 0.6 },
    { url: `${SITE_URL}/fear-greed`, changeFrequency: 'hourly', priority: 0.8 },
    { url: `${SITE_URL}/whale-tracker`, changeFrequency: 'hourly', priority: 0.7 },
    { url: `${SITE_URL}/trending`, changeFrequency: 'hourly', priority: 0.8 },

    { url: `${SITE_URL}/about`, changeFrequency: 'monthly', priority: 0.4 },
    { url: `${SITE_URL}/privacy`, changeFrequency: 'yearly', priority: 0.3 },
    { url: `${SITE_URL}/terms`, changeFrequency: 'yearly', priority: 0.3 },
    { url: `${SITE_URL}/contact`, changeFrequency: 'yearly', priority: 0.3 },

    // ── 자동 생성 콘텐츠 허브 페이지 ──
    { url: `${SITE_URL}/daily-report`, changeFrequency: 'daily', priority: 0.9 },
    { url: `${SITE_URL}/glossary`, changeFrequency: 'weekly', priority: 0.8 },
    { url: `${SITE_URL}/topic`, changeFrequency: 'daily', priority: 0.8 },
  ]

  // 기존 코인 페이지
  const coinPages: MetadataRoute.Sitemap = TOP_COINS.map((coinId) => ({
    url: `${SITE_URL}/coin/${coinId}`,
    changeFrequency: 'hourly' as const,
    priority: 0.8,
  }))

  // 스테이블코인 페이지
  const stablecoinPages: MetadataRoute.Sitemap = ['usdt', 'usdc', 'dai', 'busd', 'tusd', 'usdp', 'gusd'].map((symbol) => ({
    url: `${SITE_URL}/stablecoins/${symbol}`,
    changeFrequency: 'daily' as const,
    priority: 0.7,
  }))

  const metrics = listMetrics().map(m=>({url:`${SITE_URL}/money-tracker/${m.id}`}))
  const articles = (Object.keys(sections) as Section[]).flatMap(kind=>
    published(kind).map(row=>({url:SITE_URL+row.href,lastModified:new Date(row.data.generatedAt)})))
  const pages = [...staticPages,...coinPages,...stablecoinPages,...metrics,...articles,{url:`${SITE_URL}/money-tracker/korea`}]
  return [...new Map(pages.map(page=>[page.url,page])).values()]
}
