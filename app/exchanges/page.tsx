const exchanges = [
  { name: 'Binance', url: process.env.NEXT_PUBLIC_AFFILIATE_BINANCE_URL ?? '#' },
  { name: 'Bybit', url: process.env.NEXT_PUBLIC_AFFILIATE_BYBIT_URL ?? '#' },
  { name: 'OKX', url: process.env.NEXT_PUBLIC_AFFILIATE_OKX_URL ?? '#' },
  { name: 'Bitget', url: process.env.NEXT_PUBLIC_AFFILIATE_BITGET_URL ?? '#' },
]

export default function ExchangesPage() {
  return (
    <div className="space-y-8">
      <section className="rounded-2xl border border-[#30363d] bg-[#161b22] p-6">
        <h1 className="mb-2 text-2xl font-bold text-yellow-400">암호화폐 거래소 선택 기준</h1>
        <p className="text-gray-300">수수료, 유동성, 보안, 한국어 지원, 입출금 안정성을 기준으로 비교하세요.</p>
      </section>

      <section className="grid gap-4 md:grid-cols-2">
        {exchanges.map(exchange => (
          <div key={exchange.name} className="rounded-xl border border-[#30363d] bg-[#161b22] p-5">
            <h2 className="text-lg font-semibold">{exchange.name}</h2>
            <a href={exchange.url} className="mt-3 inline-block rounded-lg bg-yellow-400 px-3 py-2 font-semibold text-black">
              공식 페이지 보기
            </a>
          </div>
        ))}
      </section>

      <p className="text-xs text-gray-400">
        본 페이지는 투자 권유가 아니며, 거래소 이용 가능 여부와 조건은 거주 국가 및 각 거래소 정책에 따라 달라질 수 있습니다.
      </p>
    </div>
  )
}
