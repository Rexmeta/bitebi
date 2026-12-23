// Google Privacy & Messaging: https://developers.google.com/funding-choices/fc-api-docs
export type Consent = 'unknown' | 'granted' | 'denied'
export function consentValue(status?: number): Consent {
  return status === 1 ? 'granted' : status === 2 ? 'denied' : 'unknown'
}

type GoogleFc = {
  callbackQueue?: { push: (item: Record<string, () => void>) => unknown }
  showRevocationMessage?: () => void
  getGoogleConsentModeValues?: () => { analyticsStoragePurposeConsentStatus?: number }
}
export type Browser = {
  googlefc?: GoogleFc
  __tcfapi?: (command: string, version: number, callback: (tc: {gdprApplies?: boolean; listenerId?: number}, ok: boolean) => void, id?: number) => void
}

export function analyticsConsent(browser: Browser): Consent {
  try { return consentValue(browser.googlefc?.getGoogleConsentModeValues?.()?.analyticsStoragePurposeConsentStatus) }
  catch { return 'unknown' }
}

export function watchPrivacySettings(browser: Browser, update: (enabled: boolean) => void) {
  let active = true
  let listener: number | undefined
  const fc = browser.googlefc ||= {}
  fc.callbackQueue ||= new Array<Record<string, () => void>>()
  fc.callbackQueue.push({ CONSENT_API_READY: () => {
    if (!active) return
    browser.__tcfapi?.('addEventListener', 2, (tc, ok) => {
      if (!active) return
      if (ok) listener = tc?.listenerId
      update(ok && tc?.gdprApplies === true && typeof browser.googlefc?.showRevocationMessage === 'function')
    })
  } })
  return () => {
    active = false
    if (listener !== undefined) browser.__tcfapi?.('removeEventListener', 2, () => {}, listener)
  }
}

export function reopenPrivacySettings(browser: Browser) {
  if (typeof browser.googlefc?.showRevocationMessage !== 'function') return false
  try { browser.googlefc.showRevocationMessage(); return true } catch { return false }
}
