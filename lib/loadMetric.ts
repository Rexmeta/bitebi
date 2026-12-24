import { resolvePath, type MetricDefinition } from './metrics'
import { GET as stablecoins } from '@/app/api/stablecoins/route'
import { GET as defi } from '@/app/api/defi-stats/route'
import { GET as monetary } from '@/app/api/monetary/route'
import { GET as korea } from '@/app/api/korea/route'
import { GET as sentiment } from '@/app/api/fear-greed/route'
import { GET as derivatives } from '@/app/api/derivatives/route'
import { GET as etf } from '@/app/api/etf-flows/route'

// Resolve only registered providers, without routing a server request back through the public proxy.
const providers: Record<string,()=>Promise<Response>> = {
  '/api/stablecoins': stablecoins, '/api/defi-stats': defi, '/api/korea': korea,
  '/api/fear-greed': sentiment, '/api/derivatives': derivatives, '/api/etf-flows': etf,
  '/api/monetary': () => monetary(new Request('https://bitebi.com/api/monetary')),
}

export async function loadMetric(metric:MetricDefinition) {
  const response = await providers[metric.apiPath]()
  if (!response.ok) return null
  const upstream = await response.json()
  if (upstream.success === false) return null
  const root = upstream?.data ?? upstream
  const value = resolvePath(root, metric.selector)
  const current = ['derivatives','stablecoin-supply','btc-price','defi-tvl'].includes(metric.id) && !(value>0) ? null : value
  const historyArr = metric.historySelector !== undefined ? resolvePath(root, metric.historySelector) : null
  const valueKey = metric.historyValueKey || 'value'
  const dateKey = metric.historyDateKey || 'date'
  const history: { date: string; value: number }[] = Array.isArray(historyArr)
    ? historyArr.map((p: any) => ({
        date: typeof p[dateKey] === 'number'
          ? new Date(p[dateKey] * (p[dateKey] < 1e12 ? 1000 : 1)).toISOString().slice(0, 10)
          : String(p[dateKey] || ''),
        value: Number(p[valueKey] ?? NaN),
      })).filter((p) => p.date && Number.isFinite(p.value) && (metric.id!=='derivatives' || p.value>0)).sort((a,b)=>a.date.localeCompare(b.date))
    : []

  return {
    id: metric.id,
    title: metric.title,
    unit: metric.unit,
    current,
    history,
    source: metric.source,
    formula: metric.formula,
    estimated: Boolean(upstream.estimated || root?.estimated || root?.globalM2Estimated || metric.isProxy),
    stale: Boolean(upstream.stale),
    fetchedAt: new Date().toISOString(),
  }

}
