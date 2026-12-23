'use client'
import { useEffect } from 'react'
import { usePathname } from 'next/navigation'
import { useReportWebVitals } from 'next/web-vitals'
import { getCollector, trackEvent } from '../../lib/analytics'
import { watchPrivacySettings, type Browser } from '../../lib/consent'

function report({name,value}:{name:string;value:number}) {
  if (['LCP','CLS','INP'].includes(name)) trackEvent('web_vital',{vital:name,value})
}
export default function Analytics() {
  const path=usePathname()
  useReportWebVitals(report)
  useEffect(()=>{ getCollector()?.visit(path) },[path])
  useEffect(()=>{
    const collector=getCollector()
    if(!collector) return
    const browser=window as Browser
    let active=true
    const refresh=()=>{ if(active) collector.sync() }
    const stop=watchPrivacySettings(browser,refresh)
    browser.googlefc?.callbackQueue?.push({CONSENT_MODE_DATA_READY:refresh})
    function scroll() {
      const span=document.documentElement.scrollHeight-window.innerHeight
      if(span<=0) return
      for(const depth of [25,50,75,90]) if(window.scrollY*100/span>=depth) trackEvent('scroll_depth',{depth})
    }
    window.addEventListener('scroll',scroll,{passive:true})
    window.addEventListener('focus',refresh)
    return ()=>{active=false;stop();window.removeEventListener('scroll',scroll);window.removeEventListener('focus',refresh)}
  },[])
  return null
}
