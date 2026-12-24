import { notFound } from 'next/navigation'
import { getMetric } from '@/lib/metrics'
import { loadMetric } from '@/lib/loadMetric'
import MetricChart from '@/app/money-tracker/[metric]/MetricChart'

// Render at request-time so we don't self-fetch our own /api routes during
// `next build` (no server is listening then).
export const metadata = { robots: { index:false, follow:false } }
export const dynamic = 'force-dynamic'

export default async function EmbedPage({ params }: { params: Promise<{ metric: string }> }) {
  const { metric } = await params
  const m = getMetric(metric)
  if (!m) notFound()
  const data = await loadMetric(m).catch(()=>null)
  const history = data?.history || []
  const current = data?.current

  return (
    <div className="bg-[#0d1117] text-white p-3 min-h-screen">
      <div className="flex items-baseline justify-between mb-2">
        <div>
          <div className="text-xs text-gray-400">{m.shortTitle}</div>
          <div className="text-lg font-bold">
            {typeof current === 'number' ? current.toLocaleString(undefined, { maximumFractionDigits: 4 }) : String(current ?? '-')}
          </div>
        </div>
        <a
          href={`/money-tracker/${m.id}`}
          target="_blank"
          rel="noreferrer"
          className="text-[10px] text-gray-400 hover:text-white"
        >
          bitebi.com
        </a>
      </div>
      <div className="h-[240px]">
        <MetricChart history={history} unit={m.unit} />
      </div>
    </div>
  )
}
