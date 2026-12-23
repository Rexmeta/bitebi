import { published, koreaTime } from '@/lib/publications'
import PublicationList from '@/app/components/PublicationList'

export const metadata = { title:'암호화폐 용어 사전', description:'개념과 작동 원리를 실제 예시와 함께 살펴보세요.', alternates:{canonical:'https://bitebi.com/glossary'} }

export default function Page() {
  const items = published('glossaryTerms').map(({href,title,data})=>({
    href,title,date:koreaTime(data.generatedAt),description:data.shortDefinition,category:({basic:'기초 개념',defi:'DeFi',trading:'거래/투자',technical:'기술',regulation:'규제/법률'})[data.category],
  }))
  return <section className="max-w-4xl mx-auto py-6">
    <h1 className="text-2xl font-bold text-yellow-400">암호화폐 용어 사전</h1>
    <p className="text-gray-400 my-4">개념과 작동 원리를 실제 예시와 함께 살펴보세요.</p>
    <PublicationList items={items} filterable={true} />
  </section>
}
