export function isTrustedOrigin(
  request: Pick<Request, 'headers'>,
  appUrl: string,
) {
  const site = request.headers.get('sec-fetch-site')
  if (site && !['same-origin', 'none'].includes(site)) return false

  const origin = request.headers.get('origin')
  if (!origin) return true
  if (!URL.canParse(origin)) return false
  return (
    origin === new URL(appUrl).origin ||
    new URL(origin).host === request.headers.get('host')
  )
}
