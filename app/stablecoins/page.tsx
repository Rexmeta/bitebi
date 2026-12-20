import StablecoinsClient from './StablecoinsClient'
import AiSummary from '../components/AiSummary'

// Rebuild the server-rendered summary at most every 5 minutes.
export const revalidate = 300

export default function StablecoinsPage() {
  return (
    <>
      <StablecoinsClient />
      <AiSummary variant="stablecoins" />
    </>
  )
}
