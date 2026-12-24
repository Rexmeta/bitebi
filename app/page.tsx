'use client'

import Link from 'next/link'
import { useEffect, useMemo, useState } from 'react'
import { analyzeFlow, parityLevel } from '@/lib/flowLens'
import AdBanner from './components/AdBanner'
import { focusFonts } from './components/focusFonts'
import { HomeJsonLd } from './components/JsonLd'
import type { DefiStatsData, StablecoinData } from './money-tracker/hooks/useMoneyTrackerData'
import styles from './FocusHome.module.css'

type Period = 7 | 30 | 90
type Korea = {
  kimchiPremium?: { value: number | null; upbitKrw: number | null; coinbaseUsd: number | null; usdKrw: number | null } | null
  marketShare?: { upbit: number | null; bithumb: number | null } | null
  lastUpdated?: string
}
type Source<T> = { state: 'loading' | 'ok' | 'error'; data: T | null; stale: boolean }
type Analysis = ReturnType<typeof analyzeFlow>

const periods: Period[] = [7, 30, 90]
const amounts = [1_000_000, 10_000_000, 100_000_000]
const rowCopy = {
  supply: { name: '스테이블코인', note: '달러 가치에 맞춘 코인의 총량', href: '/money-tracker/stablecoin-supply' },
  tvl: { name: 'DeFi 예치액', note: '탈중앙 금융에 맡긴 자산 가치', href: '/money-tracker/defi-tvl' },
  btc: { name: '비트코인 가격', note: '시장이 매긴 달러 가격', href: '/money-tracker/btc-price' },
}

const isNumber = (value: unknown): value is number => typeof value === 'number' && Number.isFinite(value)
const signed = (value: number, digits = 2) => {
  const text = Math.abs(value).toFixed(digits)
  return `${Number(text) === 0 ? '' : value > 0 ? '+' : '−'}${text}%`
}
const direction = (value: number) => Math.sign(Number(value.toFixed(2)))
const day = (iso: string) => `${Number(iso.slice(5, 7))}월 ${Number(iso.slice(8, 10))}일`
const won = (value: number) => `${Math.round(value).toLocaleString('ko-KR')}원`
const amountLabel = (value: number) => value === 100_000_000 ? '1억원' : `${(value / 10_000).toLocaleString('ko-KR')}만원`
const usd = (value: number, btc = false) => btc
  ? `$${value.toLocaleString('en-US', { maximumFractionDigits: 0 })}`
  : `${(value / 100_000_000).toLocaleString('ko-KR', { maximumFractionDigits: 0 })}억 달러`

function niceLimit(value: number) {
  return [1, 2, 5, 10, 20, 50, 100, 200, 500, 1000].find(step => step >= value) ?? Math.ceil(value / 1000) * 1000
}

function plainVerdict(analysis: Analysis) {
  const [s, t, b] = analysis.rows.map(row => row.change)
  if (!analysis.history || s === null || t === null || b === null) return null
  const supply = direction(s), deposits = direction(t), price = direction(b)
  const first = `스테이블코인 공급 ${supply>0?'증가':supply<0?'감소':'보합'}`
  const second = price > 0 ? '비트코인 상승' : price < 0 ? '비트코인 하락' : '비트코인 보합'
  const money = `달러 연동 스테이블코인 공급 변화율은 ${signed(s)}, DeFi 예치액 변화율은 ${signed(t)}입니다.`
  const use = deposits < 0 ? '예치액 감소에는 자산 가격 하락도 반영됩니다.' : '예치액은 자산 가격에 따라서도 변합니다.'
  const caution = supply <= 0 && price > 0 ? '가격 상승을 새 달러 유입의 결과로 보기는 어렵습니다.'
    : supply > 0 && price <= 0 ? '늘어난 달러가 아직 비트코인 가격 상승으로 이어지지는 않았습니다.'
      : supply > 0 ? '자금과 가격이 같은 방향입니다. 다만 하나가 다른 하나의 원인이라는 뜻은 아닙니다.'
        : '새 자금이 시장을 떠받친다는 신호는 아직 보이지 않습니다.'
  return { first, second, body: `${money} ${use} ${caution}` }
}

function Scale({ limit }: { limit: number }) {
  return (
    <div className={styles.scale} aria-hidden="true">
      <svg viewBox="0 0 100 10" preserveAspectRatio="none">
        <path d={Array.from({ length: 41 }, (_, i) => `M${i * 2.5} 10V${i % 10 === 0 ? 0 : i % 5 === 0 ? 4 : 7}`).join('')} vectorEffect="non-scaling-stroke" />
      </svg>
      {[-1, -.5, 0, .5, 1].map(step => (
        <span key={step} style={{ left: `${50 + step * 50}%` }}>{step > 0 ? '+' : step < 0 ? '−' : ''}{Math.abs(step * limit)}%</span>
      ))}
    </div>
  )
}

function FlowInstrument({ analysis }: { analysis: Analysis }) {
  const [cursor, setCursor] = useState<number | null>(null)
  const dates = analysis.rows.find(row => row.series.length)?.series ?? []
  const last = Math.max(0, dates.length - 1)
  const index = Math.min(cursor ?? last, last)
  const paths = analysis.rows.map(row => row.start === null ? [] : row.series.map(point => (point.value / row.start! - 1) * 100))
  const limit = niceLimit(Math.max(1, ...paths.flat().map(Math.abs)))
  const current = dates[index]?.date

  return (
    <div className={styles.instrument}>
      <div className={styles.scaleRow}>
        <span>기간 첫날 대비</span>
        <Scale limit={limit} />
        <span />
      </div>
      {analysis.rows.map((row, rowIndex) => {
        const copy = rowCopy[row.key]
        const path = paths[rowIndex]
        const value = path[index]
        const ready = isNumber(value)
        const quote = row.series[index]?.value
        return (
          <Link href={copy.href} className={`${styles.track} ${row.key === 'btc' ? styles.price : ''}`} key={row.key}>
            <span className={styles.trackName}><strong>{copy.name}</strong><small>{copy.note}</small></span>
            <span className={styles.rail} aria-hidden="true">
              <i className={styles.zero} />
              {ready && <>
                <svg viewBox="0 0 100 10" preserveAspectRatio="none">
                  <path d={path.slice(0, index + 1).map(v => `M${50 + v / limit * 50} 1V9`).join('')} vectorEffect="non-scaling-stroke" />
                </svg>
                <i className={styles.bar} style={{ transform: `scaleX(${value / limit})` }} />
                <i className={styles.marker} style={{ transform: `translateX(${value / limit * 50}%)` }} />
              </>}
            </span>
            <span className={styles.reading}>
              <b>{ready ? signed(value) : '자료 부족'}</b>
              <small>{isNumber(quote) ? usd(quote, row.key === 'btc') : '현재 값 없음'}</small>
            </span>
          </Link>
        )
      })}
      {last > 0 && current && (
        <div className={styles.scrubber}>
          <label htmlFor="flow-day">날짜를 밀어 변화를 따라가세요</label>
          <div>
            <input id="flow-day" type="range" min={0} max={last} value={index}
              aria-valuetext={day(current)}
              onChange={event => setCursor(Number(event.target.value))} />
            <p aria-hidden="true"><span>{day(dates[0].date)}</span><span>{day(dates[last].date)}</span></p>
          </div>
          <output htmlFor="flow-day">{day(current)}</output>
        </div>
      )}
    </div>
  )
}

function KoreaGauge({ source, retry }: { source: Source<Korea>; retry: () => void }) {
  const [amount, setAmount] = useState(amounts[1])
  if (source.state === 'loading') return <div className={styles.koreaLoading} role="status"><span className="sr-only">국내 가격을 불러오는 중</span><i /><i /></div>
  const quote = source.data?.kimchiPremium
  const premium = quote?.value
  if (!quote || !isNumber(premium) || !isNumber(quote.upbitKrw) || !isNumber(quote.coinbaseUsd) || !isNumber(quote.usdKrw)
    || quote.upbitKrw <= 0 || quote.coinbaseUsd <= 0 || quote.usdKrw <= 0) {
    return (
      <div className={styles.empty}>
        <h3>국내외 가격 차이를 잴 수 없습니다</h3>
        <p>국내 가격, 해외 가격, 환율이 모두 있어야 비교할 수 있습니다. 하나라도 비면 0%로 표시하지 않습니다.</p>
        <button type="button" onClick={retry}>다시 불러오기</button>
      </div>
    )
  }
  const foreign = quote.coinbaseUsd * quote.usdKrw
  const limit = niceLimit(Math.max(5, Math.abs(premium)))
  const difference = amount - amount / (1 + premium / 100)
  const dir = direction(premium)
  const upbit = source.data?.marketShare?.upbit
  const bithumb = source.data?.marketShare?.bithumb
  const hasShare = isNumber(upbit) && isNumber(bithumb) && upbit > 0 && bithumb > 0
  const from = Math.min(50, 50 + premium / limit * 50)

  return (
    <div>
      <p className={styles.koreaVerdict}>
        {dir === 0 ? '한국과 해외 가격이 거의 같습니다' : <>한국에서 <em>{Math.abs(premium).toFixed(2)}%</em> {dir > 0 ? '더 비쌉니다' : '더 쌉니다'}</>}
      </p>
      <div className={styles.caliper} role="img" aria-label={`해외 가격을 0으로 볼 때 한국 가격은 ${signed(premium)}`}>
        <Scale limit={limit} />
        <div className={styles.beam}>
          <i className={styles.gap} style={{ left: `${from}%`, width: `${Math.abs(premium) / limit * 50}%` }} />
          <i className={styles.fixedJaw} />
          <i className={styles.jaw} style={{ transform: `translateX(${premium / limit * 50}%)` }} />
        </div>
        <div className={styles.quotes} aria-hidden="true">
          <p><small>해외 가격, 원화 환산</small><b>{won(foreign)}</b></p>
          <p><small>업비트 가격</small><b>{won(quote.upbitKrw)}</b></p>
        </div>
      </div>
      <div className={styles.cost}>
        <fieldset>
          <legend>한국에서 살 금액</legend>
          {amounts.map(value => (
            <button type="button" key={value} aria-pressed={amount === value} onClick={() => setAmount(value)}>{amountLabel(value)}</button>
          ))}
        </fieldset>
        <p aria-live="polite">같은 수량을 해외 가격으로 계산하면 <strong>{won(Math.abs(difference))}</strong> {difference >= 0 ? '적게' : '더'} 듭니다. 수수료와 송금 비용은 뺀 값입니다.</p>
      </div>
      {hasShare && <p className={styles.share}>국내 두 거래소의 하루 거래액 중 업비트 {upbit.toFixed(1)}%, 빗썸 {bithumb.toFixed(1)}%</p>}
    </div>
  )
}

function History({ analysis }: { analysis: Analysis }) {
  const record = analysis.history?.find(item => item.horizon === 30 && item.similar.stats)
    ?? analysis.history?.find(item => item.similar.stats)
  const stats = record?.similar.stats
  if (!record || !stats) return <p className={styles.quiet}>공급과 예치 자금이 지금과 같은 방향이던 과거 사례가 3번 미만입니다. 비교는 보류합니다.</p>
  const limit = niceLimit(Math.max(Math.abs(stats.min), Math.abs(stats.max), 1))
  const at = (value: number) => 50 + value / limit * 50
  return (
    <>
      <p className={styles.bigNumber}>{signed(stats.median, 1)}</p>
      <p>공급과 예치 자금이 지금과 같은 방향이던 {record.similar.count}번, {record.horizon}일 뒤 비트코인 수익률의 가운데 값입니다.</p>
      <div className={styles.range} role="img" aria-label={`최저 ${signed(stats.min, 1)}, 최고 ${signed(stats.max, 1)}`}>
        <i style={{ left: `${at(stats.min)}%`, width: `${at(stats.max) - at(stats.min)}%` }} />
        <b style={{ left: `${at(stats.median)}%` }} />
      </div>
      <p className={styles.rangeText}><span>최저 {signed(stats.min, 1)}</span><span>최고 {signed(stats.max, 1)}</span></p>
      <p className={styles.quiet}>표본이 적고 결과 폭이 넓습니다. 예측값이 아닙니다.</p>
    </>
  )
}

export default function HomePage() {
  const [period, setPeriod] = useState<Period>(30)
  const [attempt, setAttempt] = useState(0)
  const [stable, setStable] = useState<Source<StablecoinData>>({ state: 'loading', data: null, stale: false })
  const [defi, setDefi] = useState<Source<DefiStatsData>>({ state: 'loading', data: null, stale: false })
  const [korea, setKorea] = useState<Source<Korea>>({ state: 'loading', data: null, stale: false })

  useEffect(() => {
    const controller = new AbortController()
    let live = true
    const timer = setTimeout(() => controller.abort(), 30_000)
    async function load<T>(url: string, set: (value: Source<T>) => void) {
      set({ state: 'loading', data: null, stale: false })
      try {
        const response = await fetch(url, { signal: controller.signal })
        let body = await response.json()
        // SWR serves the previous snapshot immediately while refreshing in the background.
        for (const delay of [1800, 4000, 8000]) {
          if (!live || !body.stale || !body.revalidating) break
          await new Promise(resolve=>setTimeout(resolve,delay))
          if (!live || controller.signal.aborted) break
          try {
            const fresh = await fetch(url, {signal:controller.signal,cache:'no-store'})
            if (!fresh.ok) break
            body = await fresh.json()
          } catch { break }
        }
        // The stablecoin endpoint returns its payload at the top level.
        const data = body.data ?? body
        if (!response.ok || body.success === false || body.error || !data) throw new Error('Unavailable')
        const stale = Boolean(body.stale ?? data.stale)
        if (live) set({ state: 'ok', data: { ...data, stale }, stale })
      } catch {
        if (live) set({ state: 'error', data: null, stale: false })
      }
    }
    void Promise.all([
      load<StablecoinData>('/api/stablecoins', setStable),
      load<DefiStatsData>('/api/defi-stats', setDefi),
      load<Korea>('/api/korea', setKorea),
    ]).finally(() => clearTimeout(timer))
    return () => { live = false; clearTimeout(timer); controller.abort() }
  }, [attempt])

  const loading = stable.state === 'loading' || defi.state === 'loading'
  const analysis = useMemo(() => loading ? null : analyzeFlow(stable.data, defi.data, period), [loading, stable.data, defi.data, period])
  const verdict = analysis && plainVerdict(analysis)
  const retry = () => setAttempt(value => value + 1)
  const target = analysis?.scenario ? parityLevel(analysis.scenario, 0).target : null
  const koreaTime = korea.data?.lastUpdated ? new Date(korea.data.lastUpdated) : null

  return (
    <div className={`${focusFonts} ${styles.page}`}>
      <HomeJsonLd />
      <section aria-labelledby="diagnosis-title">
        <div className={styles.topline}>
          <h1 id="diagnosis-title">오늘의 시장 진단</h1>
          <fieldset className={styles.periods}>
            <legend className="sr-only">진단 기간</legend>
            <i aria-hidden="true" style={{ transform: `translateX(${periods.indexOf(period) * 100}%)` }} />
            {periods.map(value => <button type="button" key={value} aria-pressed={period === value} onClick={() => setPeriod(value)}>{value}일</button>)}
          </fieldset>
        </div>

        {!analysis ? (
          <div className={styles.loading} role="status">
            <span className="sr-only">세계 자금 흐름을 불러오는 중</span>
            <i /><i /><div><b /><b /><b /></div>
          </div>
        ) : (
          <>
            <div className={styles.verdict} aria-live="polite">
              <h2>{verdict ? <><span>{verdict.first}</span> <span>{verdict.second}</span></> : <><span>자료 부족으로</span> <span>시장 진단 보류</span></>}</h2>
              <div>
                <p>{verdict?.body ?? `${analysis.quality}. 비교할 수 있는 수치만 아래에 표시합니다.`}</p>
                <small>{analysis.asOf ? `${day(analysis.asOf)} 공통 관측일, 최근 ${period}일 비교` : '확인된 기준일 없음'}</small>
                {!verdict && <button type="button" onClick={retry}>다시 불러오기</button>}
              </div>
            </div>
            <FlowInstrument key={period} analysis={analysis} />
          </>
        )}
      </section>

      <section className={styles.korea} aria-labelledby="korea-title">
        <div className={styles.koreaIntro}>
          <h2 id="korea-title">그렇다면 한국은?</h2>
          <p>업비트와 코인베이스의 비트코인 가격을 원화로 비교합니다. 해외 가격 대비 국내 가격 차이가 김치프리미엄입니다.</p>
          {koreaTime && Number.isFinite(koreaTime.getTime()) && (
            <small>{koreaTime.toLocaleString('ko-KR', { timeZone: 'Asia/Seoul', month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit' })} 기준{korea.stale ? ', 갱신 지연' : ''}</small>
          )}
          <Link href="/money-tracker/korea" className={styles.textLink}>한국 시장 자세히 보기</Link>
        </div>
        <KoreaGauge source={korea} retry={retry} />
      </section>

      {analysis && (
        <section className={styles.next} aria-labelledby="next-title">
          <h2 id="next-title">판단을 바꿀 숫자</h2>
          <div className={styles.watch}>
            <h3>다음 날 확인할 기준</h3>
            {target !== null ? <>
              <p className={styles.bigNumber}>{usd(target)}</p>
              <p>스테이블코인 총량이 그대로라면, DeFi 예치액이 이 선을 넘을 때 증가 속도도 스테이블코인 공급을 앞섭니다.</p>
              <p className={styles.quiet}>DeFi 예치액은 코인 가격이 올라도 늘어날 수 있습니다.</p>
            </> : <p className={styles.quiet}>공통 자료가 충분할 때 다음 기준을 계산합니다.</p>}
            <Link href="/money-tracker#watchlist" className={styles.primary}>관심 목록에서 지표 선택</Link>
          </div>
          <div className={styles.past}>
            <h3>비슷했던 때, 그다음은</h3>
            <History analysis={analysis} />
          </div>
          <nav aria-label="다음 분석" className={styles.paths}>
            <Link href="/money-tracker"><b>자금이 어디로 움직였나</b><span>자금 흐름</span></Link>
            <Link href="/money-tracker/compare?a=stablecoin-supply&b=btc-price"><b>공급과 비트코인은 함께 움직였나</b><span>지표 비교</span></Link>
            <Link href="/stablecoins"><b>어떤 스테이블코인이 늘었나</b><span>스테이블코인</span></Link>
          </nav>
        </section>
      )}
      <AdBanner ready={Boolean(verdict) && korea.state === 'ok'} />
    </div>
  )
}
