export function isInstitutionalAccount(
  account: string | null | undefined,
  domains: string[],
) {
  const parts = (account ?? '').toLowerCase().split('@')
  return parts.length === 2 && domains.includes(parts[1])
}
