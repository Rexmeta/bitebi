import Link from 'next/link'
import { notFound } from 'next/navigation'
import { published, publicationMeta } from '@/lib/publications'
import PublicationNote from '@/app/components/PublicationNote'
import AdBanner from '@/app/components/AdBanner'

type Props = { params: Promise<{ term: string }> }
export async function generateMetadata({params}: Props) {
  return publicationMeta('glossaryTerms',(await params).term)
}
const CATEGORY_LABEL: Record<string, string> = {
  basic: '기초 개념',
  defi: 'DeFi',
  trading: '거래/투자',
  technical: '기술',
  regulation: '규제/법률',
}

export default async function Page({params}: Props) {
  const { term } = await params
  const rows = published('glossaryTerms')
  const index = rows.findIndex(row=>row.id===term)
  if(index < 0) notFound()
  const data = rows[index].data
  return (
    <div className="min-h-screen bg-gray-900 text-white">
      <div className="max-w-3xl mx-auto px-4 py-8">

        {/* 브레드크럼 */}
        <div className="flex items-center gap-2 text-sm text-gray-400 mb-4">
          <Link href="/" className="hover:text-yellow-400">홈</Link>
          <span>›</span>
          <Link href="/glossary" className="hover:text-yellow-400">용어 사전</Link>
          <span>›</span>
          <span className="text-white">{data.termKo}</span>
        </div>

        {/* 헤더 */}
        <div className="mb-8">
          <div className="flex items-center gap-3 mb-3 flex-wrap">
            <span className="bg-yellow-500/20 text-yellow-400 text-xs px-3 py-1 rounded-full">
              {CATEGORY_LABEL[data.category] ?? data.category}
            </span>
          </div>
          <h1 className="text-3xl md:text-4xl font-bold text-white mb-2">
            {data.termKo}
            <span className="text-gray-400 text-xl ml-3">({data.term})</span>
          </h1>
          <PublicationNote at={data.generatedAt} source="Bitebi 용어 사전 · AI 개념 해설" />
          <p className="text-gray-300 text-lg leading-relaxed bg-gray-800 rounded-xl p-4 mt-3">
            💡 {data.shortDefinition}
          </p>
        </div>

        {/* 인아티클 광고 */}
        <AdBanner ready={data.fullExplanation.trim().length + data.howItWorks.trim().length >= 180} />

        {/* 상세 설명 */}
        <div className="bg-gray-800 rounded-xl p-6 mb-6">
          <h2 className="text-lg font-bold text-yellow-400 mb-4">📖 상세 설명</h2>
          <p className="text-gray-300 leading-relaxed whitespace-pre-wrap">{data.fullExplanation}</p>
        </div>

        {/* 작동 원리 */}
        <div className="bg-gray-800 rounded-xl p-6 mb-6">
          <h2 className="text-lg font-bold text-blue-400 mb-4">⚙️ 어떻게 작동하나요?</h2>
          <p className="text-gray-300 leading-relaxed whitespace-pre-wrap">{data.howItWorks}</p>
        </div>

        {/* 실제 예시 */}
        {data.examples.length > 0 && (
          <div className="bg-gray-800 rounded-xl p-6 mb-6">
            <h2 className="text-lg font-bold text-green-400 mb-4">✅ 실제 사용 예시</h2>
            <ul className="space-y-3">
              {data.examples.map((ex, i) => (
                <li key={i} className="flex items-start gap-3">
                  <span className="bg-green-500/20 text-green-400 w-6 h-6 rounded-full flex items-center justify-center text-sm shrink-0 mt-0.5">
                    {i + 1}
                  </span>
                  <span className="text-gray-300">{ex}</span>
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* SEO 키워드 */}
        <div className="flex flex-wrap gap-2 mt-4 mb-6">
          {data.seoKeywords.map((kw) => (
            <span key={kw} className="bg-gray-700 text-gray-400 text-xs px-3 py-1 rounded-full">
              #{kw}
            </span>
          ))}
        </div>


      </div>
    </div>
  )
}
