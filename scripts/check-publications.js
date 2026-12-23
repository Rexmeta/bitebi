const assert = require('node:assert/strict')
require('ts-node').register({project:'tsconfig.scripts.json',transpileOnly:true})
const {published,sections} = require('../lib/publications')
const {listMetrics} = require('../lib/metrics')
const origin='https://bitebi.com'
async function checkPublications(base) {
  async function read(path,status=200) {
    const response=await fetch(base+path,{redirect:'manual',headers:{'User-Agent':'Googlebot'},signal:AbortSignal.timeout(30000)})
    assert.equal(response.status,status,`${path}: HTTP ${response.status}`)
    return (await response.text()).replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi,'')
  }
  const xml=await read('/sitemap.xml')
  const urls=Array.from(xml.matchAll(/<loc>(.*?)<\/loc>/g),m=>m[1])
  assert.equal(urls.length,new Set(urls).size)
  assert.ok(!urls.some(url=>/\/(analysis|embed)\/|\?/.test(url)))
  for(const metric of listMetrics()) assert.ok(urls.includes(`${origin}/money-tracker/${metric.id}`),metric.id)
  for(const [kind,[,route]] of Object.entries(sections)) {
    const items=published(kind)
    const paths=urls.filter(url=>url.startsWith(`${origin}/${route}/`))
    assert.deepEqual(paths.sort(),items.map(i=>origin+i.href).sort())
    const list=route==='brief'?null:await read('/'+route+'?q=test')
    if(list) assert.ok(list.includes(`rel="canonical" href="${origin}/${route}"`),route)
    for(const item of items.slice(0,3)) {
      if(list) assert.ok(list.includes(`href="${item.href}"`),item.href)
      const html=await read(item.href)
      assert.ok(html.includes(`rel="canonical" href="${origin}${item.href}"`),item.href)
      assert.ok(html.includes('<h1') && html.includes('출처:') && html.includes(item.data.generatedAt),`Missing SSR data: ${item.href}`)
      for(const [,link] of html.matchAll(/href="(\/(?:daily-report|brief|topic|glossary)\/[^"?]+)"/g)) assert.ok(urls.includes(origin+link),link)
    }
    await read(`/${route}/not-published`,404)
  }
  console.log('Publication sitemap, SSR, canonical and 404 checks passed')
}
module.exports={checkPublications}
if(require.main===module) checkPublications(origin).catch(e=>{console.error(e.message);process.exitCode=1})
