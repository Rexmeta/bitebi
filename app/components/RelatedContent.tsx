'use client'
import { trackEvent } from '@/lib/analytics'
import Link from 'next/link'

interface RelatedLink {
  href: string
  title: string
  description: string
  icon: string
}

interface RelatedContentProps {
  links: RelatedLink[]
}

const ALL_PAGES: RelatedLink[] = [
  { href: '/', title: '시장 진단', description: '공급과 가격이 같은 방향인지 확인', icon: '01' },
  { href: '/money-tracker', title: '자금 흐름', description: '체인별 변화와 과거 사례', icon: '02' },
  { href: '/money-tracker/korea', title: '한국 시장', description: '국내 가격 차이와 상승 종목 비율', icon: '03' },
  { href: '/money-tracker/compare', title: '지표 비교', description: '두 지표의 동행 여부 확인', icon: '04' },
  { href: '/stablecoins', title: '스테이블코인', description: '코인별 공급과 점유율', icon: '05' },
]

export default function RelatedContent({ links }: RelatedContentProps) {
  return (
    <div className="mt-8 bg-[#161b22] rounded-xl border border-[#2d333b] p-6">
      <h3 className="text-lg font-semibold text-teal-300 mb-4">이런 콘텐츠도 확인해보세요</h3>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
        {links.map((link) => (
          <Link
            key={link.href}
            href={link.href}
            onClick={() => trackEvent('related_open', {destination:link.href})}
            className="flex items-start gap-3 p-3 rounded-lg bg-[#0d1117] border border-[#2d333b] hover:border-yellow-400/50 transition-colors"
          >
            <span className="text-sm text-teal-300">{link.icon}</span>
            <div>
              <p className="text-sm font-medium text-white">{link.title}</p>
              <p className="text-xs text-gray-400 mt-0.5">{link.description}</p>
            </div>
          </Link>
        ))}
      </div>
    </div>
  )
}

export function getRelatedLinks(currentPath: string, extraLinks?: RelatedLink[]): RelatedLink[] {
  const filtered = ALL_PAGES.filter((page) => page.href !== currentPath)
  if (extraLinks) {
    const extraHrefs = new Set(extraLinks.map((l) => l.href))
    const remaining = filtered.filter((page) => !extraHrefs.has(page.href))
    return [...extraLinks.filter((l) => l.href !== currentPath), ...remaining].slice(0, 6)
  }
  return filtered.slice(0, 4)
}
