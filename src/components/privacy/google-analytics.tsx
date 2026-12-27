'use client'

import { usePathname } from 'next/navigation'
import Script from 'next/script'
import { useEffect, useRef } from 'react'
import { toTrackedPath } from '@/modules/privacy/cookie-consent'
import { useCookieConsent } from '@/hooks/use-cookie-consent'
import { startAnalytics, trackPage } from '@/services/analytics.service'

export function GoogleAnalytics({ measurementId }: { measurementId: string }) {
  const { choice } = useCookieConsent()
  const pathname = usePathname()
  const hasStarted = useRef(false)
  const isAllowed = choice === 'aceito'

  useEffect(() => {
    if (!isAllowed) return
    if (!hasStarted.current) startAnalytics(measurementId)
    hasStarted.current = true
    trackPage(toTrackedPath(pathname))
  }, [isAllowed, measurementId, pathname])

  return isAllowed ? (
    <Script
      src={`https://www.googletagmanager.com/gtag/js?id=${measurementId}`}
    />
  ) : null
}
