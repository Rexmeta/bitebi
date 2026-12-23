import { SITE_URL, loaders } from '@/lib/marketSnapshot'
import { FaqJsonLd, DatasetJsonLd } from './JsonLd'

type Row = { label: string; value: string; note?: string }
type Faq = { q: string; a: string }

const fmtUsd = (n: number | null | undefined) => {
  if (typeof n !== 'number' || !isFinite(n)) return 'Unavailable'
  if (n >= 1e12) return `$${(n / 1e12).toFixed(2)}T`
  if (n >= 1e9) return `$${(n / 1e9).toFixed(2)}B`
  if (n >= 1e6) return `$${(n / 1e6).toFixed(1)}M`
  return `$${n.toLocaleString('en-US')}`
}
const fmtPct = (n: number | null | undefined) =>
  typeof n === 'number' && isFinite(n) ? `${n >= 0 ? '+' : ''}${n.toFixed(2)}%` : 'Unavailable'

async function moneyTrackerContent() {
  const [fg, etf, korea, monetary] = await Promise.all([
    loaders.fearAndGreed(), loaders.etfFlows(), loaders.koreaPulse(), loaders.macroMonetary(),
  ])
  const fgLatest = fg.data?.data?.[0]
  const m = monetary.data?.data
  const kimchi = korea.data?.data?.kimchiPremium?.value
  const btcEtf = etf.data?.data?.btc
  const globalM2 = m?.globalM2 as number | undefined

  const rows: Row[] = [
    { label: 'Global M2 money supply', value: fmtUsd(globalM2), note: m?.globalM2Estimated ? 'estimated' : undefined },
    { label: 'US M2', value: fmtUsd(m?.usM2) },
    { label: 'Fear & Greed Index', value: fgLatest ? `${fgLatest.value} (${fgLatest.value_classification})` : 'Unavailable' },
    { label: 'Kimchi Premium (BTC)', value: fmtPct(kimchi) },
    {
      label: 'BTC spot ETF latest net flow',
      value: btcEtf?.status === 'real' ? fmtUsd(btcEtf.latestNetInflow) : 'Unavailable',
    },
  ]
  const tldr = [
    `Global M2 liquidity is ${fmtUsd(globalM2)}${m?.globalM2Estimated ? ' (partly estimated)' : ''}, the macro backdrop Bitebi compares against Bitcoin.`,
    `Crypto sentiment reads ${fgLatest ? `${fgLatest.value}/100 (${fgLatest.value_classification})` : 'unavailable right now'}; the Korea BTC premium is ${fmtPct(kimchi)}.`,
    'Cached observations have different reporting periods. Estimates are marked; unavailable observations are omitted from comparisons.',
  ]
  const faqs: Faq[] = [
    { q: 'What is global M2 and why does it matter for crypto?', a: 'M2 is a broad measure of money supply. Bitebi sums major-economy M2 into one global liquidity line, because expanding liquidity has historically coincided with stronger risk-asset and Bitcoin performance.' },
    { q: 'What is the Kimchi Premium?', a: 'It is the percentage gap between the Bitcoin price on Korean exchanges (KRW) and the global USD price, converted at the current exchange rate. A positive value means Korean prices are higher.' },
    { q: 'How often is the data updated?', a: 'Server data is cached for about five minutes. Each value falls back to Unavailable instead of a guessed number when its source cannot be reached.' },
  ]
  const errors = [fg, etf, korea, monetary].map((s) => s.error).filter(Boolean) as string[]
  return {
    heading: 'AI Summary: Global Liquidity & Crypto Market',
    path: '/money-tracker',
    dataset: { name: 'Bitebi global liquidity and crypto market indicators', description: 'Global M2 money supply, Fear & Greed Index, Kimchi Premium, and spot ETF flows.' },
    rows, tldr, faqs, errors,
  }
}

async function stablecoinContent() {
  const sc = await loaders.stablecoins()
  const d = sc.data
  const coins: any[] = d?.stablecoins ?? []
  const rows: Row[] = [
    { label: 'Total stablecoin supply', value: fmtUsd(d?.totalSupply) },
    ...coins.slice(0, 5).map((c) => ({
      label: `${c.symbol} circulating supply`,
      value: fmtUsd(c.circulating_supply),
      note: `${typeof c.dominance === 'number' ? c.dominance.toFixed(1) : '?'}% share, 7d ${fmtPct(c.change_7d)}`,
    })),
  ]
  const top = coins[0]
  const tldr = [
    `Total stablecoin supply is ${fmtUsd(d?.totalSupply)}${d?.source ? ` (source: ${d.source})` : ''}.`,
    top ? `${top.symbol} leads with ${fmtUsd(top.circulating_supply)}, a ${typeof top.dominance === 'number' ? top.dominance.toFixed(1) : '?'}% share.` : 'Per-coin supply is unavailable right now.',
    'Stablecoin supply is a proxy for "dry powder" waiting to enter crypto markets.',
  ]
  const faqs: Faq[] = [
    { q: 'What is stablecoin dry powder?', a: 'It is stablecoin supply held on the sidelines that can be converted into crypto. Rising supply often signals new capital entering the market.' },
    { q: 'Which stablecoin is the largest?', a: top ? `${top.name} (${top.symbol}) currently has the largest circulating supply at ${fmtUsd(top.circulating_supply)}.` : 'Ranking data is currently unavailable.' },
    { q: 'Where does the data come from?', a: 'Supply data comes from DefiLlama, with CoinGecko as a fallback. A last-updated time is shown when the source reports one.' },
  ]
  return {
    heading: 'AI Summary: Stablecoin Supply',
    path: '/stablecoins',
    dataset: { name: 'Bitebi stablecoin supply dataset', description: 'Circulating supply, market share, and 7/30-day change of major USD stablecoins.' },
    rows, tldr, faqs, errors: sc.error ? [sc.error] : [],
  }
}

export default async function AiSummary({ variant }: { variant: 'money-tracker' | 'stablecoins' }) {
  const c = variant === 'money-tracker' ? await moneyTrackerContent() : await stablecoinContent()

  return (
    <section lang="en" aria-label={c.heading} className="max-w-[1400px] mx-auto px-4 md:px-6 pb-8">
      <div className="rounded-xl border border-[#30363d] bg-[#161b22] p-5">
        <h2 className="text-lg font-bold text-yellow-400 mb-3">{c.heading}</h2>
        <ul className="list-disc pl-5 space-y-1 text-sm text-gray-300 mb-4">
          {c.tldr.map((line) => <li key={line}>{line}</li>)}
        </ul>
        <div className="overflow-x-auto mb-4">
          <table className="w-full text-sm text-left">
            <thead className="text-gray-400 border-b border-[#30363d]">
              <tr><th className="py-2 pr-4 font-medium">Metric</th><th className="py-2 pr-4 font-medium">Value</th><th className="py-2 font-medium">Note</th></tr>
            </thead>
            <tbody className="text-gray-200">
              {c.rows.map((r) => (
                <tr key={r.label} className="border-b border-[#30363d]/50">
                  <td className="py-2 pr-4">{r.label}</td><td className="py-2 pr-4 font-mono">{r.value}</td><td className="py-2 text-gray-400">{r.note ?? ''}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {c.errors.length > 0 && (
          <p className="text-xs text-amber-400 mb-3">Some data sources failed to load: {c.errors.join('; ')}</p>
        )}
        <h3 className="text-sm font-semibold text-white mb-2">FAQ</h3>
        <dl className="space-y-3 text-sm">
          {c.faqs.map((f) => (
            <div key={f.q}><dt className="font-medium text-gray-200">{f.q}</dt><dd className="text-gray-400">{f.a}</dd></div>
          ))}
        </dl>
      </div>
      <FaqJsonLd id={`faq-${variant}`} faqs={c.faqs} />
      <DatasetJsonLd id={`dataset-${variant}`} name={c.dataset.name} description={c.dataset.description} url={`${SITE_URL}${c.path}`} />
    </section>
  )
}
