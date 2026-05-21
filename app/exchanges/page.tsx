const exchanges = [
  {
    name: 'Binance',
    url: process.env.NEXT_PUBLIC_AFFILIATE_BINANCE_URL ?? '#',
    strengths: ['최대급 유동성', '다양한 마켓', '리스크 관리 도구'],
    fit: '활발한 트레이딩과 다양한 상품이 필요한 사용자',
  },
  {
    name: 'Bybit',
    url: process.env.NEXT_PUBLIC_AFFILIATE_BYBIT_URL ?? '#',
    strengths: ['파생 중심 UX', '직관적 인터페이스', '빠른 주문 반응'],
    fit: '파생 거래 중심의 숙련 사용자',
  },
  {
    name: 'OKX',
    url: process.env.NEXT_PUBLIC_AFFILIATE_OKX_URL ?? '#',
    strengths: ['다양한 서비스', '강한 생태계 연결성', '고급 도구'],
    fit: '다양한 전략을 한 플랫폼에서 운영하려는 사용자',
  },
  {
    name: 'Bitget',
    url: process.env.NEXT_PUBLIC_AFFILIATE_BITGET_URL ?? '#',
    strengths: ['카피트레이딩', '쉬운 온보딩', '균형잡힌 기능'],
    fit: '초중급자 및 간편한 사용성을 중시하는 사용자',
  },
]

const criteria = ['수수료 체계', '유동성/슬리피지', '보안(2FA/출금정책)', '한국어 지원', '앱 안정성', '입출금 편의성']

export default function ExchangesPage() {
  return (
    <div className="space-y-8">
      <section className="rounded-2xl border border-[#30363d] bg-gradient-to-r from-[#161b22] to-[#11161c] p-6">
        <h1 className="mb-2 text-2xl font-bold text-yellow-400">거래소를 고를 때, “가입 혜택”보다 중요한 것</h1>
        <p className="text-gray-300">단기 이벤트 대응력과 장기 리스크 관리를 동시에 고려하는 비교 프레임을 제공합니다.</p>
      </section>

      <section className="grid gap-4 md:grid-cols-2">
        {exchanges.map(exchange => (
          <article key={exchange.name} className="rounded-xl border border-[#30363d] bg-[#161b22] p-5">
            <h2 className="text-lg font-semibold text-white">{exchange.name}</h2>
            <p className="mt-2 text-sm text-gray-400">추천 대상: {exchange.fit}</p>
            <ul className="mt-3 list-inside list-disc space-y-1 text-sm text-gray-300">
              {exchange.strengths.map(item => <li key={item}>{item}</li>)}
            </ul>
            <a href={exchange.url} className="mt-4 inline-block rounded-lg bg-yellow-400 px-3 py-2 text-sm font-semibold text-black">공식 페이지 보기</a>
          </article>
        ))}
      </section>

      <section className="rounded-xl border border-[#30363d] bg-[#161b22] p-5">
        <h2 className="font-semibold text-white">Bitebi 체크리스트</h2>
        <ul className="mt-3 grid list-inside list-disc gap-2 text-sm text-gray-300 md:grid-cols-2">
          {criteria.map(item => <li key={item}>{item}</li>)}
        </ul>
      </section>

      <p className="text-xs text-gray-400">
        본 페이지는 투자 권유가 아니며, 거래소 이용 가능 여부/조건은 거주 국가 및 거래소 정책에 따라 달라질 수 있습니다.
      </p>
    </div>
  )
}
