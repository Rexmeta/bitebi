import Link from 'next/link'

const PAYMENT_LINK_PRO = process.env.NEXT_PUBLIC_PAYMENT_LINK_PRO ?? '#'
const PAYMENT_LINK_PRO_PLUS = process.env.NEXT_PUBLIC_PAYMENT_LINK_PRO_PLUS ?? '#'

const plans = [
  { name: 'Free', price: '$0', target: '/alerts', desc: '기본 요약 알림' },
  { name: 'Pro', price: '$19/mo', target: PAYMENT_LINK_PRO, desc: '실시간 이벤트 알림' },
  { name: 'Pro Plus', price: '$49/mo', target: PAYMENT_LINK_PRO_PLUS, desc: '팀/고급 워치리스트' },
]

export default function ProPage() {
  return (
    <div className="space-y-8">
      <section className="rounded-2xl border border-[#30363d] bg-gradient-to-r from-[#161b22] to-[#121820] p-6">
        <h1 className="text-2xl font-bold text-yellow-400">Bitebi Pro — 정보가 아니라 의사결정 보조</h1>
        <p className="mt-3 max-w-3xl text-gray-300">시그널의 속도·정확도·커스터마이징 범위에 따라 플랜을 선택하세요.</p>
      </section>

      <section className="grid gap-4 md:grid-cols-3">
        {plans.map(plan => (
          <article key={plan.name} className="rounded-xl border border-[#30363d] bg-[#161b22] p-5">
            <h2 className="text-lg font-semibold text-white">{plan.name}</h2>
            <p className="mt-1 text-2xl font-bold text-yellow-300">{plan.price}</p>
            <p className="mt-2 text-sm text-gray-400">{plan.desc}</p>
            <a href={plan.target} className="mt-4 inline-block rounded-lg bg-yellow-400 px-4 py-2 text-sm font-semibold text-black">시작하기</a>
          </article>
        ))}
      </section>

      <section className="overflow-x-auto rounded-xl border border-[#30363d]">
        <table className="w-full text-sm">
          <thead className="bg-[#161b22]">
            <tr>
              <th className="p-3 text-left">기능</th>
              <th>Free</th>
              <th>Pro</th>
              <th>Pro Plus</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#30363d]">
            <tr><td className="p-3">알림 속도</td><td>일 1회</td><td>실시간</td><td>실시간</td></tr>
            <tr><td className="p-3">Impact Score 기준</td><td>고정</td><td>설정 가능</td><td>다중 규칙</td></tr>
            <tr><td className="p-3">Watchlist 알림</td><td>없음</td><td>10개</td><td>무제한</td></tr>
            <tr><td className="p-3">섹터 모니터링</td><td>Top 3</td><td>전체</td><td>전체+히스토리</td></tr>
            <tr><td className="p-3">팀 공유</td><td>없음</td><td>없음</td><td>지원</td></tr>
          </tbody>
        </table>
      </section>

      <div className="flex flex-wrap gap-3">
        <Link href="/alerts" className="rounded-lg border border-yellow-400 px-4 py-2 font-semibold text-yellow-300">무료 체험 동선으로 이동</Link>
        <a href="mailto:hello@bitebi.com" className="rounded-lg border border-[#30363d] px-4 py-2 font-semibold">B2B 도입 문의</a>
      </div>
    </div>
  )
}
