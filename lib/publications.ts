import fs from 'node:fs'
import path from 'node:path'
import type {DailyReport, FlashBrief, GlossaryTerm, TopicArticle} from '../app/types/content'

export const sections = {
  dailyReports: ['daily-reports','daily-report'], flashBriefs: ['flash-briefs','brief'],
  glossaryTerms: ['glossary','glossary'], topics: ['topics','topic'],
} as const
type Records = { dailyReports: DailyReport; flashBriefs: FlashBrief; glossaryTerms: GlossaryTerm; topics: TopicArticle }
export type Section = keyof Records
export const root = path.join(process.cwd(),'public','content')
export function koreaDay(now = new Date()) { return new Date(now.getTime()+9*3600000).toISOString().slice(0,10) }
export function koreaTime(iso:string) {
  return new Date(iso).toLocaleString('ko-KR',{timeZone:'Asia/Seoul',dateStyle:'full',timeStyle:'short'})+' KST'
}
const text = (s:unknown) => typeof s==='string' && s.trim().length>0 && !/분석 중\.\.\.|생성 중\.\.\.|\b(?:N\/A|NaN|undefined)\b|목표가|수익 보장|가격 (?:상승|하락)이 확실/i.test(s)
const strings = (a:unknown) => Array.isArray(a) && a.every(text)
const positive = (v:unknown) => typeof v==='number' && Number.isFinite(v) && v>0
const percent = (v:number) => Number.isFinite(v) && v>=0 && v<=100
const validNews = (a:unknown) => Array.isArray(a) && a.every(n=>text(n?.title) && text(n?.source) && /^https?:\/\/[^\s]+$/i.test(n.link))

// Validate both new drafts and indexed documents before rendering or publishing.
export function validPublication(kind:Section, id:string, d:any):boolean {
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(id) || !d || typeof d.generatedAt!=='string' ||
      !Number.isFinite(Date.parse(d.generatedAt)) || Date.parse(d.generatedAt)>Date.now()) return false
  if(kind!=='flashBriefs' && !strings(d.seoKeywords)) return false
  if(kind==='glossaryTerms') return d.slug===id && [d.term,d.termKo,d.category,d.shortDefinition,d.fullExplanation,d.howItWorks].every(text) && strings(d.examples) && d.fullExplanation.length>=80
  if(!text(d.title)) return false
  if(kind==='topics') return d.slug===id && [d.keyword,d.keywordKo,d.introduction,d.mainContent,d.conclusion].every(text) && d.mainContent.length>=100 && validNews(d.relatedNews)
  if(d.date!==koreaDay(new Date(d.generatedAt))) return false
  if(kind==='flashBriefs') {
    const m=d.marketSnapshot
    return id===d.id && id===`${d.date}-${d.session}` && ['morning','afternoon'].includes(d.session) && strings(d.bullets) && d.bullets.length>=3 && text(d.emoji) && positive(m?.btcPrice) && Number.isFinite(m.btcChange) && positive(m.totalMarketCap) && percent(m.fearGreedIndex)
  }
  const m=d.marketOverview
  return id===d.date && [d.summary,d.btcAnalysis,d.ethAnalysis,d.marketOutlook].every(text) &&
    strings(d.keyEvents) && d.keyEvents.length>=1 && validNews(d.relatedNews) && positive(m?.totalMarketCap) &&
    positive(m.btcDominance) && percent(m.btcDominance) && percent(m.fearGreedIndex) && text(m.fearGreedLabel) &&
    [m.topGainers,m.topLosers].every(a=>Array.isArray(a) && a.every(c=>text(c?.id) && text(c.symbol) && Number.isFinite(c.change24h))) &&
    (!d.tldrEn || strings(d.tldrEn)) && (!d.faqEn || (Array.isArray(d.faqEn) && d.faqEn.every((f:any)=>text(f?.q)&&text(f.a))))
}

// The initial archive has no source snapshots. Preserve files but don't syndicate its
// unsubstantiated targets, technical signals, article URLs or forward-looking calls.
function archiveView(kind:Section, d:any) {
  if (d.generatedAt !== '2026-04-08T00:00:00.000Z') return d
  if (kind==='glossaryTerms') return {...d,examples:d.examples.filter((e:string)=>!e.includes('연 5%'))}
  if (kind==='topics') return {...d, title:'비트코인 ETF의 구조와 유의점', relatedNews:[], conclusion:'상품별 보수, 추적 오차와 기초 자산을 확인하세요. 상장 상품도 원금 손실 위험이 있습니다.'}
  if (kind==='dailyReports') return {...d, relatedNews:[], summary:`보관된 시장 자료에서 비트코인 점유율은 ${d.marketOverview.btcDominance}%, 공포·탐욕 지수는 ${d.marketOverview.fearGreedIndex}였습니다.`,
    keyEvents:['시가총액과 비트코인 점유율은 같은 시점의 시장 규모를 비교하는 지표입니다.','상승·하락 순위는 아래 보관 자료에 포함된 종목을 기준으로 합니다.'],
    btcAnalysis:'비트코인 점유율은 전체 암호화폐 시가총액 중 비트코인의 비중입니다. 점유율 하나로 자금 유입이나 가격 상승을 판단할 수 없습니다.',
    ethAnalysis:'이더리움의 거래량과 네트워크 활동은 이 자료에서 확인할 수 없습니다. 전체 시장의 심리 지수를 개별 종목의 매수 신호로 해석하지 마세요.',
    marketOutlook:'당시 자료에는 가격 전망을 검증할 수 있는 시계열이 없어 목표 가격을 제시하지 않습니다.'}
  if(kind==='flashBriefs') return {...d,bullets:[`비트코인 가격: $${d.marketSnapshot.btcPrice}`,`24시간 등락률: ${d.marketSnapshot.btcChange}%`,`공포·탐욕 지수: ${d.marketSnapshot.fearGreedIndex}/100`]}
  return d
}

export function published<K extends Section>(kind:K, directory=root) {
  let keys:unknown
  try { keys=JSON.parse(fs.readFileSync(path.join(directory,'index.json'),'utf8'))[kind] }
  catch { console.error('발행 인덱스를 읽지 못했습니다.'); return [] }
  if(!Array.isArray(keys)) return []
  const result: {id:string;href:string;data:Records[K];title:string}[]=[]
  for(const id of new Set(keys)) {
    if(typeof id!=='string'|| !/^[a-z0-9-]+$/.test(id)) continue
    try {
      const raw=JSON.parse(fs.readFileSync(path.join(directory,sections[kind][0],`${id}.json`),'utf8'))
      if(!validPublication(kind,id,raw)) throw Error('Invalid publication')
      const data=archiveView(kind,raw)
      result.push({id,href:`/${sections[kind][1]}/${id}`,data,title:data.title || `${data.termKo} (${data.term}) 뜻과 작동 원리`})
    } catch { console.error('발행 자료 누락 또는 형식 오류:',kind,id) }
  }
  return result.sort((a,b)=>Date.parse(b.data.generatedAt)-Date.parse(a.data.generatedAt))
}

export function publicationMeta(kind:Section,id:string) {
  const item=published(kind).find(row=>row.id===id)
  return item ? {title:item.title, alternates:{canonical:`https://bitebi.com${item.href}`},description:`${item.title} · Bitebi ${koreaTime(item.data.generatedAt)}`} : {title:'미발행 문서',robots:{index:false}}
}
