import { readContent } from '@/lib/contentStore'

export function GET() {
  const data=readContent<{articles:unknown[];generatedAt:string}>('generate-news','latest')
  return data ? Response.json({success:true,articles:data.articles ?? data,generatedAt:data.generatedAt,cached:true})
    : Response.json({success:false,error:'미발행 뉴스'},{status:404})
}
