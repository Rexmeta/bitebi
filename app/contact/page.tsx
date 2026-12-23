import Link from 'next/link'
import type { Metadata } from 'next'
import ContactInfo, { CONTACT_EMAIL } from '@/app/components/ContactInfo'

export const metadata: Metadata = {
  title: '문의',
  description: 'Bitebi 데이터 정정, 제휴, 광고, 개인정보 문의 방법을 안내합니다.',
}

export default function ContactPage() {
  return (
    <article className="max-w-3xl mx-auto py-6 text-gray-300 leading-relaxed space-y-4">
      <h1 className="text-3xl font-bold text-yellow-400">문의</h1>
      {CONTACT_EMAIL && <p>데이터 정정, 개인정보, 광고·제휴 문의는 아래 이메일로 보내 주세요.</p>}
      <p className="text-lg"><ContactInfo /></p>
      <h2 className="text-xl font-bold text-white">데이터 오류와 정정 요청</h2>
      <p>해당 페이지 주소, 지표나 문장, 확인 시각과 시간대, 비교한 원출처를 알려 주세요. 원자료의 발표 시점과 단위, 환산 방식부터 대조한 뒤 오류가 확인되면 해당 수치나 설명을 정정합니다.</p>
      <h2 className="text-xl font-bold text-white">개인정보 문의</h2>
      <p>어떤 기능에 대한 문의인지와 원하는 조치만 적어 주세요. 비밀번호, 기기 토큰, 지갑 복구 문구는 보내지 마세요.</p>
      <Link href="/privacy" className="inline-block text-yellow-400 hover:underline">알림 해제와 개인정보 설정 안내 →</Link>
    </article>
  )
}
