const test = require('node:test')
const assert = require('node:assert/strict')
require('ts-node').register({ project:'tsconfig.scripts.json',transpileOnly:true,compilerOptions:{jsx:'react-jsx'} })
const { readiness } = require('../lib/siteTrust')
const { analyticsConsent, watchPrivacySettings, reopenPrivacySettings } = require('../lib/consent')
const { renderToStaticMarkup } = require('react-dom/server')
const React = require('react')

test('contact markup and publication check reject placeholder or invalid addresses', () => {
  const path = require.resolve('../app/components/ContactInfo')
  for (const email of ['', 'info@example.com','x@site.org?subject=bad', 'desk@sample.org']) {
    process.env.NEXT_PUBLIC_CONTACT_EMAIL = email
    delete require.cache[path]
    const html = renderToStaticMarkup(React.createElement(require(path).default))
    assert.doesNotMatch(html,/NEXT_PUBLIC/)
    assert.equal(html.includes('mailto:'),email === 'desk@sample.org')
    assert.equal(readiness(email,'google').length,email === 'desk@sample.org' ? 0 : 1)
  }
  assert.equal(readiness().length,2)
})

test('only explicit analytics consent is granted', () => {
  for (const [status,want] of [[1,'granted'],[2,'denied'],[0,'unknown'],[3,'unknown'],[undefined,'unknown']]) {
    assert.equal(analyticsConsent({googlefc:{getGoogleConsentModeValues:()=>({analyticsStoragePurposeConsentStatus:status})}}),want)
  }
  assert.equal(analyticsConsent({}),'unknown')
  assert.equal(analyticsConsent({googlefc:{getGoogleConsentModeValues(){throw Error()}}}),'unknown')
})

test('privacy entry requires applicable Google CMP; reopening is user initiated', () => {
  let enabled=false, opened=0, removed, notify
  const browser={__tcfapi(command,version,callback,id){
    if(command==='addEventListener') notify=callback
    else removed=id
  }}
  const stop=watchPrivacySettings(browser,value=>{enabled=value})
  assert.equal(reopenPrivacySettings(browser),false)
  browser.googlefc.callbackQueue[0].CONSENT_API_READY()
  notify({gdprApplies:true,listenerId:7},true); assert.equal(enabled,false)
  browser.googlefc.showRevocationMessage=()=>opened++
  notify({gdprApplies:false,listenerId:7},true); assert.equal(enabled,false)
  notify({gdprApplies:true,listenerId:7},true); assert.equal(enabled,true)
  assert.equal(opened,0); assert.ok(reopenPrivacySettings(browser)); assert.equal(opened,1)
  stop(); assert.equal(removed,7)
})
