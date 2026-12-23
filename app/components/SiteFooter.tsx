import PrivacySettings from './PrivacySettings'
import Link from 'next/link'

const links = [
  { href: '/about', label: '서비스 소개' },
  { href: '/privacy', label: '개인정보처리방침' },
  { href: '/terms', label: '이용약관·면책' },
  { href: '/contact', label: '문의' },
]

export default function SiteFooter() {
  return (
    <footer className="border-t border-[#30363d] bg-[#161b22] pb-20 md:pb-8">
      <div className="max-w-7xl mx-auto px-4 py-6 text-xs text-gray-400">
        <nav aria-label="사이트 정보" className="flex flex-wrap gap-x-5 gap-y-2 mb-3">
          {links.map((l) => (
            <Link key={l.href} href={l.href} className="hover:text-yellow-400">{l.label}</Link>
          ))}
          <PrivacySettings />
        </nav>
        <p className="mb-1">Bitebi는 암호화폐 시장 정보를 제공하는 정보 서비스이며 투자 자문이 아닙니다. 모든 투자 판단과 손익은 이용자 본인에게 있습니다.</p>
        <p>© {new Date().getFullYear()} Bitebi. 일부 지표는 추정치이며 AI 작성 글에는 오류가 있을 수 있습니다. Google 광고와 제휴 링크를 통해 수익을 얻을 수 있습니다.</p>
      </div>
    </footer>
  )
}
