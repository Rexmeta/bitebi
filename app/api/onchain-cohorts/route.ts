// Retired: synthetic balances and price proxies are not on-chain observations.
export function GET() {
  return Response.json({ success: false, error: '검증된 원자료가 없어 제공을 종료한 지표입니다.' }, { status: 410 })
}
