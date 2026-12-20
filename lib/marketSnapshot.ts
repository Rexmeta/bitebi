import { GET as getFearGreed } from '@/app/api/fear-greed/route'
import { GET as getEtfFlows } from '@/app/api/etf-flows/route'
import { GET as getKorea } from '@/app/api/korea/route'
import { GET as getMonetary } from '@/app/api/monetary/route'
import { GET as getStablecoins } from '@/app/api/stablecoins/route'

export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || 'https://bitebi.com').replace(/\/+$/, '')

export type Section<T = any> = { data: T | null; error: string | null }

const SECTION_TIMEOUT_MS = 8000

/**
 * Runs a sibling route handler in-process and reports failures explicitly.
 * Bounded by a timeout so a slow upstream cannot stall page rendering or builds.
 */
export async function loadSection<T = any>(name: string, run: () => Promise<Response>): Promise<Section<T>> {
  let timer: ReturnType<typeof setTimeout> | undefined
  try {
    const timeout = new Promise<never>((_, reject) => {
      timer = setTimeout(() => reject(new Error(`${name} timed out after ${SECTION_TIMEOUT_MS / 1000}s`)), SECTION_TIMEOUT_MS)
    })
    const res = await Promise.race([run(), timeout])
    if (!res.ok) return { data: null, error: `${name} responded with HTTP ${res.status}` }
    return { data: (await res.json()) as T, error: null }
  } catch (error) {
    return { data: null, error: error instanceof Error ? error.message : `${name} failed` }
  } finally {
    if (timer) clearTimeout(timer)
  }
}

export const loaders = {
  fearAndGreed: () => loadSection('fearAndGreed', () => getFearGreed()),
  etfFlows: () => loadSection('etfFlows', () => getEtfFlows()),
  koreaPulse: () => loadSection('koreaPulse', () => getKorea()),
  macroMonetary: () => loadSection('macroMonetary', () => getMonetary(new Request(`${SITE_URL}/api/monetary`))),
  stablecoins: () => loadSection('stablecoins', () => getStablecoins()),
}
