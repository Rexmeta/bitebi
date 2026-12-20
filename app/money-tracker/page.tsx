import MoneyTrackerClient from './MoneyTrackerClient'
import AiSummary from '../components/AiSummary'

// Rebuild the server-rendered summary at most every 5 minutes.
export const revalidate = 300

export default function MoneyTrackerPage() {
  return (
    <MoneyTrackerClient aiSummary={<AiSummary variant="money-tracker" />} />
  )
}
