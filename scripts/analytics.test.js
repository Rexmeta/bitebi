const {test}=require('node:test')
const assert=require('node:assert/strict')
require('ts-node').register({project:'tsconfig.scripts.json',transpileOnly:true})
const {createCollector}=require('../lib/analytics')
function fake(status, id='G-TEST00001') {
  const scripts=[], events=[]
  const client={location:{origin:'https://bitebi.com'},document:{referrer:'https://search.example/q?contact=private',getElementById(){},createElement(){return {}},head:{appendChild:s=>scripts.push(s)}},
    dataLayer:[],gtag:(...args)=>events.push(args),googlefc:{getGoogleConsentModeValues:()=>({analyticsStoragePurposeConsentStatus:client.status})},status}
  return {client,scripts,events,collector:createCollector(client,id)}
}
test('no GA loader or events before grant, after withdrawal or without ID',()=>{
  for(const status of [0,2,3,undefined,1]) {
    const {collector,scripts,events}=fake(status,status===1?'':undefined)
    collector.visit('/');collector.send('mt_export_click',{format:'csv'})
    assert.deepEqual([scripts.length,events.length],[0,0])
  }
  const {collector,client,events}=fake(0)
  collector.visit('/');client.status=1;collector.sync();collector.sync()
  const count=events.length;assert.equal(count,3)
  client.status=2;collector.send('related_open');collector.visit('/news');assert.equal(events.length,count)
  assert.equal(client['ga-disable-G-TEST00001'],true)
})
test('single transport, query-safe SPA views, depth dedup, vitals on landing screen',()=>{
  const {collector,client,scripts,events}=fake(1)
  collector.visit('/news/private?url=private');collector.visit('/news/private?url=private2')
  collector.send('scroll_depth',{depth:50});collector.send('scroll_depth',{depth:50})
  collector.visit('/money-tracker/global-liquidity');collector.send('scroll_depth',{depth:50})
  collector.send('related_open',{destination:'/news/private?q=private',metric:'private',email:'private'})
  collector.send('web_vital',{vital:'INP',value:101})
  assert.equal(events.at(-1)[2].page_type,'news_detail')
  assert.equal(scripts.length,1);assert.equal(client.dataLayer.length,0)
  assert.equal(events.filter(e=>e[1]==='page_view').length,2)
  assert.equal(events.filter(e=>e[1]==='scroll_depth').length,2)
  assert.doesNotMatch(JSON.stringify(events),/private/)
  assert.equal(events[1][2].send_page_view,false)
})
test('manual slot diagnostics are distinct from Google ad impressions',()=>{
  const {collector,events}=fake(1);collector.visit('/')
  for(const state of ['requested','filled','unfilled','failed']) collector.send('slot_state',{slot:'9632784159',state})
  assert.deepEqual(events.slice(-4).map(e=>e[2].slot_status),['requested','filled','unfilled','failed'])
  assert.ok(!events.some(e=>e[1]==='ad_impression'||e[1]==='ad_click'))
})
