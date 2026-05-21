'use client'

import Link from 'next/link'
import { useState } from 'react'

type AlertFormState = {
  email: string
  telegramId: string
  sectors: string[]
}

const SECTORS = ['BTC', 'ETH', 'AI', 'RWA', 'DePIN', 'Stablecoin', 'Meme']

export default function AlertsPage() {
  const [form, setForm] = useState<AlertFormState>({
    email: '',
    telegramId: '',
    sectors: [],
  })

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
      <section className="rounded-2xl border border-[#30363d] bg-[#161b22] p-6">
        <h1 className="mb-2 text-2xl font-bold text-yellow-400">AI가 감지하는 크립토 시장 이상 신호</h1>
        <p className="mb-4 text-gray-300">
          고래 이동, 거래소 유입, 급등락, 스테이블코인 디페깅 위험을 한 곳에서 모니터링하세요.
        </p>
        <div className="flex flex-wrap gap-3">
          <a href="#alert-form" className="rounded-lg bg-yellow-400 px-4 py-2 font-semibold text-black">
            무료 알림 받기
          </a>
          <Link href="/pro" className="rounded-lg border border-yellow-400 px-4 py-2 font-semibold text-yellow-300">
            Pro 기능 보기
          </Link>
        </div>
      </section>

      <section className="grid gap-4 md:grid-cols-2">
        <div className="rounded-xl border border-[#30363d] bg-[#161b22] p-5">
          <h2 className="mb-3 text-lg font-semibold">무료 알림 제공 내용</h2>
          <ul className="list-inside list-disc space-y-2 text-gray-300">
            <li>하루 1회 시장 요약</li>
            <li>BTC/ETH 핵심 뉴스</li>
            <li>섹터 강도 Top 3</li>
          </ul>
        </div>
        <div className="rounded-xl border border-yellow-500/40 bg-yellow-500/10 p-5">
          <h2 className="mb-3 text-lg font-semibold text-yellow-300">Pro 알림 제공 내용</h2>
          <ul className="list-inside list-disc space-y-2 text-gray-200">
            <li>고래 이동 실시간 알림</li>
            <li>거래소 유입/유출 급증</li>
            <li>뉴스 영향 점수 80점 이상</li>
            <li>스테이블코인 디페깅 위험</li>
            <li>관심 코인 Watchlist</li>
          </ul>
        </div>
      </section>

      <section id="alert-form" className="rounded-xl border border-[#30363d] bg-[#161b22] p-6">
        <h2 className="mb-4 text-xl font-semibold">알림 신청 (MVP UI)</h2>
        <form className="space-y-4" onSubmit={e => e.preventDefault()}>
          <input
            value={form.email}
            onChange={e => setForm(prev => ({ ...prev, email: e.target.value }))}
            type="email"
            className="w-full rounded-lg border border-[#30363d] bg-[#0d1117] px-3 py-2"
            placeholder="Email"
          />
          <input
            value={form.telegramId}
            onChange={e => setForm(prev => ({ ...prev, telegramId: e.target.value }))}
            className="w-full rounded-lg border border-[#30363d] bg-[#0d1117] px-3 py-2"
            placeholder="Telegram ID (optional)"
          />

          <div className="flex flex-wrap gap-2">
            {SECTORS.map(sector => (
              <button
                type="button"
                key={sector}
                onClick={() => toggleSector(sector)}
                className={`rounded-full border px-3 py-1 text-sm ${
                  form.sectors.includes(sector)
                    ? 'border-yellow-400 bg-yellow-400 text-black'
                    : 'border-[#30363d] text-gray-300'
                }`}
              >
                {sector}
              </button>
            ))}
          </div>

          <button type="submit" className="rounded-lg bg-yellow-400 px-4 py-2 font-semibold text-black">
            신청하기 (준비중)
          </button>
        </form>
      </section>
    </div>
  )
}
