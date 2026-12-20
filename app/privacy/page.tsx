import type { Metadata } from 'next'
import ContactInfo from '@/app/components/ContactInfo'

export const metadata: Metadata = {
  title: '개인정보처리방침',
  description: 'Bitebi가 수집하는 정보, 쿠키와 Google AdSense 광고 쿠키 사용, 이용자의 선택권을 안내합니다.',
}

export default function PrivacyPage() {
  return (
    <article className="max-w-3xl mx-auto py-6 text-gray-300 leading-relaxed space-y-4">
      <h1 className="text-3xl font-bold text-yellow-400">개인정보처리방침</h1>
      <p className="text-sm text-gray-500">시행일: 2026-12-20</p>
      <h2 className="text-xl font-bold text-white">1. 수집하는 정보</h2>
      <p>Bitebi는 회원가입을 받지 않으며 이름, 연락처 등 개인정보를 직접 수집하지 않습니다. 관심 지표(워치리스트) 설정은 이용자 브라우저의 로컬 저장소와 임의 생성된 기기 토큰으로 저장되며, 이메일·텔레그램 알림을 직접 입력한 경우에만 해당 값이 알림 발송 목적으로 저장됩니다.</p>
      <h2 className="text-xl font-bold text-white">2. 쿠키와 광고</h2>
      <p>본 사이트는 Google AdSense 등 제3자 광고 사업자가 쿠키와 유사 기술을 사용해 이용자의 방문 기록을 바탕으로 광고를 게재할 수 있습니다. Google은 광고 쿠키를 사용해 이 사이트와 다른 사이트 방문 이력에 기반한 광고를 보여 줍니다.</p>
      <ul className="list-disc pl-5 space-y-1">
        <li>맞춤 광고는 <a className="text-yellow-400 hover:underline" href="https://adssettings.google.com" target="_blank" rel="noopener noreferrer">Google 광고 설정</a>에서 끌 수 있습니다.</li>
        <li>제3자 사업자의 맞춤 광고 쿠키는 <a className="text-yellow-400 hover:underline" href="https://www.aboutads.info" target="_blank" rel="noopener noreferrer">aboutads.info</a>에서 거부할 수 있습니다.</li>
        <li>Google의 데이터 사용 방식은 <a className="text-yellow-400 hover:underline" href="https://policies.google.com/technologies/partner-sites" target="_blank" rel="noopener noreferrer">Google 정책 페이지</a>에서 확인할 수 있습니다.</li>
        <li>유럽경제지역·영국 등 동의가 필요한 지역의 이용자에게는 Google 인증 동의 관리 도구가 표시될 수 있습니다.</li>
      </ul>
      <h2 className="text-xl font-bold text-white">3. 분석 도구</h2>
      <p>서비스 개선을 위해 방문 통계(페이지 조회, 유입 경로 등)를 익명 형태로 분석할 수 있습니다.</p>
      <h2 className="text-xl font-bold text-white">4. 제휴 링크</h2>
      <p>일부 링크(거래소, 지갑 등)는 제휴 링크이며 이용자가 가입하거나 구매하면 운영자가 수수료를 받을 수 있습니다. 이용자에게 추가 비용은 없습니다. 이동 시 이용자의 접속 국가 정보를 일시적으로 사용해 링크를 선택하며 저장하지 않습니다.</p>
      <h2 className="text-xl font-bold text-white">5. 문의</h2>
      <p>개인정보 관련 문의: <ContactInfo /></p>
    </article>
  )
}
