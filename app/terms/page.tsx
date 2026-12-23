import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: '이용약관 및 면책 고지',
  description: 'Bitebi 이용 조건, 투자 면책, AI 생성 콘텐츠와 제휴 링크에 관한 고지입니다.',
}

export default function TermsPage() {
  return (
    <article className="max-w-3xl mx-auto py-6 text-gray-300 leading-relaxed space-y-4">
      <h1 className="text-3xl font-bold text-yellow-400">이용약관 및 면책 고지</h1>
      <p className="text-sm text-gray-500">시행일: 2026-12-20</p>
      <h2 className="text-xl font-bold text-white">투자 면책</h2>
      <p>Bitebi의 모든 콘텐츠는 정보 제공 목적이며 투자 권유나 금융 자문이 아닙니다. 암호화폐는 가격 변동성이 크고 원금 손실 가능성이 있습니다. 투자 판단과 그 결과의 책임은 이용자에게 있습니다.</p>
      <h2 className="text-xl font-bold text-white">데이터 정확성</h2>
      <p>시세와 지표는 외부 공개 API에서 가져오며 캐시된 과거 값, 환산값 및 추정치가 포함될 수 있습니다. 지연, 누락, 오류가 있을 수 있습니다. 정확성과 최신성을 보증하지 않습니다.</p>
      <h2 className="text-xl font-bold text-white">AI 생성 콘텐츠</h2>
      <p>일일 리포트, 용어 사전 등 일부 콘텐츠는 AI가 생성하며 사실과 다를 수 있습니다. 중요한 결정 전에는 원 출처를 확인하세요.</p>
      <h2 className="text-xl font-bold text-white">광고와 제휴</h2>
      <p>사이트에는 Google AdSense 광고와 제휴 링크가 포함될 수 있습니다. 링크를 통한 가입·구매 시 Bitebi가 수수료를 받을 수 있으며 할인이나 수익을 보장하지 않습니다. 광고주나 제휴사의 서비스에 대한 책임은 해당 사업자에게 있습니다.</p>
      <h2 className="text-xl font-bold text-white">저작권</h2>
      <p>외부 뉴스의 제목·발췌문·요약과 원문 링크를 제공하며 저작권은 각 매체에 있습니다. 사이트가 직접 작성한 콘텐츠의 무단 복제를 금지합니다.</p>
    </article>
  )
}
