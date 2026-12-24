const {test} = require('node:test')
const assert = require('node:assert/strict')
require('ts-node').register({project:'tsconfig.scripts.json', transpileOnly:true})
const {matchedChains, compareChains, chainBalance, contributionCheck} = require('../lib/chainLens')
const coin = (id, now, week, day) => ({id, symbol:'USD', chainCirculating:{A:{
  current:{peggedUSD:now}, circulatingPrevWeek:{peggedUSD:week}, circulatingPrevDay:{peggedUSD:day}
}}})

test('coverage uses observed current supply; missing is not a zero baseline', () => {
  const assets = [coin(1,40,0,35),coin(2,0,60,0),coin(3,10,10),coin(4,50),coin(5,undefined,30),coin(6,-5,1),coin(7,NaN,1)]
  const [row] = matchedChains(assets,'circulatingPrevWeek')
  assert.deepEqual(row.contributions.map(c=>[c.id,c.delta,c.isNew]),[['2',-60,false],['1',40,true],['3',0,false]])
  assert.equal(row.coverage,50)
  assert.equal(row.unobserved.length,4)
  assert.equal(row.unobserved[0].before,null)
  assert.equal(row.unobserved[1].after,null)
  assert.deepEqual(contributionCheck(row),{sum:-20,matches:true})
  assert.equal(contributionCheck({...row,delta:-19}).matches,false)
  const [day] = matchedChains(assets,'circulatingPrevDay')
  assert.deepEqual([day.count,day.delta,day.coverage],[1,5,40])
})

test('unmatched chains retain missing endpoints by period without changing net or offset', () => {
  const assets = [coin(1,40,undefined,35),coin(2,undefined,30),coin(3,0,undefined,0),coin(4,NaN,-1)]
  const week = compareChains(assets,'circulatingPrevWeek')
  assert.deepEqual(week.matched,[])
  assert.deepEqual(week.unmatched.map(r=>r.chain),['A'])
  assert.deepEqual(week.unmatched[0].unobserved.map(c=>[c.before,c.after]),
    [[null,40],[30,null],[null,0],[null,null]])
  const day = compareChains(assets,'circulatingPrevDay')
  assert.deepEqual(day.unmatched,[])
  assert.equal(day.matched[0].unobserved.length,2)
  const other = {chainCirculating:{B:coin(5,10,0).chainCirculating.A,C:coin(6,1,7).chainCirculating.A}}
  const mixed = compareChains([...assets,other],'circulatingPrevWeek')
  assert.deepEqual(mixed.unmatched,week.unmatched)
  assert.deepEqual(chainBalance(mixed.matched),{up:10,down:6,net:4,offset:75})
})

test('zero current total has no coverage ratio; reconcile beyond visible rows', () => {
  const [empty] = matchedChains([coin(1,0,10)],'circulatingPrevWeek')
  assert.equal(empty.coverage,null)
  const [row] = matchedChains(Array.from({length:20},(_,i)=>coin(i,0.3,0.1)),'circulatingPrevWeek')
  assert.equal(row.count,20)
  assert.equal(contributionCheck(row).matches,true)
})
