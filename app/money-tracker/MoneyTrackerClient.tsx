'use client'

import React, { useEffect, useRef, useState } from 'react'
import AffiliateCta from '../components/AffiliateCta'
import RelatedContent, { getRelatedLinks } from '../components/RelatedContent'
import { useMoneyTrackerData } from './hooks/useMoneyTrackerData'
import FlowDesk from './components/FlowDesk'
import OverviewTab from './components/OverviewTab'
import MoneySupplyTab from './components/MoneySupplyTab'
import MetricsTab from './components/MetricsTab'
import MacroTab from './components/MacroTab'
import AnalysisTab from './components/AnalysisTab'
import InsightsTab from './components/InsightsTab'
import { ErrorState } from './components/ErrorState'
import styles from './FlowDesk.module.css'

const TABS = [
  { key: 'overview', label: '흐름 개요' },
  { key: 'insights', label: '인사이트' },
  { key: 'money-supply', label: '통화량' },
  { key: 'metrics', label: '핵심 지표' },
  { key: 'macro', label: '매크로' },
  { key: 'analysis', label: '분석 도구' },
]

const MoneyTrackerPage = ({ aiSummary }: { aiSummary?: React.ReactNode }) => {
  const [activeTab, setActiveTab] = useState('overview')
  const [notification, setNotification] = useState<string | null>(null)
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null)
  const { stablecoinData, monetaryData, defiStats, fearGreedData, loading, error, lastFetchTime, signals, monetaryStatus, monetaryError, sourceStatus, refetch } = useMoneyTrackerData()

  useEffect(() => {
    const watch = () => { if (window.location.hash === '#watchlist') setActiveTab('overview') }
    watch()
    window.addEventListener('hashchange', watch)
    const handler = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement
      if (target.isContentEditable || ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName)) return
      if ((event.ctrlKey || event.metaKey) && /^[1-6]$/.test(event.key)) {
        event.preventDefault()
        setActiveTab(TABS[Number(event.key) - 1].key)
      }
    }
    window.addEventListener('keydown', handler)
    return () => { window.removeEventListener('hashchange', watch); window.removeEventListener('keydown', handler); if (timer.current) clearTimeout(timer.current) }
  }, [])

  const refresh = (force = false) => {
    refetch(force ? { force: true } : undefined)
    setNotification(force ? '원본 소스에 데이터를 다시 요청했습니다.' : '최신 데이터를 확인하고 있습니다.')
    if (timer.current) clearTimeout(timer.current)
    timer.current = setTimeout(() => setNotification(null), 4000)
  }

  useEffect(() => {
    if (activeTab !== 'overview' || window.location.hash !== '#watchlist' || loading) return
    const id = window.setTimeout(() => document.getElementById('watchlist')?.scrollIntoView({ block: 'start', behavior: 'smooth' }), 150)
    return () => window.clearTimeout(id)
  }, [activeTab, loading])

  const totalStable = stablecoinData?.totalSupply ?? defiStats?.totalStablecoinSupply
  const diagnostics = monetaryData?.diagnostics
  const estimated = !!(monetaryData?.globalM2Estimated || diagnostics?.globalM2Estimated)
  const missing = diagnostics?.missing ?? []
  const regions = monetaryData?.globalM2MissingRegions ?? diagnostics?.globalM2MissingRegions ?? []
  const lastUpdate = lastFetchTime ? new Date(lastFetchTime).toLocaleString('ko-KR', { timeZone:'Asia/Seoul', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit' }) : '첫 데이터 확인 중'
  const formatB = (value: number | null | undefined) => value != null && value > 0 ? `$${(value / 1e9).toFixed(2)}B` : '—'
  const seriesLabels: Record<string, string> = { usM2: '미국 M2', fedFunds: '연준 금리', globalM2: '글로벌 M2', regionalM2: '지역별 M2', sp500: 'S&P 500', nasdaq100: 'Nasdaq-100', gold: '금' }
  const regionLabels: Record<string, string> = { us: '미국', eu: '유로존', jp: '일본', uk: '영국' }

  const renderTabContent = () => {
    if (error && !stablecoinData && !monetaryData && !defiStats) return <ErrorState message={error} onRetry={refetch} />
    switch (activeTab) {
      case 'overview': return <><FlowDesk stablecoinData={stablecoinData} defiStats={defiStats} loading={loading} onRetry={() => refresh(true)} /><OverviewTab stablecoinData={stablecoinData} monetaryData={monetaryData} defiStats={defiStats} loading={loading} signals={signals} onRetry={refetch} monetaryStatus={monetaryStatus} monetaryError={monetaryError} sourceStatus={sourceStatus} /></>
      case 'insights': return <InsightsTab monetaryData={monetaryData} fearGreedData={fearGreedData} stablecoinData={stablecoinData} signals={signals} loading={loading} />
      case 'money-supply': return <MoneySupplyTab stablecoinData={stablecoinData} monetaryData={monetaryData} defiStats={defiStats} loading={loading} onRetry={refetch} />
      case 'metrics': return <MetricsTab defiStats={defiStats} stablecoinData={stablecoinData} loading={loading} onRetry={refetch} />
      case 'macro': return <MacroTab monetaryData={monetaryData} defiStats={defiStats} stablecoinData={stablecoinData} signals={signals} loading={loading} onRetry={refetch} />
      case 'analysis': return <AnalysisTab />
      default: return null
    }
  }

  return (
    <div className={styles.shell}>
      <header className={styles.header}>
        <div className={styles.wrap}>
          <div className={styles.topline}>
            <div className={styles.brand}>
              <svg className={styles.brandMark} viewBox="0 0 36 42" fill="none" aria-hidden="true"><path d="M3 33V8h8v25H3Zm13-8V3h8v22h-8Zm13 13V15h5v23h-5Z" fill="currentColor" /><path d="m2 39 32-8" stroke="currentColor" strokeWidth="2" /></svg>
              <div><div className={styles.brandName}>bitebi<span>머니트래커</span></div><p>FOLLOW THE LIQUIDITY</p></div>
            </div>
            <div className={styles.headerActions}>
              <div className={styles.timestamp}><div className={styles.live}>{loading ? 'UPDATING' : 'DATA DESK'}</div><div>{lastUpdate}{lastFetchTime?' KST':''}</div></div>
              <a className={styles.watchLink} href="#watchlist" onClick={() => { setActiveTab('overview'); if (window.location.hash === '#watchlist') setTimeout(() => document.getElementById('watchlist')?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 100) }}>관심 목록 <span aria-hidden="true">↗</span></a>
              <button className={styles.refresh} disabled={loading} onClick={() => refresh()} aria-label="데이터 새로고침"><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true"><path d="M20 7v5h-5M4 17v-5h5" /><path d="M6.1 6.1a8.3 8.3 0 0 1 13.2 3M4.7 14.9a8.3 8.3 0 0 0 13.2 3" /></svg><span>새로고침</span></button>
            </div>
          </div>
          <div className={styles.ticker} aria-label="시장 원본 수치">
            <div className={styles.tickerItem}><span>스테이블 공급</span><strong>{formatB(totalStable)}</strong></div>
            <div className={styles.tickerItem}><span>DeFi TVL</span><strong>{formatB(defiStats?.currentTvl)}</strong></div>
            <div className={styles.tickerItem}><span>글로벌 M2</span>{monetaryStatus === 'loading' && !monetaryData ? <span className={styles.skeleton} style={{ width: 56, height: 13 }} aria-label="M2 로딩 중" /> : monetaryStatus === 'error' && !monetaryData ? <button onClick={() => refresh(true)}>재시도</button> : <strong>{monetaryData?.globalM2 ? `$${(monetaryData.globalM2 / 1e12).toFixed(2)}T` : '—'}</strong>}{estimated && <em>추정</em>}{monetaryStatus === 'error' && monetaryData && <button onClick={() => refresh(true)}>갱신 실패</button>}</div>
            <div className={styles.tickerItem}><span>연준 금리</span><strong>{monetaryData?.fedFundsRate != null ? `${monetaryData.fedFundsRate}%` : '—'}</strong></div>
            <div className={styles.tickerItem}><span>공포·탐욕</span><strong>{fearGreedData?.[0]?.value ?? '—'}</strong></div>
          </div>
        </div>
      </header>
      <div className={styles.wrap}>
        <nav className={styles.nav} aria-label="머니트래커 도구">
          <div className={styles.tabs} role="tablist" aria-label="분석 화면">{TABS.map((tab, index) => <button role="tab" id={`flow-tab-${tab.key}`} aria-controls="flow-tabpanel" aria-selected={activeTab === tab.key} key={tab.key} onClick={() => setActiveTab(tab.key)} onKeyDown={event => {
            if (!['ArrowRight', 'ArrowLeft', 'Home', 'End'].includes(event.key)) return
            event.preventDefault()
            const next = event.key === 'Home' ? 0 : event.key === 'End' ? TABS.length - 1 : (index + (event.key === 'ArrowRight' ? 1 : -1) + TABS.length) % TABS.length
            setActiveTab(TABS[next].key)
            document.getElementById(`flow-tab-${TABS[next].key}`)?.focus()
          }} tabIndex={activeTab === tab.key ? 0 : -1} className={`${styles.tab} ${activeTab === tab.key ? styles.tabActive : ''}`}>{tab.label}</button>)}</div>
          <span className={styles.navIndex}>LIQUIDITY INTELLIGENCE / 01—06</span>
        </nav>
        <details className={styles.quality}>
          <summary>통화량 데이터 품질 · {missing.length > 0 ? `${missing.length}개 지표 대체·지연` : '수집 상태 확인'}{estimated ? ' · M2 추정 포함' : ''}{diagnostics?.completeness != null ? ` · 완전성 ${diagnostics.completeness}%` : ''}</summary>
          <div className={styles.qualityBody}>
            <p>통화 데이터 소스: {diagnostics?.source ?? (monetaryData?.hasFredKey ? 'fred' : 'fallback')}. 완전성은 데이터 수집 비율이며 시장 방향이나 투자 확률을 뜻하지 않습니다.</p>
            {missing.length > 0 && <p>누락·대체 지표: {missing.map(key => seriesLabels[key] ?? key).join(', ')}</p>}
            {estimated && <p>글로벌 M2에 추정 보간이 포함되어 있습니다.{regions.length > 0 && ` 누락 지역: ${regions.map(region => regionLabels[region] ?? region).join(', ')}.`} 미국 M2 프록시 비율: 유로존 0.78 / 일본 0.36 / 영국 0.14.</p>}
            {monetaryError && <p>통화 데이터 상태: {monetaryError}{monetaryData ? ' · 직전 수치를 표시하고 있습니다.' : ''}</p>}
            <p>소스별 상태: {Object.entries(sourceStatus).map(([source, status]) => `${({ stablecoins: '스테이블코인', monetary: '통화량', defi: 'DeFi', fearGreed: '공포·탐욕' } as Record<string, string>)[source] ?? source} ${({ idle: '대기', loading: '조회 중', ok: '수집 완료', error: '오류' } as Record<string, string>)[status] ?? status}`).join(' / ')}</p>
            <button className={styles.refresh} disabled={loading} onClick={() => refresh(true)}>원본 데이터 다시 조회</button>
          </div>
        </details>
        <div className={styles.main} id="flow-tabpanel" role="tabpanel" aria-labelledby={`flow-tab-${activeTab}`} tabIndex={0}>
          {renderTabContent()}
          <AffiliateCta slot="chart" />
        </div>
        <div className="pb-8">{aiSummary}<div className="mt-6"><RelatedContent links={getRelatedLinks('/money-tracker')} /></div></div>
      </div>
      {notification && <div className={styles.toast} role="status">{notification}</div>}
    </div>
  )
}

export default MoneyTrackerPage
