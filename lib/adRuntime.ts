import { AD_CLIENT, AD_SCRIPT, type Unit } from './adsense'

let loader: Promise<void> | undefined
export function loadAds(): Promise<void> {
  return loader ??= new Promise((resolve, reject) => {
    const script = document.createElement('script')
    script.async = true
    script.crossOrigin = 'anonymous'
    script.src = AD_SCRIPT
    const timeout = setTimeout(() => reject(new Error('AdSense timeout')), 10000)
    script.onload = () => { clearTimeout(timeout); resolve() }
    script.onerror = () => { clearTimeout(timeout); reject(new Error('AdSense unavailable')) }
    document.head.appendChild(script)
  })
}

// Keep unrequested ins elements out of Google's global queue (including hidden columns).
export function observeSlot(host: HTMLElement, unit: Unit, requested: Set<string>,
  collapse: () => void, load = loadAds) {
  let active = true, near = false, loading = false, pushed = false
  let status: MutationObserver | undefined
  let timer: ReturnType<typeof setTimeout> | undefined
  const stop = () => {
    active = false
    visibility.disconnect()
    size.disconnect()
    status?.disconnect()
    clearTimeout(timer)
  }
  const fail = () => { if (active) { stop(); collapse() } }
  const eligible = () => active && near && host.isConnected && host.getBoundingClientRect().width > 0
  async function attempt() {
    if (loading || pushed || !eligible()) return
    loading = true
    try {
      await load()
      if (!eligible()) return
      if (requested.has(unit.id)) return fail()
      const ad = document.createElement('ins')
      ad.className = 'adsbygoogle'
      ad.style.display = 'block'
      Object.assign(ad.dataset, { adClient: AD_CLIENT, adSlot: unit.id, adFormat: unit.format, fullWidthResponsive: 'true' })
      host.appendChild(ad)
      visibility.disconnect()
      size.disconnect()
      status = new MutationObserver(() => {
        if (ad.dataset.adStatus === 'unfilled') fail()
        if (ad.dataset.adStatus === 'filled') stop()
      })
      status.observe(ad, { attributes: true, attributeFilter: ['data-ad-status'] })
      timer = setTimeout(() => {
        if (ad.dataset.adStatus === 'filled' || ad.querySelector('iframe')) stop()
        else fail()
      }, 30000)
      pushed = true
      requested.add(unit.id)
      const w = window as Window & { adsbygoogle?: unknown[] }
      ;(w.adsbygoogle ||= []).push({})
    } catch { fail() } finally { loading = false }
  }
  const visibility = new IntersectionObserver(([entry]) => {
    near = entry.isIntersecting
    void attempt()
  }, { rootMargin: '200px 0px' })
  const size = new ResizeObserver(() => { void attempt() })
  visibility.observe(host)
  size.observe(host)
  return () => { stop(); host.replaceChildren() }
}
