'use client'

import Link from 'next/link'
import { useMemo, useState } from 'react'
import { usePathname, useRouter, useSearchParams } from 'next/navigation'

type ExchangeCategory = 'global' | 'derivatives' | 'beginner'
type SortKey = 'recommended' | 'liquidity' | 'transparency' | 'kr-support'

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
  { name: 'Binance', category: 'global', url: process.env.NEXT_PUBLIC_AFFILIATE_BINANCE_URL ?? '#', fee: '메이커/테이커 저수수료 구간 제공', liquidity: 'very-high', reserveDisclosure: 'yes', supportKr: 'partial', strengths: ['대규모 유동성', '상품 다양성', '고급 주문/리스크 도구'], bestFor: '대형 체결이 잦은 액티브 트레이더' },
  { name: 'Bybit', category: 'derivatives', url: process.env.NEXT_PUBLIC_AFFILIATE_BYBIT_URL ?? '#', fee: '파생 중심 경쟁력 있는 수수료 구조', liquidity: 'high', reserveDisclosure: 'partial', supportKr: 'partial', strengths: ['파생 UX', '주문 체결 인터페이스', '이벤트/보상 프로그램'], bestFor: '파생 중심 단기 트레이더' },
  { name: 'OKX', category: 'global', url: process.env.NEXT_PUBLIC_AFFILIATE_OKX_URL ?? '#', fee: '거래량/보유량 연동 수수료 체계', liquidity: 'high', reserveDisclosure: 'yes', supportKr: 'partial', strengths: ['넓은 마켓 커버리지', '고급 기능', '앱/웹 완성도'], bestFor: '다중 전략을 운용하는 사용자' },
  { name: 'Bitget', category: 'beginner', url: process.env.NEXT_PUBLIC_AFFILIATE_BITGET_URL ?? '#', fee: '초중급 친화적 수수료/프로모션', liquidity: 'mid', reserveDisclosure: 'partial', supportKr: 'good', strengths: ['카피트레이딩', '온보딩 난이도 낮음', '직관적 UI'], bestFor: '초중급 사용자 및 학습 단계 트레이더' },
]

const benchmarkSignals = [
  { title: 'CoinMarketCap 관점', detail: '거래량 단일 지표보다 유동성, 트래픽, 신뢰도(Confidence)를 결합해야 품질 비교 정확도가 올라갑니다.' },
  { title: 'CoinGecko 관점', detail: 'Trust Score는 유동성·보안·운영규모·준비금 공개 등 다요소를 반영합니다.' },
  { title: '투명성 관점', detail: 'PoR 공개 여부, 감사 이력, 사고 대응 공지력까지 포함해 위기 대응력을 확인해야 합니다.' },
]

const liquidityScoreMap = { 'very-high': 3, high: 2, mid: 1 }
const reserveScoreMap = { yes: 3, partial: 2, unknown: 1 }
const krSupportScoreMap = { good: 2, partial: 1 }

function liquidityBadge(level: ExchangeProfile['liquidity']) {
  return level === 'very-high' ? '매우 높음' : level === 'high' ? '높음' : '중간'
}

function reserveBadge(level: ExchangeProfile['reserveDisclosure']) {
  return level === 'yes' ? '공개/확인 가능' : level === 'partial' ? '부분 공개' : '확인 필요'
}

function categoryLabel(category: ExchangeCategory) {
  return category === 'global' ? '글로벌 종합형' : category === 'derivatives' ? '파생 특화형' : '입문 친화형'
}

export default function ExchangesPage() {
  const router = useRouter()
  const pathname = usePathname()
  const searchParams = useSearchParams()

  const initialCategory = (searchParams.get('category') as 'all' | ExchangeCategory) || 'all'
  const initialSort = (searchParams.get('sort') as SortKey) || 'recommended'
  const initialPor = searchParams.get('por') === '1'

  const [categoryFilter, setCategoryFilter] = useState<'all' | ExchangeCategory>(initialCategory)
  const [onlyTransparency, setOnlyTransparency] = useState(initialPor)
  const [sortKey, setSortKey] = useState<SortKey>(initialSort)
  const [compare, setCompare] = useState<string[]>([])

  const updateQuery = (next: { category?: 'all' | ExchangeCategory; sort?: SortKey; por?: boolean }) => {
    const params = new URLSearchParams(searchParams.toString())
    const category = next.category ?? categoryFilter
    const sort = next.sort ?? sortKey
    const por = next.por ?? onlyTransparency

    params.set('category', category)
    params.set('sort', sort)
    if (por) params.set('por', '1')
    else params.delete('por')

    router.replace(`${pathname}?${params.toString()}`)
  }

  const filtered = useMemo(() => {
    let list = exchanges.filter(item => (categoryFilter === 'all' ? true : item.category === categoryFilter))
    if (onlyTransparency) list = list.filter(item => item.reserveDisclosure === 'yes')

    const scored = list.map(item => ({
      ...item,
      score: liquidityScoreMap[item.liquidity] * 40 + reserveScoreMap[item.reserveDisclosure] * 35 + krSupportScoreMap[item.supportKr] * 25,
    }))

    scored.sort((a, b) => {
      if (sortKey === 'liquidity') return liquidityScoreMap[b.liquidity] - liquidityScoreMap[a.liquidity]
      if (sortKey === 'transparency') return reserveScoreMap[b.reserveDisclosure] - reserveScoreMap[a.reserveDisclosure]
      if (sortKey === 'kr-support') return krSupportScoreMap[b.supportKr] - krSupportScoreMap[a.supportKr]
      return b.score - a.score
    })

    return scored
  }, [categoryFilter, onlyTransparency, sortKey])

  const comparedItems = useMemo(() => exchanges.filter(item => compare.includes(item.name)), [compare])

  const toggleCompare = (name: string) => {
    setCompare(prev => {
      if (prev.includes(name)) return prev.filter(item => item !== name)
      if (prev.length >= 3) return prev
      return [...prev, name]
    })
  }

  return (
    <div className="space-y-8">
      <section className="rounded-2xl border border-[#30363d] bg-gradient-to-r from-[#161b22] to-[#101722] p-6">
        <p className="text-xs font-semibold tracking-wide text-yellow-300">EXCHANGE BENCHMARK</p>
        <h1 className="mt-1 text-2xl font-bold text-yellow-400">거래소 선택, 혜택보다 “체결 품질 + 투명성”이 먼저입니다</h1>
        <p className="mt-3 max-w-3xl text-gray-300">경쟁사 평가 프레임(CMC·CoinGecko)의 핵심을 반영해 Bitebi 비교 기준을 표준화했습니다.</p>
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

      <section className="rounded-xl border border-[#30363d] bg-[#161b22] p-4">
        <div className="flex flex-wrap items-center gap-2">
          {(['all', 'global', 'derivatives', 'beginner'] as const).map(category => (
            <button
              key={category}
              onClick={() => {
                setCategoryFilter(category)
                updateQuery({ category })
              }}
              className={`rounded-full px-3 py-1 text-xs ${categoryFilter === category ? 'bg-yellow-400 text-black' : 'bg-[#0f141a] text-gray-300'}`}
            >
              {category === 'all' ? '전체' : category === 'global' ? '글로벌' : category === 'derivatives' ? '파생' : '입문'}
            </button>
          ))}

          <button
            onClick={() => {
              const next = !onlyTransparency
              setOnlyTransparency(next)
              updateQuery({ por: next })
            }}
            className={`ml-2 rounded-full border px-3 py-1 text-xs ${onlyTransparency ? 'border-yellow-400 text-yellow-300' : 'border-[#30363d] text-gray-300'}`}
          >
            PoR 공개만 보기
          </button>

          <select
            value={sortKey}
            onChange={e => {
              const next = e.target.value as SortKey
              setSortKey(next)
              updateQuery({ sort: next })
            }}
            className="ml-auto rounded-md border border-[#30363d] bg-[#0f141a] px-2 py-1 text-xs text-gray-200"
          >
            <option value="recommended">추천순</option>
            <option value="liquidity">유동성순</option>
            <option value="transparency">투명성순</option>
            <option value="kr-support">한국어지원순</option>
          </select>
        </div>
      </section>

      {comparedItems.length > 0 && (
        <section className="rounded-xl border border-yellow-500/40 bg-yellow-500/10 p-4">
          <div className="mb-2 flex items-center justify-between">
            <h2 className="text-sm font-semibold text-yellow-300">선택 비교 ({comparedItems.length}/3)</h2>
            <button onClick={() => setCompare([])} className="text-xs text-yellow-200 underline">초기화</button>
          </div>
          <div className="grid gap-3 md:grid-cols-3">
            {comparedItems.map(item => (
              <div key={item.name} className="rounded-lg border border-[#30363d] bg-[#161b22] p-3 text-xs text-gray-200">
                <p className="font-semibold text-white">{item.name}</p>
                <p className="mt-1">유동성: {liquidityBadge(item.liquidity)}</p>
                <p>PoR: {reserveBadge(item.reserveDisclosure)}</p>
                <p>유형: {categoryLabel(item.category)}</p>
              </div>
            ))}
          </div>
        </section>
      )}

      <section className="space-y-4">
        <div className="flex items-end justify-between">
          <h2 className="text-xl font-semibold text-yellow-300">추천 거래소 비교</h2>
          <span className="text-xs text-gray-400">{filtered.length}개 결과</span>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          {filtered.map(exchange => (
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
                {exchange.strengths.map(item => <li key={item}>{item}</li>)}
              </ul>

              <div className="mt-4 flex flex-wrap gap-2">
                <button
                  onClick={() => toggleCompare(exchange.name)}
                  className={`rounded-lg border px-3 py-2 text-xs font-semibold ${compare.includes(exchange.name) ? 'border-yellow-400 text-yellow-300' : 'border-[#30363d] text-gray-300'}`}
                >
                  {compare.includes(exchange.name) ? '비교 해제' : '비교 추가'}
                </button>
                <a href={exchange.url} className="inline-block rounded-lg bg-yellow-400 px-3 py-2 text-sm font-semibold text-black">공식 페이지 보기</a>
              </div>
            </article>
          ))}
        </div>
      </section>
    </div>
  )
}
