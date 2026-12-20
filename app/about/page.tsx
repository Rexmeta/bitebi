import type { Metadata } from 'next'
import ContactInfo from '@/app/components/ContactInfo'

export const metadata: Metadata = {
  title: '서비스 소개',
  description: 'Bitebi는 글로벌 유동성(M2), 스테이블코인, 김치프리미엄, 암호화폐 뉴스를 한곳에서 보여주는 한국어 시장 정보 서비스입니다.',
}

export default function AboutPage() {
  return (
    <article className="max-w-3xl mx-auto py-6 text-gray-300 leading-relaxed space-y-5">
      <h1 className="text-3xl font-bold text-yellow-400">Bitebi 서비스 소개</h1>
      <p>Bitebi는 비트코인과 암호화폐 시장을 움직이는 자금 흐름을 한국어로 쉽게 읽을 수 있게 정리하는 정보 서비스입니다. 가격 시세뿐 아니라 글로벌 통화량(M2), 스테이블코인 공급량, 김치프리미엄, ETF 자금 흐름, 공포·탐욕 지수를 함께 보여 줍니다.</p>
      <h2 className="text-xl font-bold text-white">제공 콘텐츠</h2>
      <ul className="list-disc pl-5 space-y-1">
        <li>머니 트래커: 글로벌 유동성과 암호화폐 시장 지표 대시보드</li>
        <li>스테이블코인 현황: 공급량, 점유율, 7일·30일 변화</li>
        <li>일일 리포트와 용어 사전: AI가 시장 데이터와 뉴스 헤드라인을 바탕으로 초안을 작성</li>
        <li>뉴스·고래 트래커·YouTube 큐레이션</li>
      </ul>
      <h2 className="text-xl font-bold text-white">데이터와 AI 콘텐츠 원칙</h2>
      <p>수치는 CoinGecko, DefiLlama, Alternative.me, FRED, Upbit 등 공개 API에서 가져옵니다. 불러오지 못한 값은 추정해서 채우지 않고 &quot;Unavailable&quot;로 표시합니다. 일일 리포트 등 일부 글은 AI가 자동 생성하며, 생성 시각과 AI 작성 사실을 페이지에 표시합니다.</p>
      <h2 className="text-xl font-bold text-white">운영 방식</h2>
      <p>사이트는 Google AdSense 광고와 거래소·지갑 제휴 링크로 운영됩니다. 제휴 링크에는 광고 표시를 하며, 제휴 여부는 콘텐츠 내용에 영향을 주지 않습니다.</p>
      <p>정정 요청이나 제휴 문의: <ContactInfo /></p>
    </article>
  )
}
