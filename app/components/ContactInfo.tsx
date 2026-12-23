import { contactAddress } from '../../lib/siteTrust'

export const CONTACT_EMAIL = contactAddress(process.env.NEXT_PUBLIC_CONTACT_EMAIL)

export default function ContactInfo() {
  if (!CONTACT_EMAIL) return <span className="text-gray-400">현재 이메일 문의를 받지 않습니다.</span>
  return <a className="break-all text-yellow-400 hover:underline" href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>
}
