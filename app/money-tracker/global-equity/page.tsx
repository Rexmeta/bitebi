'use client'

import Link from 'next/link'
import { useEffect, useMemo, useState } from 'react'

type Country = { code: string; name: string; marketCap: number; share: number; year: number }
type Data = { worldMarketCap: number; year: number; countries: Country[]; source: string; sourceUrl: string; updatedAt: string }

function money(value: number) {
  if (value >= 1e12) return `$${(value / 1e12).toFixed(2)}T`
  if (value >= 1e9) return `$${(value / 1e9).toFixed(1)}B`
  return `$${(value / 1e6).toFixed(0)}M`
}

export default function GlobalEquityPage() {
  const [data, setData] = useState<Data | null>(null)
  const [error, setError] = useState('')

  useEffect(() => {
    fetch('/api/global-equity')
      .then((response) => response.json())
      .then((json) => {
        if (!json.success) throw new Error(json.error)
        setData(json.data)
      })
      .catch((err) => setError(err.message || '데이터를 불러오지 못했습니다.'))
  }, [])

  const maxShare = useMemo(() => Math.max(...(data?.countries.map((country) => country.share) || [1])), [data])

  return (
    <div className="min-h-screen bg-[#0d1117] text-white">
      <div className="max-w-[1400px] mx-auto px-4 md:px-6 py-6">
        <div className="flex flex-wrap items-center gap-2 text-xs text-gray-500 mb-5">
          <Link href="/money-tracker" className="hover:text-white">머니트래커</Link>
          <span>/</span>
          <span className="text-gray-300">세계 주식시장</span>
        </div>
        <div className="flex flex-wrap justify-between items-end gap-4 mb-6">
          <div>
            <p className="text-xs text-cyan-400 font-semibold mb-2">GLOBAL EQUITY MAP</p>
            <h1 className="text-2xl md:text-3xl font-bold">전세계 주식시장 시총 점유율</h1>
            <p className="text-sm text-gray-400 mt-2">세계 전체 상장주식 시총을 기준으로 국가별 시장 규모를 비교합니다.</p>
          </div>
          <Link href="/money-tracker" className="px-3 py-2 rounded-lg bg-[#21262d] border border-[#30363d] text-sm text-gray-300 hover:text-white">머니트래커로 돌아가기</Link>
        </div>

        {error ? (
          <div className="rounded-xl border border-red-400/30 bg-red-400/10 p-5 text-red-300">{error}</div>
        ) : !data ? (
          <div className="rounded-xl border border-[#21262d] bg-[#161b22] p-8 text-center text-gray-400">세계 주식시장 데이터를 불러오는 중…</div>
        ) : (
          <>
            <div className="grid md:grid-cols-3 gap-3 mb-5">
              <div className="rounded-xl border border-[#21262d] bg-[#161b22] p-5">
                <div className="text-xs text-gray-500 mb-2">세계 상장주식 시총</div>
                <div className="text-2xl font-bold text-white">{money(data.worldMarketCap)}</div>
                <div className="text-xs text-gray-500 mt-2">기준연도 {data.year}</div>
              </div>
              <div className="rounded-xl border border-[#21262d] bg-[#161b22] p-5">
                <div className="text-xs text-gray-500 mb-2">1위 시장</div>
                <div className="text-2xl font-bold text-cyan-300">{data.countries[0]?.name || '-'}</div>
                <div className="text-xs text-gray-500 mt-2">{data.countries[0] ? `${data.countries[0].share.toFixed(1)}% · ${money(data.countries[0].marketCap)}` : '-'}</div>
              </div>
              <div className="rounded-xl border border-[#21262d] bg-[#161b22] p-5">
                <div className="text-xs text-gray-500 mb-2">상위 5개 시장 합계</div>
                <div className="text-2xl font-bold text-violet-300">{data.countries.slice(0, 5).reduce((sum, country) => sum + country.share, 0).toFixed(1)}%</div>
                <div className="text-xs text-gray-500 mt-2">세계 시총 대비 비중</div>
              </div>
            </div>

            <div className="grid lg:grid-cols-[1.25fr_1fr] gap-5">
              <section className="rounded-xl border border-[#21262d] bg-[#161b22] p-5">
                <div className="flex justify-between items-center mb-5">
                  <h2 className="font-bold">국가별 점유율 비교</h2>
                  <span className="text-[11px] text-gray-500">세계 시총 기준</span>
                </div>
                <div className="space-y-4">
                  {data.countries.map((country, index) => (
                    <div key={country.code}>
                      <div className="flex justify-between items-center text-sm mb-1.5">
                        <span className="text-gray-200"><span className="text-gray-500 mr-2">{String(index + 1).padStart(2, '0')}</span>{country.name}</span>
                        <span className="font-mono text-gray-300">{country.share.toFixed(2)}%</span>
                      </div>
                      <div className="h-2 rounded-full bg-[#21262d] overflow-hidden">
                        <div className="h-full rounded-full bg-gradient-to-r from-cyan-500 to-blue-500" style={{ width: `${Math.max(1.5, country.share / maxShare * 100)}%` }} />
                      </div>
                    </div>
                  ))}
                </div>
              </section>

              <section className="rounded-xl border border-[#21262d] bg-[#161b22] overflow-hidden">
                <div className="p-5 pb-3"><h2 className="font-bold">상세 데이터</h2></div>
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead className="text-xs text-gray-500 border-y border-[#21262d]">
                      <tr><th className="text-left px-5 py-3">시장</th><th className="text-right px-3 py-3">시총</th><th className="text-right px-5 py-3">비중</th></tr>
                    </thead>
                    <tbody>
                      {data.countries.map((country) => (
                        <tr key={country.code} className="border-b border-[#21262d]/60 last:border-0">
                          <td className="px-5 py-3 text-gray-200">{country.name}</td>
                          <td className="px-3 py-3 text-right font-mono text-gray-400">{money(country.marketCap)}</td>
                          <td className="px-5 py-3 text-right font-mono text-cyan-300">{country.share.toFixed(2)}%</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </section>
            </div>
            <div className="mt-5 rounded-lg border border-amber-400/20 bg-amber-400/5 p-4 text-xs text-gray-400 leading-relaxed">
              <strong className="text-amber-300">데이터 안내:</strong> World Bank가 집계한 국가별 ‘상장 국내기업 시가총액’의 최신 연간 값입니다. 국가별 공시 시점이 달라 기준연도가 같지 않을 수 있으며, 비상장 기업·채권·파생상품은 포함하지 않습니다. <a href={data.sourceUrl} target="_blank" rel="noreferrer" className="text-cyan-400 hover:underline">원자료 보기</a>
            </div>
          </>
        )}
      </div>
    </div>
  )
}