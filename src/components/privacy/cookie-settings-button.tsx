'use client'

import { useCookieConsent } from '@/hooks/use-cookie-consent'

export function CookieSettingsButton() {
  const { isNeeded, ask } = useCookieConsent()
  if (!isNeeded) return null

  return (
    <button
      type="button"
      onClick={ask}
      className="cursor-pointer underline-offset-4 hover:underline"
    >
      Preferências de cookies
    </button>
  )
}
