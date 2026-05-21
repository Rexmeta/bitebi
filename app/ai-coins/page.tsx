import Link from 'next/link'

const aiThemes = [
  { label: 'Compute', desc: 'GPU/연산 리소스 수요와 공급을 연결하는 프로젝트' },
  { label: 'Data', desc: '학습/추론 데이터 제공 및 검증 네트워크' },
  { label: 'Agent', desc: '에이전트 자동화·거래 실행·온체인 상호작용 계층' },
]

export default function AiCoinsPage() {
  return (
    <div className="space-y-8">
      <section className="rounded-2xl border border-[#30363d] bg-gradient-to-r from-[#161b22] to-[#101722] p-6">
        <h1 className="text-2xl font-bold text-yellow-400">AI 코인, 테마가 아니라 데이터로 추적하세요</h1>
        <p className="mt-3 text-gray-300">AI 섹터는 뉴스 민감도가 높아 급등락이 잦습니다. 그래서 “서사”보다 “신호” 기반 모니터링이 중요합니다.</p>
      </section>

      <section className="grid gap-4 md:grid-cols-3">
        {aiThemes.map(theme => (
          <article key={theme.label} className="rounded-xl border border-[#30363d] bg-[#161b22] p-5">
            <h2 className="font-semibold text-yellow-300">{theme.label}</h2>
            <p className="mt-2 text-sm text-gray-300">{theme.desc}</p>
          </article>
        ))}
      </section>

      <section className="rounded-xl border border-[#30363d] bg-[#161b22] p-5">
        <h2 className="mb-2 font-semibold text-white">모니터링 핵심 지표</h2>
        <ul className="list-inside list-disc space-y-1 text-sm text-gray-300">
          <li>섹터 강도 변화율 (24h/7d)</li>
          <li>상위 종목 체결 강도 및 거래대금</li>
          <li>관련 뉴스 Impact Score 분포</li>
          <li>BTC/ETH 대비 상대강도</li>
        </ul>
      </section>

      <div className="flex flex-wrap gap-3">
        <Link href="/signals" className="rounded-lg bg-yellow-400 px-4 py-2 font-semibold text-black">AI 시그널 보기</Link>
        <Link href="/alerts" className="rounded-lg border border-yellow-400 px-4 py-2 font-semibold text-yellow-300">AI 알림 받기</Link>
      </div>
    </div>
  )
}
