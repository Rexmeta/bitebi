import Link from 'next/link'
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
        <li>일일 리포트와 용어 사전: AI가 시장 데이터와 뉴스 헤드라인을 바탕으로 일부 글을 자동 작성</li>
        <li>한국 시장: 국내외 BTC 가격 차이와 원화 종목 상승 비율, 거래대금 집중도</li>
      </ul>
      <h2 className="text-xl font-bold text-white">데이터와 AI 콘텐츠 원칙</h2>
      <p>수치는 CoinGecko, DefiLlama, Alternative.me, FRED, Upbit 등 공개 API에서 가져옵니다. 원자료의 발표 주기와 환율, 캐시 갱신 시각에 따라 화면의 값과 원출처가 다를 수 있습니다.</p>
      <p>글로벌 통화량은 여러 국가의 수치를 달러로 환산한 값입니다. 예치액과 공급량의 변화는 실제 매수·매도 금액이 아닙니다. 거래소 지갑 순유입과 가격 기반 온체인 코호트 추정은 제공하지 않습니다. 값이 없다는 표시(– 또는 Unavailable)는 0을 뜻하지 않습니다.</p>
      <h2 className="text-xl font-bold text-white">작성과 정정 기준</h2>
      <p>일일 리포트·브리핑·토픽·용어 설명에는 AI가 자동 작성한 내용이 포함됩니다. 사람이 모든 글을 사전에 검토한 것은 아닙니다. 전망은 관측값과 구분해 읽고 원자료와 비교하세요. 외부 뉴스의 제목·요약은 출처 매체의 관점입니다.</p>
      <p>오류 제보는 발표 시각·단위·계산 기준을 원출처와 대조해 확인합니다. <Link className="text-yellow-400 hover:underline" href="/contact">정정 요청 방법 보기</Link></p>
      <h2 className="text-xl font-bold text-white">운영 방식</h2>
      <p>사이트는 Google AdSense 광고와 거래소·지갑 제휴 링크로 운영됩니다. 제휴 링크는 별도로 표시하며, 연결된 서비스의 조건은 해당 업체에서 확인하세요.</p>
      <p>정정 요청이나 제휴 문의: <ContactInfo /></p>
    </article>
  )
}
