export const AD_CLIENT = 'ca-pub-9956651639047657'
export const AD_SCRIPT = `https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${AD_CLIENT}`

// Only responsive display units. No aliases for Multiplex, native, sticky or anchor formats.
const display = {
  horizontal: { id: '5844761425', format: 'horizontal', height: 90 },
  content: { id: '9632784159', format: 'auto', height: 280 },
} as const
export type Unit = typeof display[keyof typeof display]
export type Mode = 'off' | 'auto' | 'manual'

export function resolveMode(production: boolean, mode?: string, legacy?: string): Mode {
  if (!production) return 'off'
  if (!mode) return legacy === 'true' ? 'manual' : 'auto'
  return mode === 'manual' || mode === 'auto' ? mode : 'off'
}

export const adMode = resolveMode(process.env.NODE_ENV === 'production',
  process.env.NEXT_PUBLIC_AD_MODE, process.env.NEXT_PUBLIC_MANUAL_ADS)

export function placement(path: string, ready: boolean, mode: Mode,
  confirmed = process.env.NEXT_PUBLIC_AD_DISPLAY_SLOTS || '',
  holdout = process.env.NEXT_PUBLIC_AD_HOLDOUT_PATH): Unit | 'auto' | null {
  if (!ready || mode === 'off') return null
  const unit = path === '/money-tracker' ? display.horizontal :
    /^(?:\/|\/fear-greed|\/stablecoins(?:\/[^/]+)?|\/(?:coin|glossary|topic)\/[^/]+|\/daily-report\/\d{4}-\d{2}-\d{2})$/.test(path)
      ? display.content : null
  if (!unit) return null
  if (mode === 'auto') return 'auto'
  if (holdout === path) return null
  return confirmed.split(',').some(id => id.trim() === unit.id) ? unit : null
}
