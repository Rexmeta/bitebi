type Balance = { peggedUSD?: number }
type Period = 'circulatingPrevWeek' | 'circulatingPrevDay'
type Asset = {
  id?: string | number
  symbol?: string
  name?: string
  chainCirculating?: Record<string, Partial<Record<Period | 'current', Balance>>>
}
type Coin = { id: string; symbol: string; name: string }
type Contribution = Coin & { before: number; after: number; delta: number; isNew: boolean }
type Unobserved = Coin & { before: number | null; after: number | null }
export type ChainDelta = {
  chain: string
  before: number
  after: number
  count: number
  delta: number
  observedAfter: number
  coverage: number | null
  contributions: Contribution[]
  unobserved: Unobserved[]
}

export type UnmatchedChain = Pick<ChainDelta, 'chain' | 'unobserved'>
export type ChainMovesData = {
  day: ChainDelta[]
  week: ChainDelta[]
  unmatched?: { day: UnmatchedChain[]; week: UnmatchedChain[] }
}

function balance(value: unknown) {
  return typeof value === 'number' && Number.isFinite(value) && value >= 0 ? value : null
}

export function compareChains(assets: Asset[], period: Period) {
  const totals = new Map<string, ChainDelta>()
  assets.forEach((asset, index) => {
    const id = String(asset.id ?? `asset-${index}`)
    const coin = { id, symbol: asset.symbol || asset.name || id, name: asset.name || '' }
    for (const [chain, values] of Object.entries(asset.chainCirculating ?? {})) {
      const before = balance(values?.[period]?.peggedUSD)
      const after = balance(values?.current?.peggedUSD)
      if (before === 0 && after === 0) continue
      const row: ChainDelta = totals.get(chain) ?? {
        chain, before: 0, after: 0, count: 0, delta: 0, observedAfter: 0,
        coverage: null, contributions: [], unobserved: [],
      }
      totals.set(chain, row)
      row.observedAfter += after ?? 0
      if (before === null || after === null) {
        row.unobserved.push({ ...coin, before, after })
        continue
      }
      row.before += before
      row.after += after
      row.contributions.push({ ...coin, before, after, delta: after - before, isNew: before === 0 })
    }
  })
  const matched: ChainDelta[] = []
  const unmatched: UnmatchedChain[] = []
  for (const row of totals.values()) {
    if (!row.contributions.length) {
      unmatched.push({ chain: row.chain, unobserved: row.unobserved })
      continue
    }
    matched.push(row)
    row.count = row.contributions.length
    row.delta = row.after - row.before
    row.coverage = row.observedAfter > 0 ? 100 * (row.after / row.observedAfter) : null
    row.contributions.sort((a, b) => Math.abs(b.delta) - Math.abs(a.delta))
  }
  matched.sort((a, b) => Math.abs(b.delta) - Math.abs(a.delta))
  unmatched.sort((a, b) => a.chain.localeCompare(b.chain))
  return { matched, unmatched }
}

export function matchedChains(assets: Asset[], period: Period): ChainDelta[] {
  return compareChains(assets, period).matched
}

export function contributionCheck(row: ChainDelta) {
  const sum = row.contributions.reduce((total, coin) => total + coin.delta, 0)
  // Compare unrounded quantities, allowing for floating point error in large supply totals.
  const tolerance = Math.max(0.005, Number.EPSILON * row.count * (row.before + row.after))
  return { sum, matches: Math.abs(sum - row.delta) <= tolerance }
}

export function chainBalance(rows:ChainDelta[]) {
  const up=rows.reduce((sum,r)=>sum+Math.max(0,r.delta),0)
  const down=rows.reduce((sum,r)=>sum+Math.max(0,-r.delta),0)
  const gross=up+down
  return {up,down,net:up-down,offset:gross?200*Math.min(up,down)/gross:null}
}
