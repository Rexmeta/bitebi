import Link from 'next/link'

export default function AiCoinsPage() {
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-yellow-400">AI 코인 모니터링 가이드</h1>
      <p className="text-gray-300">AI 코인은 AI 인프라·데이터·에이전트 수요와 연결된 크립토 프로젝트군을 의미합니다.</p>
      <p className="text-gray-300">AI 섹터는 이벤트 민감도가 높아 신호 기반 점검이 중요합니다.</p>

      <div className="rounded-xl border border-[#30363d] bg-[#161b22] p-5">
        <h2 className="mb-2 font-semibold">섹터 강도 예시</h2>
        <ul className="list-inside list-disc text-gray-300">
          <li>AI 섹터: 78/100</li>
          <li>RWA 섹터: 64/100</li>
          <li>DePIN 섹터: 59/100</li>
        </ul>
      </div>

      <div className="flex gap-3">
        <Link href="/signals" className="rounded-lg bg-yellow-400 px-4 py-2 font-semibold text-black">AI 신호 보기</Link>
        <Link href="/alerts" className="rounded-lg border border-yellow-400 px-4 py-2 font-semibold text-yellow-300">알림 받기</Link>
      </div>
    </div>
  )
}
