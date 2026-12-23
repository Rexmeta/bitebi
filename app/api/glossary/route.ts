import { published } from '@/lib/publications'

export function GET(request:Request) {
  const q = new URL(request.url).searchParams
  const id = q.get('slug')
  const rows = published('glossaryTerms')
  if (id===null) return Response.json({success:true,terms:rows.map(({data})=>({...data,generated:true,expired:false}))})
  const item = rows.find(row=>row.id===id)
  return item ? Response.json({success:true,data:item.data,cached:true,source:'cache',generatedAt:item.data.generatedAt})
    : Response.json({success:false,error:'발행되지 않은 문서입니다.'},{status:404})
}
