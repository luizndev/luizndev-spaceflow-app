import { type NextRequest, NextResponse } from 'next/server'
import { readSessionToken, SESSION_COOKIE } from '@/server/auth/session-token'
import { env } from '@/server/config/env'
import { buildContentSecurityPolicy } from '@/server/security/content-security-policy'

const PUBLIC_PATHS = ['/login', '/privacidade']
const TWO_YEARS_IN_SECONDS = 2 * 365 * 24 * 60 * 60

const isServerAction = (request: NextRequest) =>
  request.method === 'POST' && request.headers.has('next-action')

const canOpen = async (request: NextRequest) =>
  PUBLIC_PATHS.includes(request.nextUrl.pathname) ||
  isServerAction(request) ||
  Boolean(await readSessionToken(request.cookies.get(SESSION_COOKIE)?.value))

function redirectToLogin(request: NextRequest) {
  const url = request.nextUrl.clone()
  url.pathname = '/login'
  url.search = ''
  return NextResponse.redirect(url)
}

export async function middleware(request: NextRequest) {
  if (!(await canOpen(request))) return redirectToLogin(request)

  const nonce = crypto.randomUUID().replaceAll('-', '')
  const policy = buildContentSecurityPolicy({
    nonce,
    hasAnalytics: Boolean(env.analyticsId),
    isProduction: env.isProduction,
  })
  const headers = new Headers(request.headers)
  headers.set('x-nonce', nonce)
  headers.set('Content-Security-Policy', policy)

  const response = NextResponse.next({ request: { headers } })
  response.headers.set('Content-Security-Policy', policy)
  if (env.appUrl.startsWith('https:')) {
    response.headers.set(
      'Strict-Transport-Security',
      `max-age=${TWO_YEARS_IN_SECONDS}`,
    )
  }
  return response
}

export const config = {
  runtime: 'nodejs',
  matcher: ['/((?!api|_next|.*\\.[a-zA-Z0-9]+$).*)'],
}
