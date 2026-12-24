import { Metadata } from 'next'
import Link from 'next/link'
import KoreaPulse from '../components/KoreaPulse'

export const metadata: Metadata = {
  title: '한국 시장 — 김치프리미엄 · 업비트/빗썸 거래대금 | 머니트래커',
  description: '김치프리미엄, 업비트·빗썸 24시간 거래대금과 점유율, KRW 마켓 상승률 상위 코인을 한 화면에서 확인하세요.',
  alternates: { canonical: 'https://bitebi.com/money-tracker/korea' },
  openGraph: {
    title: '한국 시장 — 머니트래커',
    description: '김치프리미엄과 한국 거래소 흐름을 한 화면에 정리합니다.',
    url: 'https://bitebi.com/money-tracker/korea',
  },
}

export default function KoreaPage() {
  return (
    <div className="text-white">
      <div className="">
        <header className="mb-6">
          <h1 className="text-2xl md:text-3xl font-bold mb-2">한국 시장</h1>
          <p className="text-sm text-gray-300 max-w-3xl">
            김치프리미엄, 업비트·빗썸 24시간 거래대금/점유율, KRW 마켓 상승률 상위 코인을 한 화면에 모았습니다.
            가격 차이가 시장 전반의 상승과 함께 나타나는지 확인하세요.
          </p>
        </header>
        <KoreaPulse />
      </div>
    </div>
  )
}
