import { published, koreaTime } from '@/lib/publications'
import PublicationList from '@/app/components/PublicationList'

export const metadata = { title:'암호화폐 토픽 분석', description:'주제별 배경과 시장에 미치는 영향을 살펴보세요.', alternates:{canonical:'https://bitebi.com/topic'} }

export default function Page() {
  const items = published('topics').map(({href,title,data})=>({
    href,title,date:koreaTime(data.generatedAt),description:data.introduction,
  }))
  return <section className="max-w-4xl mx-auto py-6">
    <h1 className="text-2xl font-bold text-yellow-400">암호화폐 토픽 분석</h1>
    <p className="text-gray-400 my-4">주제별 배경과 시장에 미치는 영향을 살펴보세요.</p>
    <PublicationList items={items} filterable={false} />
  </section>
}
