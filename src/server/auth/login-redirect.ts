import type { LoginErrorCode } from '@/domain/auth/login-errors.constants'
import { env } from '@/server/config/env'

export function redirectTo(location: string) {
  return new Response(null, {
    status: 302,
    headers: {
      Location: String(new URL(location, env.appUrl)),
      'Cache-Control': 'no-store',
    },
  })
}

export const redirectToLoginError = (code: LoginErrorCode) =>
  redirectTo(`/login?erro=${code}`)
