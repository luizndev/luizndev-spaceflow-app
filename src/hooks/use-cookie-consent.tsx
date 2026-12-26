'use client'

import { createContext, type ReactNode, useContext, useState } from 'react'
import {
  CONSENT_COOKIE,
  CONSENT_DURATION_IN_SECONDS,
  type ConsentChoice,
  isAnalyticsCookie,
  serializeConsent,
} from '@/modules/privacy/cookie-consent'

interface CookieConsent {
  choice: ConsentChoice | null
  isAsking: boolean
  isNeeded: boolean
  choose: (choice: ConsentChoice) => void
  ask: () => void
}

const CookieConsentContext = createContext<CookieConsent | null>(null)

function writeCookie(name: string, value: string, maxAge: number, domain = '') {
  const secure = window.location.protocol === 'https:' ? '; Secure' : ''
  document.cookie = `${name}=${value}; Path=/; Max-Age=${maxAge}; SameSite=Lax${domain && `; Domain=${domain}`}${secure}`
}

function removeAnalyticsCookies() {
  const names = document.cookie
    .split(/;\s*/)
    .map((cookie) => cookie.split('=')[0])
  const parts = window.location.hostname.split('.')
  const domains = ['', ...parts.map((_, index) => parts.slice(index).join('.'))]
  for (const name of names.filter(isAnalyticsCookie)) {
    for (const domain of domains) writeCookie(name, '', 0, domain)
  }
}

interface CookieConsentProviderProps {
  initialChoice: ConsentChoice | null
  isNeeded: boolean
  children: ReactNode
}

export function CookieConsentProvider({
  initialChoice,
  isNeeded,
  children,
}: CookieConsentProviderProps) {
  const [choice, setChoice] = useState(initialChoice)
  const [isAsking, setIsAsking] = useState(isNeeded && !initialChoice)

  function choose(next: ConsentChoice) {
    const isWithdrawing = choice === 'aceito' && next === 'recusado'
    writeCookie(
      CONSENT_COOKIE,
      serializeConsent(next),
      CONSENT_DURATION_IN_SECONDS,
    )
    setChoice(next)
    setIsAsking(false)
    if (!isWithdrawing) return
    removeAnalyticsCookies()
    window.location.reload()
  }

  return (
    <CookieConsentContext
      value={{
        choice,
        isAsking,
        isNeeded,
        choose,
        ask: () => setIsAsking(true),
      }}
    >
      {children}
    </CookieConsentContext>
  )
}

export function useCookieConsent() {
  const consent = useContext(CookieConsentContext)
  if (!consent)
    throw new Error(
      'useCookieConsent precisa estar dentro de CookieConsentProvider',
    )
  return consent
}
