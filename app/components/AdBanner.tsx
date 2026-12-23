'use client'

import { useContext, useEffect, useRef, useState } from 'react'
import { AdView } from './AdSenseInitializer'
import { adMode, placement, type Unit } from '../../lib/adsense'
import { loadAds, observeSlot } from '../../lib/adRuntime'

export default function AdBanner({ ready }: { ready: boolean }) {
  const view = useContext(AdView)
  const unit = view && placement(view.path, ready, adMode)
  useEffect(() => {
    if (unit === 'auto') void loadAds().catch(() => console.warn('AdSense unavailable'))
  }, [unit])
  if (!view || !unit || unit === 'auto') return null
  return <Display key={view.path} unit={unit} requested={view.requested} />
}

function Display({ unit, requested }: { unit: Unit; requested: Set<string> }) {
  const ref = useRef<HTMLDivElement>(null)
  const [hidden, setHidden] = useState(() => requested.has(unit.id))
  useEffect(() => {
    if (!ref.current || hidden) return
    if (!window.IntersectionObserver || !window.ResizeObserver) { setHidden(true); return }
    return observeSlot(ref.current, unit, requested, () => setHidden(true))
  }, [unit, requested, hidden])
  if (hidden) return null
  return (
    <aside aria-label="광고" className="my-6 w-full min-w-0 text-center">
      <p className="mb-1 text-xs text-gray-400">광고</p>
      <div ref={ref} style={{ minHeight: unit.height }} />
    </aside>
  )
}
