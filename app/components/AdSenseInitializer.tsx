'use client'

import { createContext, useMemo, type ReactNode } from 'react'
import { usePathname } from 'next/navigation'

// Reset only on navigation, never on a filter change or market data refresh.
export const AdView = createContext<{ path: string; requested: Set<string> } | null>(null)

export default function AdSenseInitializer({ children }: { children: ReactNode }) {
  const path = usePathname()
  const view = useMemo(() => ({ path, requested: new Set<string>() }), [path])
  return <AdView.Provider value={view}>{children}</AdView.Provider>
}
