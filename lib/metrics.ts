// Central metric registry used by the dynamic /money-tracker/[metric] page,
// the embed page, the comparison chart, and the CSV/JSON export endpoint.

export type MetricCategory =
  | 'macro'
  | 'stablecoin'
  | 'derivatives'
  | 'etf'
  | 'onchain'
  | 'korea'
  | 'defi'

export interface MetricDefinition {
  id: string
  title: string
  shortTitle: string
  category: MetricCategory
  unit: string
  description: string
  formula: string
  source: string
  // True when value is a derived proxy/approximation, not a direct first-party
  // measurement. Surfaced as a "근사" badge on KPI cards and detail pages.
  isProxy?: boolean
  apiPath: string             // /api/...
  selector: string            // dot-path inside response.data
  historySelector?: string    // dot-path to history array (objects with {date|timestamp, value|...})
  historyValueKey?: string    // key inside each history entry
  historyDateKey?: string     // key inside each history entry
  positiveDirection?: 'up' | 'down'
  relatedMetrics?: string[]
}

export const METRICS: Record<string, MetricDefinition> = {
  'global-liquidity': {
    id: 'global-liquidity',
    title: '글로벌 유동성 (Global M2)',
    shortTitle: '글로벌 M2',
    category: 'macro',
    unit: 'USD',
    description: '미국·유로존·일본·영국 등 주요 4개 경제권의 광의통화(M2/M3)를 미국 달러로 환산해 합산한 글로벌 유동성 지표입니다. 위험자산 상승 사이클의 가장 본질적인 거시 동력으로 평가됩니다.',
    formula: 'Σ M2_country × FX_to_USD',
    source: 'FRED + World Bank + Yahoo Finance',
    apiPath: '/api/monetary',
    selector: 'globalM2',
    historySelector: 'globalM2History',
    historyValueKey: 'value',
    historyDateKey: 'date',
    positiveDirection: 'up',
    relatedMetrics: ['stablecoin-supply', 'etf-flows'],
  },
  'stablecoin-supply': {
    id: 'stablecoin-supply',
    title: '스테이블코인 총 공급량',
    shortTitle: '스테이블 공급',
    category: 'stablecoin',
    unit: 'USD',
    description: 'USDT/USDC 등 USD 페그 스테이블코인의 온체인 유통량 총합. 신규 발행량은 시장으로 유입되는 잠재 매수 화력의 척도로 자주 활용됩니다.',
    formula: 'Σ circulating(stablecoin_i) [pegType=USD]',
    source: 'DefiLlama Stablecoins',
    apiPath: '/api/stablecoins',
    selector: 'totalSupply',
    historySelector: 'totalSupplyHistory',
    historyValueKey: 'value',
    historyDateKey: 'date',
    positiveDirection: 'up',
    relatedMetrics: ['btc-price', 'etf-flows'],
  },
  'btc-price': {
    id: 'btc-price', title: '비트코인 가격 (USD)', shortTitle: 'BTC 가격', category: 'macro', unit: 'USD',
    description: '비트코인 1개의 달러 표시 가격입니다. 공급과 가격이 같은 방향으로 변하는지 비교하세요.',
    formula: 'BTC/USD', source: 'CoinGecko 또는 CryptoCompare', apiPath: '/api/defi-stats',
    selector: 'currentBtcPrice', historySelector: 'btcPriceHistory', historyValueKey: 'price',
    relatedMetrics: ['stablecoin-supply', 'defi-tvl'],
  },
  'defi-tvl': {
    id: 'defi-tvl', title: 'DeFi 예치액 (TVL)', shortTitle: 'DeFi 예치액', category: 'defi', unit: 'USD',
    description: '탈중앙 금융 프로토콜에 예치된 자산의 달러 가치입니다. 자산 가격 변화가 포함되므로 순입금액과 다릅니다.',
    formula: 'Σ 예치 자산 수량 × 달러 가격', source: 'DefiLlama', apiPath: '/api/defi-stats',
    selector: 'currentTvl', historySelector: 'tvlHistory', historyValueKey: 'tvl',
    relatedMetrics: ['stablecoin-supply', 'btc-price'],
  },
  'derivatives': {
    id: 'derivatives',
    title: 'BTC 무기한 선물 미결제약정',
    shortTitle: 'BTC 미결제약정', category: 'derivatives', unit: 'USD',
    description: '바이낸스 BTCUSDT 무기한 선물의 미결제약정 규모입니다. 포지션의 방향을 나타내지 않습니다.',
    formula: 'BTCUSDT 미결제 수량 × 표시 가격', source: 'Binance Futures',
    apiPath: '/api/derivatives', selector: 'btc.openInterest',
    historySelector: 'history',
    historyValueKey: 'oi',
    historyDateKey: 'date',
    positiveDirection: 'up',
    relatedMetrics: ['btc-price', 'defi-tvl'],
  },
  'etf-flows': {
    id: 'etf-flows',
    title: '미국 BTC 현물 ETF 일별 순유입',
    shortTitle: 'BTC ETF 순유입', category: 'etf', unit: 'USD',
    description: '미국 비트코인 현물 ETF의 최근 관측일 순유입입니다. 음수는 순유출입니다.',
    formula: 'Σ 미국 BTC 현물 ETF 일별 순유입액', source: 'SoSoValue',
    apiPath: '/api/etf-flows', selector: 'btc.latestNetInflow',
    historySelector: 'btc.history',
    historyValueKey: 'netInflow',
    historyDateKey: 'date',
    positiveDirection: 'up',
    relatedMetrics: ['global-liquidity', 'stablecoin-supply'],
  },
  'kimchi-premium': {
    id: 'kimchi-premium',
    title: '김치프리미엄',
    shortTitle: '김치프리미엄',
    category: 'korea',
    unit: '%',
    description: '한국 거래소(업비트)의 BTC-KRW 가격이 글로벌 시세(코인베이스 BTC-USD × USD/KRW 환율) 대비 얼마나 비싼지를 나타냅니다. 한국 수급 과열의 대표적인 지표입니다.',
    formula: '(UpbitKRW − CoinbaseUSD × USDKRW) / (CoinbaseUSD × USDKRW) × 100',
    source: 'Upbit + Coinbase + exchangerate.host 또는 open.er-api.com',
    apiPath: '/api/korea',
    selector: 'kimchiPremium.value',
    positiveDirection: 'up',
    relatedMetrics: ['stablecoin-supply'],
  },
  'fear-greed': {
    id: 'fear-greed',
    title: '공포·탐욕 지수',
    shortTitle: '공포/탐욕',
    category: 'onchain',
    unit: 'index',
    description: 'Alternative.me 공포·탐욕 지수 (0=극도 공포 / 100=극도 탐욕). 변동성·거래량·소셜·도미넌스 등 6개 요소로 산출됩니다.',
    formula: 'Alternative.me 공식 가중합산',
    source: 'Alternative.me',
    apiPath: '/api/fear-greed',
    selector: '[0].value',
    historySelector: '',
    historyValueKey: 'value',
    historyDateKey: 'timestamp',
    relatedMetrics: ['defi-tvl'],
  },
}

export function getMetric(id: string): MetricDefinition | null {
  return METRICS[id] || null
}

export function listMetrics(): MetricDefinition[] {
  return Object.values(METRICS)
}

// Resolve "a.b.c" / "[0].value" against an arbitrary object.
export function resolvePath(obj: any, path: string): any {
  if (!path) return obj
  const parts = path.replace(/\[(\d+)\]/g, '.$1').split('.').filter(Boolean)
  let cur: any = obj
  for (const p of parts) {
    if (cur == null) return undefined
    cur = cur[p]
  }
  return cur
}
