'use client'
import React, { useEffect, useState } from 'react'

import type { koreaBreadth } from '@/lib/koreaBreadth'
interface KoreaData {
  kimchiPremium: { value: number | null; upbitKrw: number; coinbaseUsd: number; usdKrw: number }
  upbit: ReturnType<typeof koreaBreadth>
  bithumb: { volume24hKrw: number | null }
  marketShare: { upbit: number | null; bithumb: number | null }
  lastUpdated: string
}

export default function KoreaPulse() {
  const [data, setData] = useState<KoreaData | null>(null)
  const [loading, setLoading] = useState(true)
  const [err, setErr] = useState<string | null>(null)

  useEffect(() => {
    let cancelled = false
    const load = async () => {
      try {
        const r = await fetch('/api/korea')
        const j = await r.json()
        if (!cancelled) {
          if (j.success && !j.stale) {setData(j.data); setErr(null)}
          else setErr(j.error || '로드 실패')
        }
      } catch (e: any) {
        if (!cancelled) setErr(e?.message || '네트워크 오류')
      } finally {
        if (!cancelled) setLoading(false)
      }
    }
    load()
    const t = setInterval(load, 2 * 60 * 1000)
    return () => { cancelled = true; clearInterval(t) }
  }, [])

  if (loading) return <div className="text-gray-400 text-sm py-8 text-center">Korea 데이터 로딩 중…</div>
  if (err) return <div className="text-red-400 text-sm py-8 text-center">{err}</div>
  if (!data) return null

  const kp = data.kimchiPremium.value
  const breadth = data.upbit.breadth
  const kpColor = kp == null ? 'text-gray-400' : kp >= 0 ? 'text-teal-300' : 'text-orange-300'
  const fmtKrwT = (v: number | null) => v == null ? '—' : `₩${(v / 1e12).toFixed(2)}조`
  const share = (v:number|null) => v == null ? '점유율 산출 보류' : `두 거래소 중 ${v.toFixed(1)}%`
  return (
    <div className="space-y-6">
      {breadth ? <section className="rounded-2xl bg-[#102526] border border-teal-900 p-5 sm:p-7 space-y-4">
        <p className="text-teal-300 text-sm">업비트 원화 시장 · 전일 종가 대비</p>
        <h2 className="text-2xl font-bold break-keep">{breadth.count}종목 중 {breadth.rising}종목 상승 · {breadth.rate.toFixed(1)}%</h2>
        <p className="text-sm text-gray-200">하락 {breadth.falling}개 · 보합 {breadth.count-breadth.rising-breadth.falling}개</p>
        <p className="leading-7 break-keep">{breadth.rate>50?'절반이 넘는 종목이 올랐습니다.':breadth.falling>breadth.count/2?'하락 종목이 과반입니다. 상승률 상위 종목만으로 시장 전체를 판단하기 어렵습니다.':'상승과 하락 어느 쪽도 과반이 아닙니다.'} {breadth.concentration!=null && <>24시간 거래대금 상위 {breadth.leaders.length}개 종목({breadth.leaders.join(', ')})이 전체 거래대금의 <strong className="text-teal-300">{breadth.concentration.toFixed(1)}%</strong>를 차지합니다.</>}</p>
        <p className="text-xs text-gray-400">유효한 원화 마켓 표본 기준 · 거래대금은 매수와 매도가 성사된 금액으로 순유입과 다릅니다.</p>
      </section> : <p>원화 시장 표본 부족으로 상승 종목 비율을 계산할 수 없습니다.</p>}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <Card label="김치프리미엄" value={kp==null?'—':`${kp >= 0 ? '+' : ''}${kp.toFixed(2)}%`} valueClass={kpColor}
          sub={kp==null?'시세 또는 환율 확인 불가':`업비트 ₩${data.kimchiPremium.upbitKrw.toLocaleString()} / 코인베이스 $${data.kimchiPremium.coinbaseUsd.toLocaleString()}`} />
        <Card label="업비트 24h 거래대금" value={fmtKrwT(data.upbit.volume24hKrw)} sub={share(data.marketShare.upbit)} valueClass="text-blue-400" />
        <Card label="빗썸 24h 거래대금" value={fmtKrwT(data.bithumb.volume24hKrw)} sub={share(data.marketShare.bithumb)} valueClass="text-violet-400" />
        <Card label="USD/KRW" value={data.kimchiPremium.usdKrw?`₩${data.kimchiPremium.usdKrw.toFixed(2)}`:'—'} sub="환율과 시세의 갱신 시각은 다를 수 있습니다" valueClass="text-cyan-400" />
      </div>

      <div className="bg-[#161b22] border border-[#21262d] rounded-xl p-5">
        <h2 className="text-sm font-bold text-white mb-4">업비트 KRW 마켓 등락률 상위 10종목</h2>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-[#21262d]">
                <th className="text-left px-2 py-2 text-xs text-gray-500 font-medium">#</th>
                <th className="text-left px-2 py-2 text-xs text-gray-500 font-medium">마켓</th>
                <th className="text-right px-2 py-2 text-xs text-gray-500 font-medium">전일 종가 대비</th>
              </tr>
            </thead>
            <tbody>
              {data.upbit.topGainers.map((g, i) => (
                <tr key={g.market} className="border-b border-[#21262d]/50">
                  <td className="px-2 py-2 text-gray-500 font-mono text-xs">{i + 1}</td>
                  <td className="px-2 py-2 font-medium text-white">{g.market}</td>
                  <td className={`px-2 py-2 text-right font-mono ${g.changeRate >= 0 ? 'text-emerald-400' : 'text-red-400'}`}>
                    {g.changeRate >= 0 ? '+' : ''}{g.changeRate.toFixed(2)}%
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="text-xs text-gray-500 text-right">
        업데이트: {new Date(data.lastUpdated).toLocaleString('ko-KR')}
      </div>
    </div>
  )
}

function Card({ label, value, sub, valueClass = 'text-white' }: { label: string; value: string; sub?: string; valueClass?: string }) {
  return (
    <div className="bg-[#161b22] border border-[#21262d] rounded-xl p-4">
      <div className="text-xs text-gray-400 mb-1">{label}</div>
      <div className={`text-xl font-bold mb-0.5 ${valueClass}`}>{value}</div>
      {sub && <div className="text-[11px] break-words text-gray-400">{sub}</div>}
    </div>
  )
}
