export const CONSENT_COOKIE = 'spaceflow_consentimento'
export const CONSENT_DURATION_IN_SECONDS = 180 * 24 * 60 * 60
const POLICY_VERSION = '1'

export type ConsentChoice = 'aceito' | 'recusado'

export const serializeConsent = (choice: ConsentChoice) =>
  `${choice}.${POLICY_VERSION}`

export function parseConsent(value: string | undefined): ConsentChoice | null {
  const [choice, version] = (value ?? '').split('.')
  if (version !== POLICY_VERSION) return null
  return choice === 'aceito' || choice === 'recusado' ? choice : null
}

export const isAnalyticsCookie = (name: string) => /^_ga(_|$)/.test(name)

export const toTrackedPath = (pathname: string) =>
  pathname.replace(/^\/chat\/.+$/, '/chat')
