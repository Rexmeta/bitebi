type Signal = {
  title: string
  impactScore: number
  direction: 'bullish' | 'bearish'
  timeSensitivity: 'low' | 'medium' | 'high'
  relatedCoins: string[]
  actionNote: string
}

const sampleSignals: Signal[] = [
  { title: 'BTC 거래소 유입 급증', impactScore: 86, direction: 'bearish', timeSensitivity: 'high', relatedCoins: ['BTC'], actionNote: '단기 매도 압력 가능성을 관찰하세요. 투자 조언이 아닙니다.' },
  { title: 'ETH 고래 지갑 누적 매수', impactScore: 79, direction: 'bullish', timeSensitivity: 'medium', relatedCoins: ['ETH'], actionNote: '지속 매수 여부를 거래량과 함께 확인하세요.' },
  { title: 'USDC 디페깅 리스크 확대', impactScore: 84, direction: 'bearish', timeSensitivity: 'high', relatedCoins: ['USDC', 'BTC'], actionNote: '스테이블코인 괴리율을 함께 모니터링하세요.' },
  { title: 'AI 섹터 온체인 활성도 상승', impactScore: 72, direction: 'bullish', timeSensitivity: 'medium', relatedCoins: ['FET', 'TAO'], actionNote: '섹터 과열 여부를 점검하세요.' },
  { title: '거래소 순유출 전환', impactScore: 68, direction: 'bullish', timeSensitivity: 'low', relatedCoins: ['BTC', 'ETH'], actionNote: '중기 수급 개선 가능성을 체크하세요.' },
]

const metrics = ['AI Event Score', 'Whale Movement', 'Exchange Flow', 'Stablecoin Depeg Risk', 'Sector Strength']

export default function SignalsPage() {
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-yellow-400">Bitebi Monitor Signals</h1>

      <div className="grid gap-4 md:grid-cols-2">
        {metrics.map(item => (
          <div key={item} className="rounded-xl border border-[#30363d] bg-[#161b22] p-4">
            <h2 className="font-semibold">{item}</h2>
          </div>
        ))}
      </div>

      <section className="space-y-3">
        {sampleSignals.map(signal => (
          <div key={signal.title} className="rounded-lg border border-[#30363d] bg-[#161b22] p-4">
            <div className="flex items-center justify-between">
              <h3 className="font-semibold">{signal.title}</h3>
              <span className="font-semibold text-yellow-300">{signal.impactScore}</span>
            </div>
            <p className="mt-1 text-xs text-gray-400">
              {signal.direction} · {signal.timeSensitivity} · {signal.relatedCoins.join(', ')}
            </p>
            <p className="mt-2 text-sm text-gray-300">{signal.actionNote}</p>
          </div>
        ))}
      </section>
    </div>
  )
}
