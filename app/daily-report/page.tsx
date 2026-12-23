import { published, koreaTime } from '@/lib/publications'
import PublicationList from '@/app/components/PublicationList'

export const metadata = { title:'암호화폐 일일 시장 리포트', description:'한국 시간 09시·21시 생성 예약 · 검사를 통과해 발행한 AI 분석만 표시합니다.', alternates:{canonical:'https://bitebi.com/daily-report'} }

export default function Page() {
  const items = published('dailyReports').map(({href,title,data})=>({
    href,title,date:koreaTime(data.generatedAt),description:data.summary,
  }))
  return <section className="max-w-4xl mx-auto py-6">
    <h1 className="text-2xl font-bold text-yellow-400">암호화폐 일일 시장 리포트</h1>
    <p className="text-gray-400 my-4">한국 시간 09시·21시 생성 예약 · 검사를 통과해 발행한 AI 분석만 표시합니다.</p>
    <PublicationList items={items} filterable={false} />
  </section>
}
