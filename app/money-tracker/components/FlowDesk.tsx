'use client'

import { useMemo, useState, type CSSProperties } from 'react'
import { analyzeFlow, minimumSamples, parityLevel } from '@/lib/flowLens'
import type { StablecoinData, DefiStatsData } from '../hooks/useMoneyTrackerData'
import styles from '../FlowDesk.module.css'

interface Props {
  stablecoinData: StablecoinData | null
  defiStats: DefiStatsData | null
  loading: boolean
  onRetry: () => void
}

const COLORS = { supply: '#61A9BD', tvl: '#CED14E', btc: '#DD83C9' }
const DESCRIPTIONS = {
  supply: '공급 · 발행된 스테이블코인의 달러 규모',
  tvl: '평가액 · 가격 변동이 반영된 DeFi 예치금',
  btc: '가격 · 비트코인의 시장 모멘텀',
}
const pct = (value: number | null) => value == null || !Number.isFinite(value) ? '—' : `${value > 0 ? '+' : ''}${value.toFixed(2)}%`
const usd = (value: number | null) => {
  if (value == null || !Number.isFinite(value)) return '—'
  if (Math.abs(value) >= 1e12) return `$${(value / 1e12).toFixed(2)}T`
  if (Math.abs(value) >= 1e9) return `$${(value / 1e9).toFixed(2)}B`
  if (Math.abs(value) >= 1e6) return `$${(value / 1e6).toFixed(2)}M`
  return `$${value.toLocaleString('en-US', { maximumFractionDigits: 2 })}`
}
const fullUsd = (value: number) => `$${value.toLocaleString('en-US', { maximumFractionDigits: 2 })}`
const utcTime = (date: string) => Date.parse(`${date.slice(0, 10)}T00:00:00Z`)

export default function FlowDesk({ stablecoinData, defiStats, loading, onRetry }: Props) {
  const [days, setDays] = useState<7 | 30 | 90>(30)
  const [supplyMove,setSupplyMove]=useState(0)
  const [selected, setSelected] = useState<string | null>(null)
  const [cursor, setCursor] = useState<number | null>(null)
  const analysis = useMemo(() => analyzeFlow(stablecoinData, defiStats, days), [stablecoinData, defiStats, days])
  const parity=analysis.scenario && parityLevel(analysis.scenario,supplyMove)
  const prepared = useMemo(() => analysis.rows.map(row => {
    const series = [...row.series].filter(point => Number.isFinite(point.value) && Number.isFinite(utcTime(point.date))).sort((a, b) => utcTime(a.date) - utcTime(b.date))
    const base = row.start
    return { ...row, points: base != null && base > 0 ? series.map(point => ({ ...point, time: utcTime(point.date), relative: (point.value / base - 1) * 100 })) : [] }
  }), [analysis])
  const visible = prepared.filter(row => !selected || row.key === selected)
  const dates = [...new Set(prepared.flatMap(row => row.points.map(point => point.time)))].sort((a, b) => a - b)
  const activeIndex = cursor == null ? Math.max(0, dates.length - 1) : Math.min(cursor, Math.max(0, dates.length - 1))
  const activeTime = dates[activeIndex]
  const values = visible.flatMap(row => row.points.map(point => point.relative))
  const low = Math.min(0, ...values)
  const high = Math.max(0, ...values)
  const padding = Math.max((high - low) * .15, .5)
  const min = low - padding
  const max = high + padding
  const width = 760, height = 248, left = 80, right = 16, top = 15, bottom = 32
  const first = dates[0] ?? 0
  const last = dates[dates.length - 1] ?? first
  const x = (time: number) => left + ((time - first) / (last - first || 1)) * (width - left - right)
  const y = (value: number) => top + (max - value) / (max - min) * (height - top - bottom)
  const ready = visible.some(row => row.points.length > 1)
  const initialLoading = loading && !stablecoinData && !defiStats
  const nearestDate = (fraction: number) => {
    const target = first + Math.max(0, Math.min(1, fraction)) * (last - first)
    let index = 0
    dates.forEach((time, i) => { if (Math.abs(time - target) < Math.abs(dates[index] - target)) index = i })
    setCursor(index)
  }

  return (
    <section className={`${styles.desk} ${styles.reveal}`} aria-label="유동성 관제 데스크" aria-busy={initialLoading}>
      <div className={styles.intro}>
        <div>
          <div className={styles.eyebrow}>BITEBI / FLOW OBSERVATORY</div>
          <h1>자금 공급과 시장 반응</h1>
          <p>스테이블코인 공급이 늘 때 DeFi 예치액과 BTC 가격도 따라가는지 비교합니다.</p>
        </div>
        <div className={styles.period} role="group" aria-label="비교 기간">
          {([7, 30, 90] as const).map(period => <button key={period} aria-pressed={days === period} onClick={() => { setSupplyMove(0);setDays(period); setCursor(null);setSelected(null) }}>{period}일</button>)}
        </div>
      </div>
      <div className={styles.instrument}>
        <div className={styles.verdict}>
          <div className={styles.verdictLabel}>01 / 현재의 해석<span>{analysis.asOf ? `${analysis.asOf} · UTC` : '기준일 미확인'}</span></div>
          <div aria-live="polite">
            {initialLoading ? <><span className={`${styles.skeleton} ${styles.skeletonHeadline}`} /><span className={`${styles.skeleton} ${styles.skeletonText}`} /></> : <><h2>{analysis.headline}</h2><p>{analysis.explanation}</p></>}
          </div>
        </div>
        {initialLoading ? <div className={`${styles.skeleton} ${styles.skeletonChart}`} role="status" aria-label="실제 시계열을 불러오는 중" /> : <div className={styles.workspace}>
          <div className={styles.metrics} role="group" aria-label="차트에서 지표 강조">
            {prepared.map(row => <button key={row.key} disabled={!row.points.length} className={styles.metric} style={{ '--series-color': COLORS[row.key] } as CSSProperties} aria-pressed={selected === row.key} onClick={() => setSelected(selected === row.key ? null : row.key)}>
              <span className={styles.metricLabel}><i className={styles.dot} />{row.label}</span>
              <span className={styles.metricValue}><strong>{pct(row.change)}</strong><span title={row.end == null ? '데이터 없음' : fullUsd(row.end)}>{usd(row.end)}</span></span>
              <small>{DESCRIPTIONS[row.key]}</small>
            </button>)}
          </div>
          <div className={styles.chartPanel}>
            <div className={styles.chartHeading}>
              <div><h3>같은 출발점, 다른 움직임</h3><p>기간 시작 대비 변화율 (%) · 달러 규모가 아닌 상대 변화 비교</p></div>
              <button className={styles.reset} onClick={() => { setSelected(null); setCursor(null) }}>전체 보기</button>
            </div>
            {ready ? <>
              <svg preserveAspectRatio="none" className={styles.chart} viewBox={`0 0 ${width} ${height}`} role="img" aria-label={`${days}일간 스테이블코인 공급, DeFi TVL, BTC 가격의 시작 대비 상대 변화율. 아래 날짜 탐색으로 실제 수치를 확인하세요.`} onPointerMove={event => {
                const box = event.currentTarget.getBoundingClientRect()
                nearestDate(((event.clientX - box.left) / box.width * width - left) / (width - left - right))
              }}>
                {[max, max / 2 + min / 2, min].filter(v=>Math.abs(y(v)-y(0))>15).map((tick, index) => <g key={index}><line x1={left} x2={width - right} y1={y(tick)} y2={y(tick)} stroke="#2a4145" strokeDasharray="3 5" /><text x={left - 10} y={y(tick) + 3} textAnchor="end">{tick.toFixed(1)}%</text></g>)}
                <line x1={left} x2={width - right} y1={y(0)} y2={y(0)} stroke="#668184" strokeDasharray="4 4" />
                <text x={left - 10} y={y(0) + 3} textAnchor="end">0</text>
                {visible.map(row => <g key={row.key}>
                  {row.points.length > 1 && <path d={row.points.map((point, index) => `${index && point.time-row.points[index-1].time===86400000 ? 'L' : 'M'}${x(point.time).toFixed(2)},${y(point.relative).toFixed(2)}`).join(' ')} fill="none" stroke={COLORS[row.key]} strokeWidth={2.5} strokeLinejoin="round" strokeLinecap="round" vectorEffect="non-scaling-stroke" />}
                  {row.points.length === 1 && <circle cx={x(row.points[0].time)} cy={y(row.points[0].relative)} r="3" fill={COLORS[row.key]} />}
                </g>)}
                {activeTime != null && <line x1={x(activeTime)} x2={x(activeTime)} y1={top} y2={height - bottom} stroke="#b8cebe" strokeOpacity=".5" />}
                {visible.map(row => {
                  const point = row.points.find(item => item.time === activeTime)
                  return point ? <circle key={row.key} cx={x(point.time)} cy={y(point.relative)} r="4" fill={COLORS[row.key]} stroke="#122428" strokeWidth="2" /> : null
                })}
                {[first, last].map((time, index) => <text key={index} x={index ? width - right : left} y={height - 8} textAnchor={index ? 'end' : 'start'}>{new Date(time).toISOString().slice(5, 10).replace('-', '.')}</text>)}
              </svg>
              <div className={styles.cursorReadout} aria-live="polite">
                <time>{activeTime != null ? new Date(activeTime).toISOString().slice(0, 10) : '—'} UTC</time>
                {visible.map(row => { const point = row.points.find(item => item.time === activeTime); return <span key={row.key} style={{ color: COLORS[row.key] }} title={point ? `${row.label} · ${fullUsd(point.value)}` : '해당 날짜 관측값 없음'}><i className={styles.dot} />{row.label} {pct(point?.relative ?? null)}{point ? ` · ${usd(point.value)}` : ''}</span> })}
              </div>
              <label className={styles.scrubber}>날짜 탐색<input aria-label="관측 날짜 탐색" type="range" min={0} max={Math.max(0, dates.length - 1)} value={activeIndex} disabled={dates.length < 2} onChange={event => setCursor(Number(event.target.value))} /></label>
            </> : <div className={styles.chartEmpty}><strong>비교할 이력이 아직 충분하지 않습니다.</strong><p>없는 관측값을 만들지 않습니다. 다른 기간을 선택하거나 원본 데이터를 다시 불러오세요.</p><button className={styles.reset} onClick={onRetry}>데이터 다시 조회</button></div>}
            <p className={styles.chartNote}>상단은 최신 수집값, 차트는 공통 관측일 기준입니다. 동행은 자금 이동의 증거가 아닙니다.</p>
          </div>
        </div>}
        <div className={styles.watch}><strong>02 / 무엇이 바뀌면 달라질까?</strong><p>{initialLoading ? '공급·평가액·가격 이력을 대조하고 있습니다.' : analysis.watch}</p></div>
      </div>
      {!initialLoading && <div className="mt-6">
          <div className={styles.indicatorGrid}>
            {analysis.indicators.map((indicator, index) => <div className={styles.indicator} key={`${indicator.label}-${index}`}><h4>{indicator.label}<span>{indicator.value != null && Number.isFinite(indicator.value) ? `${indicator.value.toLocaleString('ko-KR', { maximumFractionDigits: 2 })}${indicator.unit}` : '—'}</span></h4><p>{indicator.meaning}</p><code>{indicator.formula}</code></div>)}
          </div>
      </div>}
      {parity && analysis.scenario && <section className="my-5 border border-[#2a4145] rounded-xl bg-[#122428] p-5 grid md:grid-cols-2 gap-5 items-center">
        <div>
          <h3 className="font-semibold">다음 관측의 예치액 기준선</h3>
          <p className="text-xs text-[#a8bfc1] my-2">{analysis.scenario.date} UTC 가정 · {days}일 이동 구간 · 예측값 아님</p>
          <label className="flex gap-3 items-center text-sm">공급 변동 가정 <strong className="text-[#d6ec85]">{pct(supplyMove)}</strong><button className="ml-auto border border-[#486064] px-2 py-1 rounded text-xs" onClick={()=>setSupplyMove(0)}>변동 없음</button></label>
          <input aria-label="다음 날 스테이블코인 공급 변동률" className="w-full accent-[#d6ec85] mt-3" type="range" min="-2" max="2" step="0.1" value={supplyMove} onChange={e=>setSupplyMove(Number(e.target.value))}/>
          <div className="flex justify-between text-xs text-[#a8bfc1]"><span>−2%</span><span>+2%</span></div>
        </div>
        <div aria-live="polite"><p className="text-sm">두 변화율이 같아지는 DeFi 예치액</p>
          <strong className="text-2xl text-[#d6ec85]">{usd(parity.target)}</strong> <span className="text-sm">최근 공통일 대비 {pct(parity.move)}</span>
          <p className="mt-2 text-xs leading-5 text-[#a8bfc1]">이 수준을 넘으면 예치 확산 격차가 양수입니다. 다음 구간의 첫날 예치액에 공급액의 기말·기초 비율을 곱했습니다. 실제 입금 필요액은 아닙니다.</p>
        </div>
      </section>}
      {!initialLoading && <section className="my-5" aria-live="polite" aria-label="유사 국면 이후 BTC 수익률">
        <h3 className="font-semibold">비슷한 자금 흐름 이후 BTC 수익률</h3>
        {!analysis.history ? <p className="mt-2 text-sm text-[#a8bfc1]">비교 판단 보류 · {analysis.quality}</p> : <>
          <p className="my-2 text-sm text-[#a8bfc1]">직전 {days}일간 공급과 TVL의 변화 방향(증가·보합·감소)이 각각 지금과 같았던 시점을 전체 기간과 비교합니다.</p>
          <div className="grid md:grid-cols-2 gap-3 mt-4">
            {analysis.history.map(({horizon, similar, all}) => (
              <div key={horizon} className="rounded-xl border border-[#2a4145] bg-[#122428] p-4">
                <h4 className="font-semibold">BTC · {horizon}일 후</h4>
                <div className="grid grid-cols-2 gap-2 my-3">
                  {([['유사 국면', similar], ['전체 기간', all]] as const).map(([label, {count, stats}]) => (
                    <div key={label}>
                      <p className="text-xs text-[#a8bfc1]">{label} · {count}건</p>
                      <p className="my-1 text-xs">중앙값 <strong className="text-lg tabular-nums">{pct(stats?.median ?? null)}</strong></p>
                      <p className="text-xs leading-5 text-[#a8bfc1]">{stats ? `최소 ${pct(stats.min)} ~ 최대 ${pct(stats.max)}` : '표본 부족'}</p>
                    </div>
                  ))}
                </div>
                <p className="border-t border-[#2a4145] pt-3 text-sm text-[#d6ec85]">
                  {similar.stats && all.stats
                    ? `전체 대비 중앙값 차이 ${(similar.stats.median - all.stats.median).toLocaleString('ko-KR', {signDisplay:'exceptZero', minimumFractionDigits:2, maximumFractionDigits:2})}%p`
                    : `판단 보류 · 유사 국면 최소 ${minimumSamples}건 필요`}
                </p>
              </div>
            ))}
          </div>
          <p className="mt-3 text-xs leading-5 text-[#a8bfc1]">첫 공통 관측일에서 {days}일 뒤부터 7일·30일 간격으로 각각 표본을 잡아 수익률 구간이 겹치지 않습니다. 당시까지 공통 관측이 90% 이상이고 시작·종료일과 수익률 계산일의 자료가 있는 경우만 포함합니다. 전체 기간에는 유사 국면도 포함됩니다. 과거 결과는 예측이 아닙니다.</p>
        </>}
      </section>}
      <details className={styles.method}>
        <summary><span>숫자의 근거 · 계산식과 데이터 출처</span><span>{analysis.lag != null ? `기준일 ${analysis.lag}일 지연` : '기준일 미확인'}</span></summary>
        <div className={styles.methodBody}>
          <p>상대 변화율 = (관측값 ÷ 해당 기간의 시작값 − 1) × 100. 공급·TVL은 USD 규모, BTC는 USD 가격입니다. TVL은 자산 가격에 따라 달라지므로 순유입과 같지 않습니다. 결측값은 0으로 대체하지 않습니다.</p>
          <p>{analysis.quality}</p>
          <div className={styles.sources}><span>원본 출처 확인</span><a href="https://defillama.com/stablecoins" target="_blank" rel="noopener noreferrer">DefiLlama · 스테이블코인</a><a href="https://defillama.com/" target="_blank" rel="noopener noreferrer">DefiLlama · TVL</a><a href="https://www.coingecko.com/en/coins/bitcoin" target="_blank" rel="noopener noreferrer">CoinGecko · BTC</a><a href="https://www.cryptocompare.com/coins/btc/overview/USD" target="_blank" rel="noopener noreferrer">CryptoCompare · BTC 대체 소스</a></div>
        </div>
      </details>
    </section>
  )
}
