import { limitLogin } from '@/server/security/request-guard'
import { startLoginAttempt } from '@/server/auth/login-attempt'
import { redirectTo, redirectToLoginError } from '@/server/auth/login-redirect'
import { env } from '@/server/config/env'
import { container } from '@/server/container'

export const dynamic = 'force-dynamic'

export async function GET(request: Request) {
  if (!env.microsoft.isConfigured) return redirectToLoginError('configuracao')
  try {
    await limitLogin(request)
  } catch {
    return redirectToLoginError('limite')
  }
  return redirectTo(
    container.microsoft.getAuthorizationUrl(await startLoginAttempt()),
  )
}
