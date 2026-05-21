'use client'

import Link from 'next/link'
import { useMemo, useState } from 'react'

type AlertFormState = {
  email: string
  telegramId: string
  sectors: string[]
  frequency: 'realtime' | 'daily'
}

const SECTORS = ['BTC', 'ETH', 'AI', 'RWA', 'DePIN', 'Stablecoin', 'Meme']

export default function AlertsPage() {
  const [form, setForm] = useState<AlertFormState>({
    email: '',
    telegramId: '',
    sectors: ['BTC', 'ETH'],
    frequency: 'realtime',
  })

  const ctaDisabled = useMemo(() => !form.email.includes('@') || form.sectors.length === 0, [form.email, form.sectors])

  const toggleSector = (sector: string) => {
    setForm(prev => ({
      ...prev,
      sectors: prev.sectors.includes(sector)
        ? prev.sectors.filter(item => item !== sector)
        : [...prev.sectors, sector],
    }))
  }

  return (
    <div className="space-y-8">
      <section className="rounded-2xl border border-[#30363d] bg-gradient-to-r from-[#161b22] to-[#0f1720] p-6">
        <p className="text-xs font-semibold tracking-wide text-yellow-300">ALERTS</p>
        <h1 className="mt-1 text-2xl font-bold text-yellow-400">기회를 놓치지 않는 시그널 알림</h1>
        <p className="mt-3 max-w-3xl text-gray-300">
          고래 이동·거래소 플로우·디페깅 리스크를 조합해, 시장에 의미 있는 이벤트만 빠르게 전달합니다.
        </p>
        <div className="mt-4 flex flex-wrap gap-3">
          <a href="#alert-form" className="rounded-lg bg-yellow-400 px-4 py-2 font-semibold text-black">무료로 시작하기</a>
          <Link href="/pro" className="rounded-lg border border-yellow-400 px-4 py-2 font-semibold text-yellow-300">Pro 플랜 비교</Link>
        </div>
      </section>

      <section className="grid gap-4 md:grid-cols-2">
        <article className="rounded-xl border border-[#30363d] bg-[#161b22] p-5">
          <h2 className="mb-3 text-lg font-semibold text-white">무료 플랜</h2>
          <ul className="list-inside list-disc space-y-2 text-sm text-gray-300">
            <li>일일 시장 요약 1회</li>
            <li>핵심 코인(BTC/ETH) 이벤트 요약</li>
            <li>섹터 강도 상위 3개 하이라이트</li>
          </ul>
        </article>
        <article className="rounded-xl border border-yellow-500/40 bg-yellow-500/10 p-5">
          <h2 className="mb-3 text-lg font-semibold text-yellow-300">Pro 플랜</h2>
          <ul className="list-inside list-disc space-y-2 text-sm text-gray-200">
            <li>실시간 이벤트 알림</li>
            <li>고래 이동/거래소 유입 급증 우선 알림</li>
            <li>Impact Score 기준 커스텀 임계치 설정</li>
            <li>Watchlist 종목별 우선순위 알림</li>
          </ul>
        </article>
      </section>

      <section id="alert-form" className="rounded-xl border border-[#30363d] bg-[#161b22] p-6">
        <h2 className="mb-2 text-xl font-semibold">알림 신청 (MVP)</h2>
        <p className="mb-4 text-sm text-gray-400">현재는 UI 시범 단계이며, 실제 발송 연동은 다음 단계에서 진행됩니다.</p>

        <form className="space-y-4" onSubmit={e => e.preventDefault()}>
          <div>
            <label className="mb-1 block text-sm text-gray-300">이메일</label>
            <input
              value={form.email}
              onChange={e => setForm(prev => ({ ...prev, email: e.target.value }))}
              type="email"
              className="w-full rounded-lg border border-[#30363d] bg-[#0d1117] px-3 py-2"
              placeholder="you@example.com"
            />
          </div>

          <div>
            <label className="mb-1 block text-sm text-gray-300">Telegram ID (선택)</label>
            <input
              value={form.telegramId}
              onChange={e => setForm(prev => ({ ...prev, telegramId: e.target.value }))}
              className="w-full rounded-lg border border-[#30363d] bg-[#0d1117] px-3 py-2"
              placeholder="@username"
            />
          </div>

          <div>
            <p className="mb-2 text-sm text-gray-300">관심 섹터</p>
            <div className="flex flex-wrap gap-2">
              {SECTORS.map(sector => (
                <button
                  type="button"
                  key={sector}
                  onClick={() => toggleSector(sector)}
                  className={`rounded-full border px-3 py-1 text-sm ${form.sectors.includes(sector)
                    ? 'border-yellow-400 bg-yellow-400 text-black'
                    : 'border-[#30363d] text-gray-300'}`}
                >
                  {sector}
                </button>
              ))}
            </div>
          </div>

          <div>
            <p className="mb-2 text-sm text-gray-300">수신 빈도</p>
            <div className="flex gap-2 text-sm">
              <button type="button" onClick={() => setForm(prev => ({ ...prev, frequency: 'realtime' }))} className={`rounded-lg px-3 py-2 ${form.frequency === 'realtime' ? 'bg-yellow-400 text-black' : 'bg-[#0d1117] text-gray-300 border border-[#30363d]'}`}>실시간</button>
              <button type="button" onClick={() => setForm(prev => ({ ...prev, frequency: 'daily' }))} className={`rounded-lg px-3 py-2 ${form.frequency === 'daily' ? 'bg-yellow-400 text-black' : 'bg-[#0d1117] text-gray-300 border border-[#30363d]'}`}>일간 요약</button>
            </div>
          </div>

          <button disabled={ctaDisabled} type="submit" className="rounded-lg bg-yellow-400 px-4 py-2 font-semibold text-black disabled:cursor-not-allowed disabled:opacity-50">
            신청하기 (준비중)
          </button>
        </form>
      </section>
    </div>
  )
}
