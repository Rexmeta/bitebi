'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { focusFonts } from './focusFonts'
import styles from './FocusNav.module.css'

const items = [
  { href: '/', label: '시장 진단', icon: 'M3 17h18M12 17V6M6 17v-4M18 17v-4M9 9l3-3 3 3' },
  { href: '/money-tracker', label: '자금 흐름', icon: 'M3 8h15M14 4l4 4-4 4M21 16H6M10 12l-4 4 4 4' },
  { href: '/money-tracker/korea', label: '한국 시장', icon: 'M4 4v16M4 7h12v5H4M20 4v16M9 16h11' },
  { href: '/money-tracker/compare', label: '지표 비교', icon: 'M3 6l6 8 5-5 7 9M3 18l6-5 5 2 7-10' },
  { href: '/stablecoins', label: '스테이블코인', icon: 'M12 4a8 8 0 1 0 0 16 8 8 0 0 0 0-16M8 10h8M8 14h8' },
]

const matches = (path: string, href: string) => path === href || (href !== '/' && path.startsWith(`${href}/`))

export default function FocusNav() {
  const path = usePathname() ?? ''
  // The longest match wins, so a Korea page never also marks its parent.
  const active = items
    .filter(item => matches(path, item.href))
    .sort((a, b) => b.href.length - a.href.length)[0]?.href

  return (
    <div className={`${focusFonts} ${styles.root}`}>
      <header className={styles.header}>
        <div className={styles.inner}>
          <Link href="/" className={styles.brand} aria-label="Bitebi 홈">
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M3 4v16M8 4v7M13 4v11M18 4v7" />
              <path className={styles.needle} d="M21 4v16" />
            </svg>
            Bitebi
          </Link>
          <nav aria-label="주요 메뉴" className={styles.desktop}>
            {items.map(item => (
              <Link key={item.href} href={item.href} aria-current={active === item.href ? 'page' : undefined}>
                {item.label}
              </Link>
            ))}
          </nav>
        </div>
      </header>
      <nav aria-label="하단 주요 메뉴" className={styles.mobile}>
        {items.map(item => (
          <Link key={item.href} href={item.href} aria-current={active === item.href ? 'page' : undefined}>
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d={item.icon} /></svg>
            <span>{item.label}</span>
          </Link>
        ))}
      </nav>
    </div>
  )
}
