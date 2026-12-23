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
      <p>관심 지표, 알림 기준과 기기 식별용 임의 토큰은 브라우저에 저장됩니다. 관심 지표와 기준은 기기 토큰을 사용해 서버와 동기화합니다. 북마크는 브라우저에 저장됩니다.</p>
      <p>선택한 알림을 보내기 위해 직접 저장한 이메일 주소나 텔레그램 채팅 ID를 서버에 보관하며, 발송 시 각각 Resend 또는 Telegram을 이용합니다. 알림 중복 방지를 위해 발송 시각도 기록합니다. 서버 기록은 자동 만료되지 않습니다.</p>
      <h3 className="font-semibold text-white">알림 해제와 삭제</h3>
      <p>먼저 같은 브라우저에서 머니트래커의 ‘워치리스트 &amp; 임계값 알림’을 열고, 이메일과 텔레그램 입력란을 각각 비운 뒤 저장하세요. 지표는 항목별 삭제 버튼으로 지우고 새로고침 후 확인하세요. 브라우저 알림은 사이트 권한에서 차단할 수 있습니다.</p>
      <p>사이트 데이터 삭제는 이 브라우저의 저장값과 토큰을 지우지만 서버 기록은 삭제하지 않습니다. 토큰을 지우면 기존 설정에 접근하지 못할 수 있습니다. 전체 기록 삭제 관련 문의는 아래 연락처를 이용하세요.</p>
      <h2 className="text-xl font-bold text-white">2. 쿠키와 광고</h2>
      <p>본 사이트는 Google AdSense 등 제3자 광고 사업자가 쿠키와 유사 기술을 사용해 이용자의 방문 기록을 바탕으로 광고를 게재할 수 있습니다. Google은 광고 쿠키를 사용해 이 사이트와 다른 사이트 방문 이력에 기반한 광고를 보여 줍니다.</p>
      <ul className="list-disc pl-5 space-y-1">
        <li>맞춤 광고는 <a className="text-yellow-400 hover:underline" href="https://adssettings.google.com" target="_blank" rel="noopener noreferrer">Google 광고 설정</a>에서 끌 수 있습니다.</li>
        <li>제3자 사업자의 맞춤 광고 쿠키는 <a className="text-yellow-400 hover:underline" href="https://www.aboutads.info" target="_blank" rel="noopener noreferrer">aboutads.info</a>에서 거부할 수 있습니다.</li>
        <li>Google의 데이터 사용 방식은 <a className="text-yellow-400 hover:underline" href="https://policies.google.com/technologies/partner-sites" target="_blank" rel="noopener noreferrer">Google 정책 페이지</a>에서 확인할 수 있습니다.</li>
        <li>유럽경제지역(EEA)·영국·스위스에서는 동의 메시지에서 허용 또는 거부할 수 있습니다. Google 동의 관리 도구가 활성화된 경우 페이지 하단의 ‘개인정보·쿠키 설정 변경’에서 선택을 다시 할 수 있습니다. 버튼이 없다면 광고가 제공되는 페이지에서 확인하세요. Google 광고 설정은 이 사이트의 동의 변경과 별개입니다.</li>
      </ul>
      <h2 className="text-xl font-bold text-white">3. 분석 도구</h2>
      <p>방문 통계 분석 도구를 사용하는 경우 페이지 조회, 유입 경로, 지표 선택 등의 이용 정보와 브라우저 식별자가 처리될 수 있습니다. 외부 차트와 영상이 로드되면 TradingView, YouTube 등에 IP 주소와 브라우저 정보가 전달될 수 있습니다.</p>
      <h2 className="text-xl font-bold text-white">4. 제휴 링크</h2>
      <p>일부 링크(거래소, 지갑 등)는 제휴 링크이며 이용자가 가입하거나 구매하면 운영자가 수수료를 받을 수 있습니다. 제휴 링크를 선택하면 접속 국가 정보가 제공되는 경우 이를 이용해 이동할 업체를 정합니다. 이동 후에는 해당 업체의 개인정보처리방침과 요금 조건이 적용됩니다.</p>
      <h2 className="text-xl font-bold text-white">5. 문의</h2>
      <p>개인정보 관련 문의: <ContactInfo /></p>
    </article>
  )
}
