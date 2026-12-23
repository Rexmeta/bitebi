'use client'

import { useEffect, useState } from 'react'
import { reopenPrivacySettings, watchPrivacySettings } from '../../lib/consent'

export default function PrivacySettings() {
  const [available, setAvailable] = useState(false)
  const [failed, setFailed] = useState(false)
  useEffect(() => watchPrivacySettings(window as Parameters<typeof watchPrivacySettings>[0], setAvailable), [])
  if (!available) return null
  return <>
    <button type="button" className="text-yellow-400 hover:underline" onClick={() => {
      setFailed(!reopenPrivacySettings(window as Parameters<typeof reopenPrivacySettings>[0]))
    }}>개인정보·쿠키 설정 변경</button>
    {failed && <span role="alert">설정을 열지 못했습니다. 페이지를 새로고침해 주세요.</span>}
  </>
}
