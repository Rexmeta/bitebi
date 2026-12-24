'use client'
import {stableRows,price,collected,change} from '@/lib/stableView'
import { Fragment, useEffect, useState } from 'react'
import Link from 'next/link'
import AdBanner from '../components/AdBanner'
import { Chart as ChartJS, ArcElement, Tooltip, Legend } from 'chart.js'
import { Pie } from 'react-chartjs-2'
import LoadingSpinner from '../components/common/LoadingSpinner'
import ErrorMessage from '../components/common/ErrorMessage'
import EmptyState from '../components/common/EmptyState'
import type { StablecoinData, Article } from '../types'

ChartJS.register(ArcElement, Tooltip, Legend)

const COLORS: Record<string, string> = {
  USDT: '#26A17B',
  USDC: '#2775CA',
  DAI: '#F5AC37',
  BUSD: '#F0B90B',
  TUSD: '#2B2F7E',
  USDP: '#0052FF',
  GUSD: '#00DCFA',
  FRAX: '#000000',
  PYUSD: '#0033A0',
}

const COIN_DESCRIPTIONS: Record<string, string> = {
  USDT: '테더(Tether)는 세계 최대 스테이블코인으로, 미국 달러에 1:1 페깅되어 있으며 비트파이넥스(Bitfinex)의 모회사 iFinex가 발행합니다.',
  USDC: 'USD 코인은 Circle과 Coinbase가 공동 설립한 Centre 컨소시엄이 발행하는 완전 준비금 기반 스테이블코인입니다.',
  DAI: 'DAI는 MakerDAO 프로토콜을 통해 발행되는 탈중앙화 스테이블코인으로, 암호화폐 담보를 기반으로 합니다.',
  BUSD: '바이낸스 USD는 바이낸스와 Paxos가 공동 발행하는 규제 준수 스테이블코인입니다.',
  TUSD: 'TrueUSD는 완전한 법정화폐 담보와 독립적 증명을 제공하는 투명한 스테이블코인입니다.',
  USDP: 'Pax Dollar는 Paxos Trust Company가 발행하며, 뉴욕 금융서비스국(NYDFS)의 규제를 받습니다.',
  GUSD: 'Gemini Dollar는 제미니 거래소가 발행하며, NYDFS 규제 하에 운영됩니다.',
  FRAX: 'Frax는 부분 알고리즘 기반 스테이블코인으로, 담보와 알고리즘을 혼합하여 안정성을 유지합니다.',
  PYUSD: 'PayPal USD는 PayPal이 Paxos와 협력하여 발행한 스테이블코인입니다.',
}


export default function StablecoinsPage() {
  const [stablecoins, setStablecoins] = useState<ReturnType<typeof stableRows>>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [sortBy,setSortBy]=useState<'circulation'|'price'|'change'>('circulation')
  const [searchTerm, setSearchTerm] = useState('')
  const [expandedCoin, setExpandedCoin] = useState<string | null>(null)
  const [compareCoins, setCompareCoins] = useState<[string, string]>(['USDT', 'USDC'])
  const [showCompare, setShowCompare] = useState(false)
  const [relatedNews, setRelatedNews] = useState<Article[]>([])

  useEffect(() => {
    const fetchData = async () => {
      try {
        setIsLoading(true)
        setError(null)
        const response = await fetch('/api/stablecoin')
        if (!response.ok) throw new Error(`스테이블코인 데이터를 가져오는데 실패했습니다 (${response.status})`)
        const data: StablecoinData = await response.json()
        const rows=stableRows(data).sort((a,b)=>b.circulation-a.circulation)
        setStablecoins(rows)
        if(rows.length>1) setCompareCoins([rows[0].symbol,rows[1].symbol])
      } catch (err) {
        setError(err instanceof Error ? err.message : '데이터를 불러올 수 없습니다')
      } finally {
        setIsLoading(false)
      }
    }
    fetchData()
  }, [])

  useEffect(() => {
    fetch('/api/aggregate-news')
      .then(r => r.json())
      .then(data => {
        if (data.success && data.articles) {
          const filtered = data.articles.filter((a: Article) =>
            /stablecoin|usdt|usdc|tether|dai|페깅|스테이블/i.test(a.title + (a.contentSnippet || ''))
          ).slice(0, 6)
          setRelatedNews(filtered)
        }
      })
      .catch(() => {})
  }, [])

  const filteredStablecoins = stablecoins.filter(coin =>
    coin.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    coin.symbol.toLowerCase().includes(searchTerm.toLowerCase())
  )

  const sortedStablecoins = [...filteredStablecoins].sort((a, b) => {
    if(sortBy==='price') return (b.price ?? -1)-(a.price ?? -1)
    if(sortBy==='change') return Math.abs(b.circulation_percent_change_24h ?? 0)-Math.abs(a.circulation_percent_change_24h ?? 0)
    return b.circulation - a.circulation
  })

  const formatLargeNumber = (num: number) => {
    if (num >= 1e9) return `$${(num / 1e9).toFixed(2)}B`
    if (num >= 1e6) return `$${(num / 1e6).toFixed(2)}M`
    if (num >= 1e3) return `$${(num / 1e3).toFixed(2)}K`
    return `$${num.toFixed(2)}`
  }

  const totalCirculation = stablecoins.reduce((sum, c) => sum + c.circulation, 0)
  const matched = stablecoins.flatMap(c=>typeof c.circulation_change_24h==='number' && Number.isFinite(c.circulation_change_24h) ? [{symbol:c.symbol,delta:c.circulation_change_24h}] : []).sort((a,b)=>b.delta-a.delta)
  const net = matched.reduce((sum,c)=>sum+c.delta,0)
  const rise = matched.find(c=>c.delta>0)
  const fall = matched.slice().reverse().find(c=>c.delta<0)
  const usdt=stablecoins.find(c=>c.symbol==="USDT")

  const chartOptions = {
    plugins: {
      legend: {
        position: (typeof window !== 'undefined' && window.innerWidth < 640) ? 'bottom' as const : 'right' as const,
        labels: { color: '#9ca3af', font: { size: 12 } }
      },
      tooltip: {
        callbacks: {
          label: (ctx: any) => {
            const val = ctx.raw || 0
            const total = ctx.dataset.data.reduce((a: number, b: number) => a + b, 0)
            return `${ctx.label}: ${formatLargeNumber(val)} (${((val / total) * 100).toFixed(1)}%)`
          }
        }
      }
    }
  }

  const chartCoins = [...stablecoins].sort((a,b)=>b.circulation-a.circulation)
  const chartData = {
    labels: [...chartCoins.slice(0,5).map(c => c.symbol),"기타"],
    datasets: [{
      data: [...chartCoins.slice(0,5).map(c => c.circulation),chartCoins.slice(5).reduce((sum,c)=>sum+c.circulation,0)],
      backgroundColor: chartCoins.slice(0,5).map((c,i)=>COLORS[c.symbol] || ["#0ea5e9","#f97316","#a78bfa","#fbbf24","#ec4899"][i]).concat("#64748b"),
      borderWidth: 0,
    }]
  }

  const coinA = stablecoins.find(c => c.symbol === compareCoins[0])
  const coinB = stablecoins.find(c => c.symbol === compareCoins[1])

  const timeAgo = (dateStr: string) => {
    const diff = Date.now() - new Date(dateStr).getTime()
    const mins = Math.floor(diff / 60000)
    if (mins < 60) return `${mins}분 전`
    const hrs = Math.floor(mins / 60)
    if (hrs < 24) return `${hrs}시간 전`
    return `${Math.floor(hrs / 24)}일 전`
  }

  if (isLoading) return <div className="min-h-screen flex items-center justify-center"><LoadingSpinner size="lg" message="스테이블코인 데이터를 불러오는 중..." /></div>
  if (error) return <div className="min-h-screen flex items-center justify-center"><ErrorMessage message={error} /></div>
  if (stablecoins.length === 0) return <div className="min-h-screen flex items-center justify-center"><EmptyState message="스테이블코인 데이터가 없습니다." icon="💰" /></div>

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-teal-300">스테이블코인 시장 현황</h1>
          <p className="text-gray-400 text-sm mt-1">DefiLlama · 상위 {stablecoins.length}종 기준 · 수집 {collected(stablecoins[0].last_updated)}</p>
        </div>
        <button
          onClick={() => setShowCompare(!showCompare)}
          className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${showCompare ? 'bg-teal-300 text-black' : 'bg-[#21262d] text-teal-300 border border-teal-300/30 hover:bg-teal-300/10'}`}
        >
          {showCompare ? '비교 닫기' : '코인 비교'}
        </button>
      </div>

      <section className="rounded-xl border border-teal-900 bg-[#102526] p-5 space-y-3">
        <h2 className="text-xl font-bold break-keep">{matched.length ? `24시간 공급 ${net===0?'보합':`${formatLargeNumber(Math.abs(net))} ${net>0?'증가':'감소'}`}` : '전일 공급 자료 부족'}</h2>
        <p className="text-sm text-gray-300">전일과 비교 가능한 {matched.length}종 기준 · 상위 종목만 집계하므로 전체 시장과 다를 수 있습니다.</p>
        <div className="flex flex-wrap gap-3">
          {[rise,fall].map(c=>c && <button key={c.symbol} onClick={()=>{setSearchTerm(c.symbol); document.getElementById('stable-filter')?.scrollIntoView({block:'center'})}} className="px-3 py-2 bg-black/20 rounded-lg text-sm hover:bg-black/40">최대 {c.delta>0?'증가':'감소'} · {c.symbol} {c.delta>0?'+':'−'}{formatLargeNumber(Math.abs(c.delta))} →</button>)}
          <Link className="px-3 py-2 text-teal-300 text-sm" href="/money-tracker#chains">체인별 증감 보기 →</Link>
        </div>
      </section>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-2 sm:gap-4">
        <div className="bg-[#161b22] rounded-xl p-3 sm:p-4 border border-[#30363d]">
          <p className="text-gray-400 text-[10px] sm:text-xs">상위 종목 유통량</p>
          <p className="text-base sm:text-xl font-bold text-white mt-1">{formatLargeNumber(totalCirculation)}</p>
        </div>
        <div className="bg-[#161b22] rounded-xl p-3 sm:p-4 border border-[#30363d]">
          <p className="text-gray-400 text-xs">24시간 공급 증가</p>
          <p className="text-base sm:text-xl font-bold mt-1">{stablecoins.filter(c=>(c.circulation_percent_change_24h??0)>0).length}종</p>
        </div>
        <div className="bg-[#161b22] rounded-xl p-3 sm:p-4 border border-[#30363d]">
          <p className="text-gray-400 text-[10px] sm:text-xs">추적 코인 수</p>
          <p className="text-base sm:text-xl font-bold text-white mt-1">{stablecoins.length}개</p>
        </div>
        <div className="bg-[#161b22] rounded-xl p-3 sm:p-4 border border-[#30363d]">
          <p className="text-gray-400 text-[10px] sm:text-xs">상위 종목 내 USDT</p>
          <p className="text-base sm:text-xl font-bold text-white mt-1">
            {usdt ? `${(usdt.circulation/totalCirculation*100).toFixed(1)}%` : '—'}
          </p>
        </div>
      </div>

      {showCompare && coinA && coinB && (
        <div className="bg-[#161b22] rounded-xl p-4 sm:p-6 border border-[#30363d]">
          <h2 className="text-base sm:text-lg font-bold text-teal-300 mb-4">스테이블코인 비교</h2>
          <div className="flex gap-2 sm:gap-4 mb-4 sm:mb-6">
            <select value={compareCoins[0]} onChange={e => setCompareCoins([e.target.value, compareCoins[1]])} className="bg-[#0d1117] border border-[#30363d] text-white rounded-lg px-3 py-2 text-sm">
              {stablecoins.map(c => <option key={c.symbol} value={c.symbol}>{c.symbol}</option>)}
            </select>
            <span className="text-gray-400 self-center font-bold">VS</span>
            <select value={compareCoins[1]} onChange={e => setCompareCoins([compareCoins[0], e.target.value])} className="bg-[#0d1117] border border-[#30363d] text-white rounded-lg px-3 py-2 text-sm">
              {stablecoins.map(c => <option key={c.symbol} value={c.symbol}>{c.symbol}</option>)}
            </select>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-[#30363d]">
                  <th className="text-left py-3 text-gray-400 font-medium">항목</th>
                  <th className="text-right py-3 font-medium" style={{ color: COLORS[coinA.symbol] || '#fff' }}>{coinA.symbol}</th>
                  <th className="text-right py-3 font-medium" style={{ color: COLORS[coinB.symbol] || '#fff' }}>{coinB.symbol}</th>
                </tr>
              </thead>
              <tbody className="text-gray-300">
                <tr className="border-b border-[#21262d]">
                  <td className="py-3 text-gray-400">유통량</td>
                  <td className="py-3 text-right">{formatLargeNumber(coinA.circulation)}</td>
                  <td className="py-3 text-right">{formatLargeNumber(coinB.circulation)}</td>
                </tr>
                <tr className="border-b border-[#21262d]">
                  <td className="py-3 text-gray-400">현재 가격</td>
                  <td className="text-right">{price(coinA.price)}</td><td className="text-right">{price(coinB.price)}</td>
                </tr>
                <tr className="border-b border-[#21262d]">
                  <td className="py-3 text-gray-400">유통량 변화 (24h)</td>
                  {[coinA,coinB].map((c,i)=><td key={i} className="text-right">{change(c.circulation_percent_change_24h)}</td>)}
                </tr>
                <tr className="border-b border-[#21262d]">
                  <td className="py-3">유통량 변화 (7일)</td>
                  {[coinA,coinB].map((c,i)=><td key={i} className="text-right">{change(c.circulation_percent_change_7d)}</td>)}
                </tr>
                <tr className="border-b border-[#21262d]">
                  <td className="py-3 text-gray-400">시장 점유율</td>
                  <td className="py-3 text-right">{(coinA.circulation / totalCirculation * 100).toFixed(1)}%</td>
                  <td className="py-3 text-right">{(coinB.circulation / totalCirculation * 100).toFixed(1)}%</td>
                </tr>
                <tr>
                  <td className="py-3">상위 체인</td>
                  {[coinA,coinB].map((c,i)=><td key={i} className="text-right text-xs">{c.chains.map(x=>x.chain).join(', ')||'—'}</td>)}
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6">
        <div className="bg-[#161b22] rounded-xl p-4 sm:p-6 border border-[#30363d]">
          <h2 className="text-base sm:text-lg font-semibold text-white mb-4">유통량 기준 시장 점유율</h2>
          <div className="h-[220px] sm:h-[300px]">
            <Pie data={chartData} options={chartOptions} />
          </div>
        </div>
        <div className="bg-[#161b22] rounded-xl p-4 sm:p-6 border border-[#30363d]">
          <h2 className="font-semibold mb-4">주요 코인별 최대 유통 체인</h2>
          {chartCoins.slice(0,5).map(c=><div key={c.symbol} className="flex justify-between py-3 text-sm border-b border-gray-800"><span>{c.symbol}</span><span>{c.chains[0]?`${c.chains[0].chain} · ${formatLargeNumber(c.chains[0].circulating)}`:'—'}</span></div>)}
        </div>
      </div>


      <div>
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 mb-4">
          <h2 className="text-lg font-bold text-white">개별 코인 현황</h2>
          <div className="flex gap-3 w-full sm:w-auto">
            <input
              type="text"
              placeholder="코인 검색..."
              id="stable-filter" value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
              className="min-w-0 flex-1 px-3 py-2 bg-[#0d1117] border border-[#30363d] rounded text-sm"
            />
            <select
              value={sortBy}
              onChange={e => setSortBy(e.target.value as any)}
              className="px-3 py-2 bg-[#0d1117] border border-[#30363d] text-white rounded-lg text-sm"
            >
              <option value="circulation">유통량순</option>
              <option value="price">가격순</option>
              <option value="change">변동률순</option>
            </select>
          </div>
        </div>

        <div className="bg-[#161b22] rounded-xl border border-[#30363d] overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-[#30363d]">
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-400">코인</th>
                  <th className="px-4 py-3 text-right text-xs font-medium text-gray-400">유통량</th>
                  <th className="px-4 py-3 text-right text-xs font-medium text-gray-400">변동(24h)</th>
                  <th className="px-4 py-3 text-right text-xs font-medium text-gray-400 hidden sm:table-cell">가격</th>
                  <th className="hidden sm:table-cell">7일 변화</th>
                  <th className="px-4 py-3 text-right text-xs font-medium text-gray-400">점유율</th>
                  <th className="px-4 py-3 text-center text-xs font-medium text-gray-400 hidden sm:table-cell"></th>
                </tr>
              </thead>
              <tbody>
                {sortedStablecoins.map((coin, idx) => (
                  <Fragment key={coin.symbol}>
                    <tr
                      className="border-b border-[#21262d] hover:bg-[#21262d] cursor-pointer transition-colors"
                      onClick={() => setExpandedCoin(expandedCoin === coin.symbol ? null : coin.symbol)}
                    >
                      <td className="px-4 py-4">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold text-white" style={{ backgroundColor: COLORS[coin.symbol] || '#6b7280' }}>
                            {coin.symbol.slice(0, 2)}
                          </div>
                          <div>
                            <Link href={`/stablecoins/${coin.symbol.toLowerCase()}`} className="text-sm font-medium text-white hover:text-teal-300" onClick={e => e.stopPropagation()}>
                              {coin.name}
                            </Link>
                            <p className="text-xs text-gray-500">{coin.symbol}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-4 text-right text-sm text-gray-300">{formatLargeNumber(coin.circulation)}</td>
                      <td className="text-right px-4 text-sm">{change(coin.circulation_percent_change_24h)}</td>
                      <td className="hidden sm:table-cell text-right px-4">{price(coin.price)}</td>
                      <td className="hidden sm:table-cell text-right">{change(coin.circulation_percent_change_7d)}</td>
                      <td className="px-4 py-4 text-right text-sm text-teal-300">
                        {totalCirculation > 0 ? (coin.circulation / totalCirculation * 100).toFixed(1) : '-'}%
                      </td>
                      <td className="px-4 py-4 text-center text-gray-400 text-xs hidden sm:table-cell">
                        {expandedCoin === coin.symbol ? '▲' : '▼'}
                      </td>
                    </tr>
                    {expandedCoin === coin.symbol && (
                      <tr key={`${coin.symbol}-detail`} className="border-b border-[#21262d]">
                        <td colSpan={7} className="px-4 py-4 bg-[#0d1117]">
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                              <h4 className="text-teal-300 font-medium text-sm mb-2">{coin.name} 소개</h4>
                              <p className="text-gray-400 text-sm leading-relaxed">
                                {COIN_DESCRIPTIONS[coin.symbol] || `${coin.name}(${coin.symbol})은 미국 달러에 페깅된 스테이블코인입니다.`}
                              </p>
                              <div className="mt-3">
                                <p className="text-gray-500 text-xs mb-1">지원 체인</p>
                                <div className="flex flex-wrap gap-1">
                                  {coin.chains.map(x=>x.chain).map(chain => (
                                    <span key={chain} className="px-2 py-0.5 bg-[#21262d] text-gray-300 rounded text-xs">{chain}</span>
                                  ))}
                                </div>
                              </div>
                            </div>
                            <div className="space-y-2">
                              <p>7일 공급 변화 {change(coin.circulation_percent_change_7d)}</p>
                              <p>30일 공급 변화 {change(coin.circulation_percent_change_30d)}</p>
                              <Link
                                href={`/stablecoins/${coin.symbol.toLowerCase()}`}
                                className="block text-center py-2 bg-teal-300 text-black rounded-lg text-sm font-medium hover:bg-yellow-300 transition-colors"
                              >
                                {coin.symbol} 상세 분석 보기
                              </Link>
                            </div>
                          </div>
                        </td>
                      </tr>
                    )}
                  </Fragment>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <AdBanner ready={stablecoins.length >= 5} />
      <div className="bg-[#161b22] rounded-xl p-6 border border-[#30363d]">
        <h2 className="text-lg font-bold text-teal-300 mb-2">공급량과 점유율 해석</h2>
        <p className="text-gray-400 text-sm leading-relaxed">
          추적 대상의 합산 유통량은 {formatLargeNumber(totalCirculation)}입니다. 점유율은 검색 결과가 아니라 추적 대상 전체를 기준으로 합니다. 공급량이 늘어도 다른 코인이 더 빠르게 증가하면 점유율은 낮아질 수 있습니다.
        </p>
      </div>

      {relatedNews.length > 0 && (
        <div>
          <h2 className="text-lg font-bold text-teal-300 mb-4">스테이블코인 관련 뉴스</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {relatedNews.map((article, i) => (
              <a
                key={i}
                href={article.link}
                target="_blank"
                rel="noopener noreferrer"
                className="bg-[#161b22] rounded-xl p-4 border border-[#30363d] hover:border-teal-300/30 transition-colors block"
              >
                <h3 className="text-sm font-medium text-white line-clamp-2 mb-2">{article.title}</h3>
                {article.contentSnippet && (
                  <p className="text-xs text-gray-500 line-clamp-2 mb-2">{article.contentSnippet}</p>
                )}
                <div className="flex items-center gap-2 text-xs text-gray-500">
                  <span className="px-2 py-0.5 bg-[#21262d] rounded">{article.source}</span>
                  <span>{timeAgo(article.pubDate)}</span>
                </div>
              </a>
            ))}
          </div>
        </div>
      )}

      <div className="bg-[#161b22] rounded-xl p-6 border border-[#30363d]">
        <h2 className="text-lg font-bold text-white mb-3">데이터 수집 방법론</h2>
        <ul className="space-y-2 text-gray-400 text-sm">
          <li>DefiLlama의 달러 연동 자산 중 유통량 상위 20종을 조회합니다.</li>
          <li>각 자산의 과거 유통량과 비교합니다. 기준값이 없으면 —로 표시합니다. 체인은 유통액 상위 5개까지 표시합니다.</li>
        </ul>
      </div>
    </div>
  )
}
