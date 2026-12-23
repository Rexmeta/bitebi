import { koreaTime } from '@/lib/publications'

export default function PublicationNote({at,source}:{at:string;source:string}) {
  return <div className="my-4 text-sm leading-6 text-gray-400">
    <p>AI 자동 작성 · <time dateTime={at}>{koreaTime(at)}</time></p>
    <p>출처: {at==='2026-04-08T00:00:00.000Z' ? 'Bitebi 보관 자료 · 원자료 미확인' : source}</p>
    <p>작성일 기준 자료입니다. 해석과 추정은 실측값이나 투자 권유가 아닙니다.</p>
  </div>
}
