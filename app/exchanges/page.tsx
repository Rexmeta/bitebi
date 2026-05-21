import Link from 'next/link'

type ExchangeCategory = 'global' | 'derivatives' | 'beginner'

type ExchangeProfile = {
  name: string
  category: ExchangeCategory
  url: string
  fee: string
  liquidity: 'very-high' | 'high' | 'mid'
  reserveDisclosure: 'yes' | 'partial' | 'unknown'
  supportKr: 'good' | 'partial'
  strengths: string[]
  bestFor: string
}

const exchanges: ExchangeProfile[] = [
  {
    name: 'Binance',
    category: 'global',
    url: process.env.NEXT_PUBLIC_AFFILIATE_BINANCE_URL ?? '#',
    fee: '메이커/테이커 저수수료 구간 제공',
    liquidity: 'very-high',
    reserveDisclosure: 'yes',
    supportKr: 'partial',
    strengths: ['대규모 유동성', '상품 다양성', '고급 주문/리스크 도구'],
    bestFor: '대형 체결이 잦은 액티브 트레이더',
  },
  {
    name: 'Bybit',
    category: 'derivatives',
    url: process.env.NEXT_PUBLIC_AFFILIATE_BYBIT_URL ?? '#',
    fee: '파생 중심 경쟁력 있는 수수료 구조',
    liquidity: 'high',
    reserveDisclosure: 'partial',
    supportKr: 'partial',
    strengths: ['파생 UX', '주문 체결 인터페이스', '이벤트/보상 프로그램'],
    bestFor: '파생 중심 단기 트레이더',
  },
  {
    name: 'OKX',
    category: 'global',
    url: process.env.NEXT_PUBLIC_AFFILIATE_OKX_URL ?? '#',
    fee: '거래량/보유량 연동 수수료 체계',
    liquidity: 'high',
    reserveDisclosure: 'yes',
    supportKr: 'partial',
    strengths: ['넓은 마켓 커버리지', '고급 기능', '앱/웹 완성도'],
    bestFor: '다중 전략을 운용하는 사용자',
  },
  {
    name: 'Bitget',
    category: 'beginner',
    url: process.env.NEXT_PUBLIC_AFFILIATE_BITGET_URL ?? '#',
    fee: '초중급 친화적 수수료/프로모션',
    liquidity: 'mid',
    reserveDisclosure: 'partial',
    supportKr: 'good',
    strengths: ['카피트레이딩', '온보딩 난이도 낮음', '직관적 UI'],
    bestFor: '초중급 사용자 및 학습 단계 트레이더',
  },
]

const benchmarkSignals = [
  {
    title: 'CoinMarketCap 관점',
    detail:
      '거래소 평가는 거래량 단일 지표보다 유동성, 웹 트래픽, 신뢰도(Confidence)를 함께 봐야 정확도가 높아집니다.',
  },
  {
    title: 'CoinGecko 관점',
    detail:
      'Trust Score는 유동성, 보안, 운영 규모, PoR(준비금 공개) 등 다요소를 반영해 거래소 질을 평가합니다.',
  },
  {
    title: '투명성 관점',
    detail:
      '준비금 공개, 외부 감사, 공지 이력, 사고 대응 정책까지 포함해 “위기 시 생존성”을 확인해야 합니다.',
  },
]

function liquidityBadge(level: ExchangeProfile['liquidity']) {
  if (level === 'very-high') return '매우 높음'
  if (level === 'high') return '높음'
  return '중간'
}

function reserveBadge(level: ExchangeProfile['reserveDisclosure']) {
  if (level === 'yes') return '공개/확인 가능'
  if (level === 'partial') return '부분 공개'
  return '확인 필요'
}

function categoryLabel(category: ExchangeCategory) {
  switch (category) {
    case 'global':
      return '글로벌 종합형'
    case 'derivatives':
      return '파생 특화형'
    default:
      return '입문 친화형'
  }
}

export default function ExchangesPage() {
  return (
    <div className="space-y-8">
      <section className="rounded-2xl border border-[#30363d] bg-gradient-to-r from-[#161b22] to-[#101722] p-6">
        <p className="text-xs font-semibold tracking-wide text-yellow-300">EXCHANGE BENCHMARK</p>
        <h1 className="mt-1 text-2xl font-bold text-yellow-400">거래소 선택, 혜택보다 “체결 품질 + 투명성”이 먼저입니다</h1>
        <p className="mt-3 max-w-3xl text-gray-300">
          경쟁사 랭킹/평가 프레임(CMC·CoinGecko·투명성 보드)의 공통점을 반영해,
          Bitebi는 유동성·리스크·운영 투명성 중심으로 거래소를 비교합니다.
        </p>
        <div className="mt-4 flex flex-wrap gap-3">
          <Link href="/signals" className="rounded-lg border border-yellow-400 px-4 py-2 text-sm font-semibold text-yellow-300">시그널 보기</Link>
          <Link href="/alerts" className="rounded-lg bg-yellow-400 px-4 py-2 text-sm font-semibold text-black">알림 설정하기</Link>
        </div>
      </section>

      <section className="grid gap-4 md:grid-cols-3">
        {benchmarkSignals.map(signal => (
          <article key={signal.title} className="rounded-xl border border-[#30363d] bg-[#161b22] p-5">
            <h2 className="font-semibold text-white">{signal.title}</h2>
            <p className="mt-2 text-sm text-gray-300">{signal.detail}</p>
          </article>
        ))}
      </section>

      <section className="space-y-4">
        <div className="flex items-end justify-between">
          <h2 className="text-xl font-semibold text-yellow-300">추천 거래소 비교</h2>
          <span className="text-xs text-gray-400">MVP 큐레이션</span>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          {exchanges.map(exchange => (
            <article key={exchange.name} className="rounded-xl border border-[#30363d] bg-[#161b22] p-5">
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-lg font-semibold text-white">{exchange.name}</h3>
                <span className="rounded-full border border-[#30363d] px-2 py-1 text-xs text-gray-300">{categoryLabel(exchange.category)}</span>
              </div>

              <div className="mt-3 grid grid-cols-2 gap-2 text-xs">
                <div className="rounded-md bg-[#0f141a] p-2 text-gray-300">유동성: <b>{liquidityBadge(exchange.liquidity)}</b></div>
                <div className="rounded-md bg-[#0f141a] p-2 text-gray-300">PoR: <b>{reserveBadge(exchange.reserveDisclosure)}</b></div>
                <div className="col-span-2 rounded-md bg-[#0f141a] p-2 text-gray-300">수수료: {exchange.fee}</div>
              </div>

              <p className="mt-3 text-sm text-gray-400">추천 대상: {exchange.bestFor}</p>
              <ul className="mt-2 list-inside list-disc space-y-1 text-sm text-gray-300">
                {exchange.strengths.map(item => (
                  <li key={item}>{item}</li>
                ))}
              </ul>

              <a
                href={exchange.url}
                className="mt-4 inline-block rounded-lg bg-yellow-400 px-3 py-2 text-sm font-semibold text-black"
              >
                공식 페이지 보기
              </a>
            </article>
          ))}
        </div>
      </section>

      <section className="rounded-xl border border-[#30363d] bg-[#161b22] p-5">
        <h2 className="font-semibold text-white">Bitebi 실전 체크리스트</h2>
        <ul className="mt-3 grid list-inside list-disc gap-2 text-sm text-gray-300 md:grid-cols-2">
          <li>주요 페어 체결 시 슬리피지(실제 체결가) 기록</li>
          <li>변동성 급등 구간에서 주문 지연/앱 장애 빈도 확인</li>
          <li>준비금 공개 주기와 감사/검증 내역 확인</li>
          <li>출금 제한 정책 및 사고 시 커뮤니케이션 이력 점검</li>
          <li>수수료 할인 조건(토큰 보유/거래량)의 실효성 계산</li>
          <li>거주 지역 규제/지원 여부(계정 제한 가능성) 사전 확인</li>
        </ul>
      </section>

      <p className="text-xs text-gray-400">
        본 페이지는 투자 권유가 아닙니다. 거래소 이용 가능 여부와 조건은 거주 국가, 규제, 거래소 정책에 따라 달라질 수 있습니다.
      </p>
    </div>
  )
}
