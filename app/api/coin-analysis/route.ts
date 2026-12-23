import { readContent } from '@/lib/contentStore'
import type { CoinAnalysis } from '@/app/types/content'
import type { ContentIndex } from '@/app/types/content'
import fs from 'node:fs'
import { root } from '@/lib/publications'

export function GET(request:Request) {
  const coin = new URL(request.url).searchParams.get('coinId') ?? 'bitcoin'
  const index:ContentIndex = JSON.parse(fs.readFileSync(`${root}/index.json`,'utf8'))
  const item = index.coinAnalyses.filter(slug=>/^[a-z0-9-]+$/.test(slug) && slug.startsWith(`${coin}-`))
    .map(slug=>readContent<CoinAnalysis>('coin-analysis',slug)).filter(data=>data?.coinId===coin)
    .sort((a,b)=>Date.parse(b!.generatedAt)-Date.parse(a!.generatedAt))[0]
  return item ? Response.json({success:true,data:item,cached:true}) : Response.json({success:false,error:'미발행 분석'}, {status:404})
}
