export function contactAddress(raw?: string) {
  const value = raw?.trim()
  if (!value || value.length > 254 || !/^[\w.+-]+@[a-z0-9-]+(?:\.[a-z0-9-]+)*\.[a-z]{2,}$/i.test(value)) return null
  if (/\.\.|^\.|\.@|@example\.(com|net|org)$|\.(invalid|example|test)$/i.test(value)) return null
  return value
}

export function readiness(email?: string, provider?: string) {
  const issues: string[] = []
  if (!contactAddress(email)) issues.push('NEXT_PUBLIC_CONTACT_EMAIL: 실제 운영 문의 이메일이 필요합니다.')
  if (provider !== 'google') issues.push('NEXT_PUBLIC_CMP_PROVIDER: Google 개인정보 보호 및 메시지 설정과 게시 여부를 확인하세요.')
  return issues
}
