const { test } = require('node:test')
const assert = require('node:assert/strict')
const fs = require('node:fs')
require('ts-node').register({ project: 'tsconfig.scripts.json', transpileOnly: true })
const { AD_CLIENT, AD_SCRIPT, resolveMode, placement } = require('../lib/adsense')
const { loadAds, observeSlot } = require('../lib/adRuntime')
const ids = '5844761425,9632784159'
const tick = () => new Promise(resolve => setImmediate(resolve))

test('development, legacy settings, explicit stop and verified display only', () => {
  for (const mode of ['auto','manual','off']) assert.equal(resolveMode(false, mode, 'true'), 'off')
  assert.equal(resolveMode(true, undefined, 'true'), 'manual')
  assert.equal(resolveMode(true, undefined, 'false'), 'auto')
  assert.equal(resolveMode(true, 'off', 'true'), 'off')
  assert.equal(resolveMode(true, 'typo'), 'off')
  for (const path of ['/', '/money-tracker', '/stablecoins','/stablecoins/usdt','/coin/bitcoin','/fear-greed','/glossary/defi','/daily-report/2026-04-08','/topic/bitcoin-etf']) {
    assert.equal(placement(path,true,'auto'), 'auto')
    assert.equal(placement(path,true,'manual','3574861290'),null)
    assert.ok(placement(path,true,'manual',ids).id)
    for (const mode of ['auto','manual','off']) assert.equal(placement(path,false,mode,ids),null)
  }
  for (const path of ['/news','/news/example','/privacy','/terms','/contact','/about','/embed/btc','/youtube','/social','/404','/daily-report','/unknown']) {
    for (const mode of ['auto','manual']) assert.equal(placement(path,true,mode,ids),null)
  }
})

test('publisher matches ads.txt, metadata and the single loader', async () => {
  assert.equal(fs.readFileSync('public/ads.txt','utf8').trim(), `google.com, ${AD_CLIENT.slice(3)}, DIRECT, f08c47fec0942fa0`)
  assert.match(fs.readFileSync('app/layout.tsx','utf8'), /'google-adsense-account': AD_CLIENT/)
  const sources = ['app','lib'].flatMap(dir => fs.readdirSync(dir,{recursive:true}).filter(f=>/\.tsx?$/.test(f)).map(f=>fs.readFileSync(`${dir}/${f}`,'utf8'))).join('\n')
  assert.equal(sources.match(/adsbygoogle\.js/g)?.length,1)
  assert.doesNotMatch(sources, /<ins\s+className="adsbygoogle"/)
  const scripts = []
  global.document = { createElement: () => ({}), head: { appendChild(s) { scripts.push(s); s.onload() } } }
  await Promise.all([loadAds(),loadAds(),loadAds()])
  assert.equal(scripts.length,1)
  assert.equal(scripts[0].src, AD_SCRIPT)
  assert.equal(new URL(AD_SCRIPT).searchParams.get('client'), AD_CLIENT)
})

function mount(width, requested, load, path = '/') {
  const result = { width, collapsed: false }
  global.window = { adsbygoogle: [] }
  global.document = { createElement: () => ({ dataset:{}, style:{} }) }
  for (const name of ['IntersectionObserver','ResizeObserver','MutationObserver']) {
    global[name] = class {
      constructor(callback) { result[name] = callback }
      observe() {}
      disconnect() {}
    }
  }
  const host = { isConnected: true, getBoundingClientRect: () => ({width:result.width}),
    appendChild(ad) { result.ad = ad }, replaceChildren() { result.ad = null } }
  result.near = () => result.IntersectionObserver([{ isIntersecting:true }])
  result.stop = observeSlot(host,placement(path,true,'manual',ids),requested,()=>{result.collapsed=true},load)
  return result
}
for (const [width,path] of [[360,'/'],[1200,'/money-tracker']]) {
  test(`visible ${width}px: one push, no refresh or repeat after remount`, async () => {
    const requested = new Set()
    const r = mount(0,requested,async()=>{},path)
    r.near(); await tick(); assert.equal(window.adsbygoogle.length,0)
    r.width = width; r.ResizeObserver(); r.near(); await tick(); r.ResizeObserver()
    assert.equal(window.adsbygoogle.length,1)
    assert.equal(r.ad.dataset.adClient,AD_CLIENT)
    assert.equal(r.ad.dataset.adSlot,placement(path,true,'manual',ids).id)
    r.ad.dataset.adStatus='filled'; r.MutationObserver(); assert.equal(r.collapsed,false)
    r.stop()
    const repeat = mount(width,requested,async()=>{},path)
    repeat.near(); await tick(); assert.equal(window.adsbygoogle.length,0); repeat.stop()
  })
}
test('navigation cancels pending request, blocked and unfilled slots collapse', async () => {
  let finish
  const pending = mount(360,new Set(),()=>new Promise(resolve=>{finish=resolve}))
  pending.ResizeObserver(); assert.equal(finish,undefined)
  pending.near(); pending.stop(); finish(); await tick()
  assert.equal(window.adsbygoogle.length,0)
  const blocked = mount(360,new Set(),async()=>{throw Error('blocked')})
  blocked.near(); await tick(); assert.equal(blocked.collapsed,true); blocked.stop()
  const empty = mount(1024,new Set(),async()=>{})
  empty.near(); await tick(); empty.ad.dataset.adStatus='unfilled'; empty.MutationObserver()
  assert.equal(empty.collapsed,true); empty.stop()
})

for(const width of [360,1200]) test(`delayed ${width}px slots handle both outcomes once`,async()=>{
  for(const state of ['filled','unfilled']) {
    let release
    const r=mount(width,new Set(),()=>new Promise(resolve=>{release=resolve}))
    r.near();r.near();r.ResizeObserver();await tick()
    assert.equal(window.adsbygoogle.length,0)
    release();await tick();assert.equal(window.adsbygoogle.length,1)
    r.ad.dataset.adStatus=state;r.MutationObserver();r.ResizeObserver()
    assert.equal(r.collapsed,state==='unfilled');assert.equal(window.adsbygoogle.length,1);r.stop()
  }
})
test('holdout changes one manual route only',()=>{
  assert.equal(placement('/',true,'manual',ids,'/'),null)
  assert.ok(placement('/money-tracker',true,'manual',ids,'/'))
  assert.equal(placement('/',true,'auto',ids,'/'),'auto')
})
test('stablecoin rows use the API envelope and never invent missing data',()=>{
  const {stableRows,change,price}=require('../lib/stableView')
  const coin={name:'Tether',symbol:'USDT',circulating_supply:52,chains:[{chain:'Tron',circulating:3}]}
  const rows=stableRows({data:{USDT:coin,missing:{}},count:2,source:'defillama'})
  assert.equal(rows.length,1);assert.equal(rows[0].circulation,52);assert.equal(rows[0].chains[0].chain,'Tron')
  assert.equal(price(null),'—');assert.equal(change(null),'—');assert.equal(change(0),'0.00%')
})
