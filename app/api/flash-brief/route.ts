import { published, koreaDay } from '@/lib/publications'

export function GET(request:Request) {
  const q = new URL(request.url).searchParams
  const id = `${q.get('date') ?? koreaDay()}-${q.get('session') ?? 'morning'}`
  const rows = published('flashBriefs')
  // Only indexed publications can be read.
  const item = rows.find(row=>row.id===id)
  return item ? Response.json({success:true,data:item.data,cached:true,source:'cache',generatedAt:item.data.generatedAt})
    : Response.json({success:false,error:'발행되지 않은 문서입니다.'},{status:404})
}
