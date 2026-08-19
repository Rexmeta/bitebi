'use client'

import { useEffect } from 'react'

/**
 * Initialize only visible AdSense slots with a real layout width.
 * Hidden responsive slots otherwise make AdSense throw and can break preview.
 */
export default function AdSenseInitializer() {
  useEffect(() => {
    let observer: ResizeObserver | undefined
    let retryTimer: ReturnType<typeof setTimeout> | undefined

    const initialize = () => {
      const ads = Array.from(document.querySelectorAll<HTMLElement>('.adsbygoogle'))
      const pending = ads.filter((ad) => {
        if (ad.dataset.btbInitialized === 'true') return false
        const rect = ad.getBoundingClientRect()
        return rect.width > 0 && rect.height >= 0
      })

      if (pending.length) {
        const queue = (window as Window & { adsbygoogle?: unknown[] }).adsbygoogle ||= []
        pending.forEach((ad) => {
          ad.dataset.btbInitialized = 'true'
          queue.push({})
        })
      }

      if (ads.some((ad) => ad.dataset.btbInitialized !== 'true')) {
        retryTimer = setTimeout(initialize, 250)
      }
    }

    initialize()
    observer = new ResizeObserver(initialize)
    document.querySelectorAll<HTMLElement>('.adsbygoogle').forEach((ad) => observer?.observe(ad))

    return () => {
      observer?.disconnect()
      if (retryTimer) clearTimeout(retryTimer)
    }
  }, [])

  return null
}