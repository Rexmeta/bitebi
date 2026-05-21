import Link from 'next/link'

type Signal = {
  title: string
  impactScore: number
  direction: 'bullish' | 'bearish'
  timeSensitivity: 'low' | 'medium' | 'high'
  relatedCoins: string[]
  trigger: string
  interpretation: string
  actionNote: string
}

const monitorMetrics = [
  { name: 'AI Event Score', desc: '뉴스/온체인/파생 이벤트를 0~100으로 스코어링' },
  { name: 'Whale Movement', desc: '대규모 지갑 이동과 거래소 입출금 변화 추적' },
  { name: 'Exchange Flow', desc: '거래소 순유입/순유출 추세를 단기 리스크로 해석' },
  { name: 'Stablecoin Depeg Risk', desc: '괴리율 및 유동성 변화로 디페깅 위험 조기 감지' },
  { name: 'Sector Strength', desc: 'AI/RWA/DePIN 등 섹터별 강도와 로테이션 감지' },
]

const sampleSignals: Signal[] = [
  {
    title: 'BTC 거래소 유입 급증',
    impactScore: 86,
    direction: 'bearish',
    timeSensitivity: 'high',
    relatedCoins: ['BTC'],
    trigger: '최근 3시간 CEX 순유입 +2.1σ',
    interpretation: '단기 매도 대기 물량 증가 가능성',
    actionNote: '레버리지 노출 비중을 점검하세요. 투자 조언이 아닙니다.',
  },
  {
    title: 'ETH 고래 지갑 누적 매수',
    impactScore: 79,
    direction: 'bullish',
    timeSensitivity: 'medium',
    relatedCoins: ['ETH'],
    trigger: '상위 지갑 24h 순매수 +4.8%',
    interpretation: '중기 수급 개선 신호 가능성',
    actionNote: '현물/파생 괴리와 동행 여부를 확인하세요.',
  },
  {
    title: 'USDC 디페깅 리스크 확대',
    impactScore: 84,
    direction: 'bearish',
    timeSensitivity: 'high',
    relatedCoins: ['USDC', 'BTC'],
    trigger: '괴리율 0.995 하회 + 유동성 감소',
    interpretation: '리스크 오프 심리 확산 가능성',
    actionNote: '스테이블코인 분산과 거래소 익스포저를 점검하세요.',
  },
]

function badgeClass(direction: Signal['direction']) {
  return direction === 'bullish'
    ? 'border-emerald-500/30 bg-emerald-500/15 text-emerald-300'
    : 'border-rose-500/30 bg-rose-500/15 text-rose-300'
}

export default function SignalsPage() {
  return (
    <div className="space-y-8">
      <section className="rounded-2xl border border-[#30363d] bg-gradient-to-r from-[#161b22] to-[#11161c] p-6">
        <p className="mb-2 text-xs font-semibold tracking-wide text-yellow-300">BITEBI MONITOR</p>
        <h1 className="text-2xl font-bold text-yellow-400">시장 이벤트를 신호로 바꾸는 실전 모니터</h1>
        <p className="mt-3 max-w-3xl text-gray-300">
          단순 뉴스 나열이 아니라, 가격 영향 가능성을 정량화한 신호를 제공합니다. 언제, 왜, 어떤 코인에 영향이 생기는지 빠르게 파악할 수 있습니다.
        </p>
        <div className="mt-4 flex flex-wrap gap-3">
          <Link href="/alerts" className="rounded-lg bg-yellow-400 px-4 py-2 text-sm font-semibold text-black">실시간 알림 받기</Link>
          <Link href="/pro" className="rounded-lg border border-yellow-400 px-4 py-2 text-sm font-semibold text-yellow-300">Pro 기능 보기</Link>
        </div>
      </section>

      <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {monitorMetrics.map(metric => (
          <article key={metric.name} className="rounded-xl border border-[#30363d] bg-[#161b22] p-4">
            <h2 className="font-semibold text-white">{metric.name}</h2>
            <p className="mt-2 text-sm text-gray-300">{metric.desc}</p>
          </article>
        ))}
      </section>

      <section className="space-y-3">
        <div className="flex items-end justify-between">
          <h2 className="text-xl font-semibold text-yellow-300">샘플 시그널</h2>
          <span className="text-xs text-gray-400">예시 데이터 (MVP)</span>
        </div>
        {sampleSignals.map(signal => (
          <article key={signal.title} className="rounded-xl border border-[#30363d] bg-[#161b22] p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="font-semibold text-white">{signal.title}</h3>
              <span className={`rounded-full border px-2 py-1 text-xs font-semibold ${badgeClass(signal.direction)}`}>
                {signal.direction.toUpperCase()} · {signal.impactScore}
              </span>
            </div>
            <p className="mt-2 text-xs text-gray-400">
              민감도: {signal.timeSensitivity} · 관련 코인: {signal.relatedCoins.join(', ')}
            </p>
            <ul className="mt-3 space-y-1 text-sm text-gray-300">
              <li>• 트리거: {signal.trigger}</li>
              <li>• 해석: {signal.interpretation}</li>
              <li>• 체크포인트: {signal.actionNote}</li>
            </ul>
          </article>
        ))}
      </section>
    </div>
  )
}
