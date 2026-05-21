import Link from 'next/link'

const PAYMENT_LINK_PRO = process.env.NEXT_PUBLIC_PAYMENT_LINK_PRO ?? '#'
const PAYMENT_LINK_PRO_PLUS = process.env.NEXT_PUBLIC_PAYMENT_LINK_PRO_PLUS ?? '#'

export default function ProPage() {
  return (
    <div className="space-y-8">
      <h1 className="text-2xl font-bold text-yellow-400">Bitebi Pro 요금제</h1>

      <div className="overflow-x-auto rounded-xl border border-[#30363d]">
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
            <tr><td className="p-3">뉴스 요약</td><td>제한</td><td>전체</td><td>전체</td></tr>
            <tr><td className="p-3">AI 이벤트 스코어</td><td>일부</td><td>전체</td><td>전체</td></tr>
            <tr><td className="p-3">고래 이동 알림</td><td>요약</td><td>상세</td><td>상세</td></tr>
            <tr><td className="p-3">Telegram 알림</td><td>일 1회</td><td>실시간</td><td>실시간 + 조건식</td></tr>
            <tr><td className="p-3">섹터 모니터</td><td>Top 3</td><td>전체</td><td>전체</td></tr>
            <tr><td className="p-3">주간 리포트</td><td>없음</td><td>포함</td><td>포함</td></tr>
            <tr><td className="p-3">광고 제거</td><td>없음</td><td>포함</td><td>포함</td></tr>
          </tbody>
        </table>
      </div>

      <div className="flex flex-wrap gap-3">
        <a href={PAYMENT_LINK_PRO} className="rounded-lg bg-yellow-400 px-4 py-2 font-semibold text-black">Pro 시작하기</a>
        <a href={PAYMENT_LINK_PRO_PLUS} className="rounded-lg bg-yellow-400 px-4 py-2 font-semibold text-black">Pro Plus 시작하기</a>
        <Link href="/alerts" className="rounded-lg border border-yellow-400 px-4 py-2 font-semibold text-yellow-300">Telegram 알림 먼저 받기</Link>
        <a href="mailto:hello@bitebi.com" className="rounded-lg border border-[#30363d] px-4 py-2 font-semibold">B2B 문의하기</a>
      </div>
    </div>
  )
}
