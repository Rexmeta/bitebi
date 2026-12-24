'use client'
import { usePathname } from 'next/navigation'
import Link from 'next/link'
import { trackEvent } from '@/lib/analytics'
import { getMetric } from '@/lib/metrics'

type NextLink = {title:string;href:string}
export default function MarketNext({reading}:{reading:NextLink[]}) {
  const path=usePathname()
  if(path==='/') return null
  if(!/^\/$|^\/(money-tracker|stablecoins|coin|daily-report|topic|glossary|brief|fear-greed|news)(\/|$)/.test(path)) return null
  const metric=path.startsWith('/money-tracker/') && getMetric(path.split('/')[2])
  const a=metric && metric.historySelector!==undefined?metric.id:'stablecoin-supply'
  const b=a==='btc-price'?'stablecoin-supply':'btc-price'
  const links=[
    {title:b==='btc-price'?'BTC 가격':'스테이블코인 공급량',href:`/money-tracker/${b}`},
    {title:'지표 비교 차트',href:`/money-tracker/compare?a=${a}&b=${b}`},
    {title:'관심 지표 등록',href:'/money-tracker#watchlist'},
    {title:'스테이블코인 비교',href:'/stablecoins'},
  ].filter(item=>item.href.split('?')[0]!==path)
  return <section aria-label="시장 탐색" className="my-8 grid md:grid-cols-2 gap-6 border-t border-[#30363d] pt-6">
    {[links,reading.filter(r=>r.href!==path).slice(0,3)].map((group,index)=>group.length>0 && <div key={index}>
      <h2 className="mb-2 font-bold text-teal-300">{index?'다음 읽을거리':'시장 데이터 더 보기'}</h2>
      {group.map(({title,href})=><Link key={href} className="flex justify-between items-center min-h-11 gap-3 text-sm text-gray-200 hover:text-yellow-300 border-b border-gray-800 py-2" href={href} onClick={()=>trackEvent('related_open',{destination:href})}>{title}<span aria-hidden>→</span></Link>)}
    </div>)}
  </section>
}
