import { NextRequest, NextResponse } from 'next/server'
import { getMetric } from '@/lib/metrics'

import { loadMetric } from '@/lib/loadMetric'

export async function GET(req: NextRequest, ctx: { params: Promise<{ id: string }> }) {
  const { id } = await ctx.params
  const metric = getMetric(id)
  if (!metric) {
    return NextResponse.json({ success: false, error: 'unknown metric' }, { status: 404 })
  }

  const format = req.nextUrl.searchParams.get('format')
  const result = await loadMetric(metric).catch(()=>null)
  if (!result) return NextResponse.json({success:false,error:'지표 조회 실패'}, {status:502})
  const { history } = result
  if (format === 'csv') {
    const header = 'date,value\n'
    const rows = history.map((p) => `${p.date},${p.value}`).join('\n')
    return new NextResponse(header + rows, {
      headers: {
        'content-type': 'text/csv; charset=utf-8',
        'content-disposition': `attachment; filename="${metric.id}.csv"`,
      },
    })
  }

  return NextResponse.json({ success: true, data: result })
}
