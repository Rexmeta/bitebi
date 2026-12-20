export const CONTACT_EMAIL = process.env.NEXT_PUBLIC_CONTACT_EMAIL

export default function ContactInfo() {
  if (!CONTACT_EMAIL) {
    return <span className="text-amber-400">문의 이메일이 아직 설정되지 않았습니다 (NEXT_PUBLIC_CONTACT_EMAIL).</span>
  }
  return <a className="text-yellow-400 hover:underline" href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>
}
