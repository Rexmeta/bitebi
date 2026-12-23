const test=require('node:test')
const assert=require('node:assert/strict')
const fs=require('node:fs')
const path=require('node:path')
require('ts-node').register({project:'tsconfig.scripts.json',transpileOnly:true})
const {published,sections,koreaDay,koreaTime,validPublication,root}=require('../lib/publications')
const {saveBatch}=require('./publication-store')
const sitemap=require('../app/sitemap').default
const {listMetrics}=require('../lib/metrics')

test('Korea calendar and published URLs only',async()=>{
  assert.equal(koreaDay(new Date('2026-04-07T15:00:00Z')),'2026-04-08')
  assert.match(koreaTime('2026-04-07T15:00:00Z'),/수요일/)
  const urls=(await sitemap()).map(s=>s.url)
  assert.equal(new Set(urls).size,urls.length)
  for(const {id} of listMetrics()) assert.ok(urls.includes(`https://bitebi.com/money-tracker/${id}`))
  assert.ok(!urls.some(url=>url.includes('/analysis/') || url.includes('/embed/')))
  const index=JSON.parse(fs.readFileSync(path.join(root,'index.json')))
  for(const kind of Object.keys(sections)) {
    const rows=published(kind)
    assert.ok(rows.length)
    assert.equal(rows.length,index[kind].length)
    for(const row of rows) assert.ok(urls.includes('https://bitebi.com'+row.href))
  }
})

test('bad drafts preserve existing files, duplicates and missing entries are not published',t=>{
  const dir=fs.mkdtempSync(path.join(require('node:os').tmpdir(),'pub-'))
  t.after(()=>fs.rmSync(dir,{recursive:true,force:true}))
  const {id,data}=published('dailyReports')[0]
  const draft={kind:'dailyReports',id,data}
  saveBatch([draft],dir)
  fs.writeFileSync(path.join(dir,'index.json'),JSON.stringify({dailyReports:[id,id,'missing','../escape']}))
  assert.equal(published('dailyReports',dir).length,1)
  for(const change of [{summary:'시장 분석 중...'},{marketOverview:null},{keyEvents:[]},{date:'invalid'},{summary:'목표가 $100000'}]) {
    const invalid={...data,...change}
    assert.equal(validPublication(draft.kind,id,invalid),false)
    assert.throws(()=>saveBatch([{...draft,data:{...data,summary:'updated'}},{...draft,data:invalid}],dir))
    assert.deepEqual(JSON.parse(fs.readFileSync(path.join(dir,'daily-reports',id+'.json'))),data)
  }
})

test('public article read never generates a missing publication',async()=>{
  for(const endpoint of ['daily-report','flash-brief','topic','glossary']) {
    const {GET}=require(`../app/api/${endpoint}/route`)
    const response=await GET(new Request(`https://bitebi.com/api/${endpoint}?date=invalid&slug=missing`))
    assert.equal(response.status,404)
  }
})

test('unavailable market sources cannot fall back to neutral or zero',async t=>{
  const generator=require('../lib/contentGenerator')
  t.mock.method(global,'fetch',async()=>new Response(null,{status:503}))
  await assert.rejects(generator.fetchFearGreed(),/unavailable/)
  await assert.rejects(generator.fetchMarketGlobal(),/unavailable/)
})
