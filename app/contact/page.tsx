import type { Metadata } from 'next'
import ContactInfo from '@/app/components/ContactInfo'

export const metadata: Metadata = {
  title: '문의',
  description: 'Bitebi 데이터 정정, 제휴, 광고, 개인정보 문의 방법을 안내합니다.',
}

export default function ContactPage() {
  return (
    <article className="max-w-3xl mx-auto py-6 text-gray-300 leading-relaxed space-y-4">
      <h1 className="text-3xl font-bold text-yellow-400">문의</h1>
      <p>데이터 오류 제보, 콘텐츠 정정, 제휴·광고, 개인정보 관련 문의는 아래 이메일로 보내 주세요. 영업일 기준 3일 이내 답변을 목표로 합니다.</p>
      <p className="text-lg"><ContactInfo /></p>
    </article>
  )
}
