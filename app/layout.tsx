import MarketNext from './components/MarketNext'
import { published } from '@/lib/publications'
import Analytics from './components/Analytics'
// src/app/layout.tsx
import './globals.css'
import type { Metadata, Viewport } from 'next'
import { Inter } from 'next/font/google'
import FocusNav from './components/FocusNav'
import { AD_CLIENT } from '../lib/adsense'
import AdSenseInitializer from './components/AdSenseInitializer'
import { OrganizationJsonLd } from './components/JsonLd'
import SiteFooter from './components/SiteFooter'

const inter = Inter({ subsets: ['latin'] })

export const viewport: Viewport = {
  themeColor: '#000000',
  width: 'device-width',
  initialScale: 1,
}

export const metadata: Metadata = {
  metadataBase: new URL('https://bitebi.com'),
  alternates: { canonical: './' },
  title: {
    default: 'Bitebi — 가상자산 자금 흐름과 한국 시장 진단',
    template: '%s | Bitebi',
  },
  description: '스테이블코인 공급, DeFi 예치액과 BTC 가격을 같은 기간으로 비교하고 국내 가격 차이와 원화 시장 참여를 확인하세요.',
  keywords: ['자금 흐름', '김치프리미엄', '스테이블코인 공급', 'DeFi TVL', '비트코인 가격'],
  authors: [{ name: 'bitebi team' }],
  creator: 'bitebi',
  publisher: 'bitebi',
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
  openGraph: {
    type: 'website',
    locale: 'ko_KR',
    url: 'https://bitebi.com',
    title: 'Bitebi — 가상자산 자금 흐름과 한국 시장 진단',
    description: '스테이블코인 공급, DeFi 예치액과 BTC 가격을 같은 기간으로 비교하고 국내 가격 차이와 원화 시장 참여를 확인하세요.',
    siteName: 'Bitebi',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Bitebi — 가상자산 자금 흐름과 한국 시장 진단',
    description: '스테이블코인 공급, DeFi 예치액과 BTC 가격을 같은 기간으로 비교하고 국내 가격 차이와 원화 시장 참여를 확인하세요.',
    creator: '@bitebi',
  },
  other: { 'google-adsense-account': AD_CLIENT },
  manifest: '/manifest.webmanifest',
  icons: {
    icon: '/icon-512x512.png',
    apple: '/icon-512x512.png',
  },
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {

  const reading = (['dailyReports','topics','glossaryTerms'] as const).flatMap(kind=>published(kind).slice(0,1).map(({href,title})=>({href,title})))
  return (
    <html lang="ko">
      <head>
        <OrganizationJsonLd />
      </head>
      <body className={`${inter.className} bg-[#0d1319] text-white min-h-screen`}>

        <FocusNav />
        <Analytics />
        <main className="max-w-7xl mx-auto px-4 py-6">
          <AdSenseInitializer>{children}</AdSenseInitializer>
          <MarketNext reading={reading} />
        </main>
        <SiteFooter />

      </body>
    </html>
  )
}
