import Link from 'next/link'
import { notFound } from 'next/navigation'
import { published, publicationMeta } from '@/lib/publications'
import PublicationNote from '@/app/components/PublicationNote'
import AdBanner from '@/app/components/AdBanner'

type Props = { params: Promise<{ keyword: string }> }
export async function generateMetadata({params}: Props) {
  return publicationMeta('topics',(await params).keyword)
}
export default async function Page({params}: Props) {
  const { keyword } = await params
  const rows = published('topics')
  const index = rows.findIndex(row=>row.id===keyword)
  if(index < 0) notFound()
  const article = rows[index].data
  return (
    <div className="min-h-screen bg-gray-900 text-white">
      <div className="max-w-3xl mx-auto px-4 py-8">

        {/* 브레드크럼 */}
        <div className="flex items-center gap-2 text-sm text-gray-400 mb-4">
          <Link href="/" className="hover:text-yellow-400">홈</Link>
          <span>›</span>
          <Link href="/topic" className="hover:text-yellow-400">토픽</Link>
          <span>›</span>
          <span className="text-white">{article.keywordKo}</span>
        </div>

        {/* 헤더 */}
        <div className="mb-8">
          <div className="flex items-center gap-2 mb-3 flex-wrap">
            <span className="bg-blue-500/20 text-blue-400 text-xs px-3 py-1 rounded-full">
              {article.keyword}
            </span>
          </div>
          <h1 className="text-2xl md:text-3xl font-bold text-white mb-3">{article.title}</h1>
          <PublicationNote at={article.generatedAt} source="Bitebi AI 해설 · 관련 뉴스 참고" />
        </div>

        {/* 도입부 */}
        <div className="bg-gray-800 rounded-xl p-6 mb-6 border-l-4 border-yellow-400">
          <p className="text-gray-200 text-lg leading-relaxed">{article.introduction}</p>
        </div>

        {/* 인아티클 광고 */}
        <AdBanner ready={article.mainContent.trim().length >= 250} />

        {/* 본문 */}
        <div className="bg-gray-800 rounded-xl p-6 mb-6">
          <p className="text-gray-300 leading-relaxed whitespace-pre-wrap text-base">{article.mainContent}</p>
        </div>

        {/* 결론 */}
        <div className="bg-gradient-to-br from-gray-800 to-gray-700 rounded-xl p-6 mb-6 border border-yellow-400/20">
          <h2 className="text-yellow-400 font-bold mb-3">🎯 핵심 포인트</h2>
          <p className="text-gray-300 leading-relaxed">{article.conclusion}</p>
        </div>

        {/* 관련 뉴스 */}
        {article.relatedNews.length > 0 && (
          <div className="bg-gray-800 rounded-xl p-6 mb-6">
            <h2 className="text-white font-bold mb-4">📰 관련 최신 뉴스</h2>
            <div className="space-y-3">
              {article.relatedNews.map((news, i) => (
                <a
                  key={i}
                  href={news.link}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="block p-3 bg-gray-700 rounded-lg hover:bg-gray-600 transition-colors"
                >
                  <p className="text-white text-sm font-medium mb-1">{news.title}</p>
                  <p className="text-gray-400 text-xs">{news.source}</p>
                </a>
              ))}
            </div>
          </div>
        )}

        {/* SEO 태그 */}
        <div className="flex flex-wrap gap-2 mb-4">
          {article.seoKeywords.map((kw) => (
            <span key={kw} className="bg-gray-700 text-gray-400 text-xs px-3 py-1 rounded-full">
              #{kw}
            </span>
          ))}
        </div>

      </div>
    </div>
  )
}
