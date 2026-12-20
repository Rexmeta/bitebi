type SlotType = 'exchange' | 'wallet' | 'chart'

const COPY: Record<SlotType, { badge: string; title: string; desc: string; cta: string }> = {
  exchange: {
    badge: '수수료 할인',
    title: '낮은 수수료, 높은 유동성으로 거래하세요',
    desc: '접속 지역에 맞는 글로벌 거래소의 수수료 할인 혜택을 확인하세요.',
    cta: '수수료 할인 받기 →',
  },
  wallet: {
    badge: '자기 보관',
    title: '고래처럼 자산을 안전하게 보관하세요',
    desc: '비트코인과 스테이블코인을 하드웨어 월렛에 오프라인으로 보관하세요.',
    cta: '하드웨어 월렛 보기 →',
  },
  chart: {
    badge: '프로 분석',
    title: '글로벌 M2와 지표를 차트로 백테스트하세요',
    desc: '유동성·ETF 자금 흐름·커스텀 지표를 전문 차트에 겹쳐 분석하세요.',
    cta: '프로 차트 열기 →',
  },
}

export default function AffiliateCta({ slot }: { slot: SlotType }) {
  const item = COPY[slot]

  return (
    <aside className="my-6 rounded-xl border border-[#30363d] bg-[#161b22] p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
      <div>
        <span className="inline-block text-xs font-semibold tracking-wider text-emerald-400 mb-1">
          {item.badge} · 제휴 링크
        </span>
        <h3 className="text-base font-bold text-white">{item.title}</h3>
        <p className="text-sm text-gray-400 mt-0.5">{item.desc}</p>
        <p className="text-[11px] text-gray-500 mt-1">
          이 링크를 통해 가입·구매하시면 Bitebi가 수수료를 받을 수 있으며, 이용자 비용은 달라지지 않습니다.
        </p>
      </div>
      {/* Plain anchor: /go/ is a redirect route handler, not a page, so prefetching must be avoided. */}
      <a
        href={`/go/${slot}`}
        target="_blank"
        rel="noopener noreferrer sponsored nofollow"
        className="shrink-0 inline-flex items-center justify-center rounded-lg bg-emerald-500 px-4 py-2.5 text-sm font-semibold text-zinc-950 hover:bg-emerald-400 transition-colors"
      >
        {item.cta}
      </a>
    </aside>
  )
}
