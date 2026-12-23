const {test}=require('node:test')
const assert=require('node:assert/strict')
require('ts-node').register({project:'tsconfig.scripts.json',transpileOnly:true})
const {analyzeFlow,parityLevel}=require('../lib/flowLens')
const {matchedChains,chainBalance}=require('../lib/chainLens')
const day=86400000, now=Date.UTC(2026,11,23)
const dates=Array.from({length:181},(_,i)=>now-(181-i)*day)
const stable={totalSupplyHistory:dates.map((d,i)=>({date:new Date(d).toISOString().slice(0,10),value:i===180?90:100}))}
const defi={tvlHistory:dates.map((d,i)=>({date:d/1000,tvl:i===180?110:100})),btcPriceHistory:dates.map((date,i)=>({date,price:i===180?75:100}))}
for(const days of [7,30,90]) test(`aligned ${days}d UTC comparisons and next rolling window`,()=>{
 const result=analyzeFlow(stable,defi,days,now)
 assert.equal(result.asOf,'2026-12-22');assert.equal(result.rows[0].series.length,days+1)
 assert.deepEqual(result.indicators.map(i=>Math.round(i.value)),[-10,20,20]);assert.match(result.explanation,/신규 자금/)
 const scenario=result.scenario
 assert.equal(parityLevel(scenario,0).target,90)
 assert.equal(parityLevel({...scenario,tvlBase:200},1).target,181.8)
})
test('missing start, stale and sparse samples do not give a verdict',()=>{
 for(const data of [null,{...stable,stale:true},{totalSupplyHistory:stable.totalSupplyHistory.slice(-7)},{totalSupplyHistory:stable.totalSupplyHistory.filter((_,i)=>i%2===0)}]){
  const r=analyzeFlow(data,defi,7,now);assert.equal(r.headline,'종합 판단 보류');assert.equal(r.scenario,null)
 }
 assert.equal(analyzeFlow(stable,defi,7,now+5*day).headline,'종합 판단 보류')
})
test('ignores today, intraday duplicate and invalid BTC observations',()=>{
 const btcPriceHistory=[{date:now,price:300},{date:now-day+5000,price:400},...defi.btcPriceHistory,{date:now-day,price:NaN}]
 assert.equal(analyzeFlow(stable,{...defi,btcPriceHistory},7,now).rows[2].end,75)
})
test('only matched chain balances count; offset is not a transfer',()=>{
 const asset=(a,b)=>({current:{peggedUSD:a},circulatingPrevWeek:{peggedUSD:b}})
 const rows=matchedChains([{chainCirculating:{A:asset(10,0),B:asset(1,7),C:asset(50,undefined)}}],'circulatingPrevWeek')
 assert.equal(rows.length,2);assert.deepEqual(chainBalance(rows),{up:10,down:6,net:4,offset:75});assert.equal(chainBalance([]).offset,null)
})
