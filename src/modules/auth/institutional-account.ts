const INSTITUTIONAL_DOMAINS = ['kroton.com.br', 'cogna.com.br']

export function isInstitutionalAccount(account: string | null | undefined) {
  const parts = (account ?? '').toLowerCase().split('@')
  return parts.length === 2 && INSTITUTIONAL_DOMAINS.includes(parts[1])
}
