import { analyticsConsent, type Browser } from './consent'
import { METRICS } from './metrics'

export const validMeasurementId = (value?:string):value is string => /^G-[A-Z0-9]{4,20}$/.test(value || '')
const id = process.env.NEXT_PUBLIC_GA4_ID
const pages = new Set(['news','money-tracker','daily-report','glossary','topic','fear-greed','stablecoins','whale-tracker','trending','youtube','social','contact','terms','privacy','about'])
export function pageInfo(path:string) {
  const [,section,slug] = path.split(/[?#]/)[0].split('/')
  if (!section) return {type:'home',path:'/'}
  if (section==='money-tracker' && slug && (Object.hasOwn(METRICS,slug) || ['compare','global-equity','korea'].includes(slug))) {
    return {type:Object.hasOwn(METRICS,slug)?'metric':slug,path:`/${section}/${slug}`}
  }
  if (!slug && pages.has(section)) return {type:section,path:`/${section}`}
  if (slug && ['daily-report','brief','topic','glossary','coin','news','stablecoins','embed'].includes(section)) {
    return {type:`${section}_detail`,path:`/${section}/detail`}
  }
  return {type:'other',path:'/other'}
}

type EventName = 'mt_kpi_card_click'|'mt_watchlist_add'|'mt_watchlist_alert_set'|'mt_compare_render'|'mt_export_click'|'related_open'|'scroll_depth'|'slot_state'|'web_vital'
type Params = {metric?:string;second?:string;format?:'csv'|'json'|'png';destination?:string;depth?:number;slot?:string;state?:'requested'|'filled'|'unfilled'|'failed';vital?:string;value?:number}
type Gtag = (...args:unknown[])=>void
type Client = Browser & Window & {gtag?:Gtag;dataLayer?:unknown[];[key:`ga-disable-${string}`]:boolean}

// Never forward arbitrary event fields, query strings, titles, or user-entered alert values.
function safeParams(p:Params) {
  const fields:Record<string,string|number>={}
  for(const key of ['metric','second'] as const) {
    const name=p[key]
    if (name && Object.hasOwn(METRICS,name)) fields[key]=name
  }
  if (p.destination) fields.next_type=pageInfo(p.destination).type
  if (p.format && ['csv','json','png'].includes(p.format)) fields.format=p.format
  if (p.depth && [25,50,75,90].includes(p.depth)) fields.depth=p.depth
  if (p.slot && /^\d{10}$/.test(p.slot) && p.state && ['requested','filled','unfilled','failed'].includes(p.state)) {
    fields.slot=p.slot; fields.slot_status=p.state
  }
  if (p.vital && ['LCP','CLS','INP'].includes(p.vital) && typeof p.value==='number' && Number.isFinite(p.value)) {
    fields.vital=p.vital; fields.vital_value=p.value
  }
  return fields
}

export function createCollector(client:Client, measurement?:string) {
  let configured=false, current='', viewed=false, previous='', initial=''
  const depths=new Set<number>()
  const disabled=`ga-disable-${measurement}` as const
  function permitted() {
    if (!validMeasurementId(measurement)) return false
    const allowed=analyticsConsent(client)==='granted'
    client[disabled]=!allowed
    return allowed
  }
  function sync() {
    if (!permitted() || !current || viewed) return
    const info=pageInfo(current)
    const location=client.location.origin+info.path
    const context={page_location:location,page_title:info.type,page_type:info.type,page_referrer:previous,send_to:measurement}
    if (!configured) {
      client.dataLayer ||= []
      client.gtag ||= function(){client.dataLayer!.push(arguments)}
      client.gtag('js',new Date())
      client.gtag('config',measurement,{...context,send_page_view:false,allow_google_signals:false,allow_ad_personalization_signals:false})
      if (!client.document.getElementById('bitebi-ga4')) {
        const script=client.document.createElement('script')
        script.id='bitebi-ga4';script.async=true;script.referrerPolicy='origin'
        script.src=`https://www.googletagmanager.com/gtag/js?id=${measurement}`
        script.onerror=()=>console.warn('GA4 loader unavailable')
        client.document.head.appendChild(script)
      }
      configured=true
    }
    client.gtag!('event','page_view',context)
    previous=location
    viewed=true
  }
  return {
    sync,
    visit(path:string) {
      const next=path.split(/[?#]/)[0]
      if(!initial) {
        initial=next
        try { previous=new URL(client.document.referrer).origin } catch { previous='' }
      }
      if(next!==current) { current=next; viewed=false; depths.clear() }
      sync()
    },
    send(name:EventName,p:Params={}) {
      if(!current || !permitted()) return
      sync()
      if(name==='scroll_depth' && p.depth) {
        if(depths.has(p.depth)) return
        depths.add(p.depth)
      }
      const info=pageInfo(name==='web_vital'?initial:current)
      client.gtag!('event',name,{...safeParams(p),page_type:info.type,page_location:client.location.origin+info.path,page_title:info.type,page_referrer:'',send_to:measurement})
    },
  }
}
let collector:ReturnType<typeof createCollector> | undefined
export function getCollector() {
  if(typeof window==='undefined'||process.env.NODE_ENV!=='production'||!validMeasurementId(id)) return
  return collector ||= createCollector(window as unknown as Client,id)
}
export function trackEvent(name:EventName,params:Params={}) {
  try { getCollector()?.send(name,params) } catch { console.warn('Analytics unavailable') }
}
