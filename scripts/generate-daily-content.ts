import {generateDailyReport,generateFlashBrief,generateCoinAnalysis,generateTopicArticle,generateGlossaryTerm,GLOSSARY_TERMS,TRENDING_TOPICS} from '../lib/contentGenerator'
import {koreaDay,published} from '../lib/publications'
import {saveBatch,type Draft} from './publication-store'

const arg=(key:string)=>process.argv.slice(2).find(s=>s.startsWith(`--${key}=`))?.split('=')[1]
async function main() {
  const now=new Date()
  const date=arg('date') ?? koreaDay(now)
  if (date!==koreaDay(now)) throw Error('현재 관측값은 한국 시간 오늘 날짜로만 발행할 수 있습니다.')
  const session=(now.getUTCHours()+9)%24<12?'morning':'afternoon'
  const types=(arg('types') || 'all').split(',')
  const wants=(t:string)=>types.includes(t)||types.includes('all')
  if (!process.env.GEMINI_API_KEY) throw Error('GEMINI_API_KEY is not configured')
  const drafts:Draft[]=[]
  if(wants('daily')) drafts.push({kind:'dailyReports',id:date,data:await generateDailyReport(date)})
  if(wants('brief')) drafts.push({kind:'flashBriefs',id:`${date}-${session}`,data:await generateFlashBrief(date,session)})
  if(wants('coins')) for(const id of ['bitcoin','ethereum','solana']) {
    const data=await generateCoinAnalysis(id)
    drafts.push({kind:'coinAnalyses',id:data.slug,data})
  }
  if(wants('topics')) {
    const current=published('topics')
    for(const {slug:id} of TRENDING_TOPICS) {
      const prev=current.find(row=>row.id===id)?.data
      if(prev && Date.now()-Date.parse(prev.generatedAt)<30*86400000) continue
      const data=await generateTopicArticle(id)
      data.updateCount=(prev?.updateCount||0)+1
      drafts.push({kind:'topics',id,data})
    }
  }
  if(wants('glossary')) {
    const current=published('glossaryTerms')
    for(const {slug:id} of GLOSSARY_TERMS.filter(t=>!current.some(row=>row.id===t.slug && Date.now()-Date.parse(row.data.generatedAt)<180*86400000)).slice(0,5)) {
      drafts.push({kind:'glossaryTerms',id,data:await generateGlossaryTerm(id)})
    }
  }
  if (!drafts.length) throw Error('No publishable drafts')
  saveBatch(drafts)
  console.log('검증 완료:',drafts.map(d=>d.id))
}
main().catch(error=>{console.error(error.message);process.exitCode=1})
