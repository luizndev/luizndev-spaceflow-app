import { after } from 'next/server'
import { AppError } from '@/server/errors/app-error'
import type { LoginErrorCode } from '@/domain/auth/login-errors.constants'
import { finishLoginAttempt } from '@/server/auth/login-attempt'
import { redirectTo, redirectToLoginError } from '@/server/auth/login-redirect'
import { startSession } from '@/server/auth/session'
import { container } from '@/server/container'

const ERROR_CODES: Partial<Record<number, LoginErrorCode>> = {
  403: 'dominio',
  409: 'conflito',
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url)
  const attempt = await finishLoginAttempt(searchParams.get('state'))

  if (!attempt) return redirectToLoginError('expirado')
  if (searchParams.get('error') === 'access_denied')
    return redirectToLoginError('cancelado')

  try {
    const user = await container.loginWithMicrosoft({
      code: searchParams.get('code') ?? '',
      ...attempt,
    })
    await startSession(user.id)
    after(() => container.deleteExpiredRecords())
    return redirectTo('/dashboard')
  } catch (error) {
    const code =
      error instanceof AppError ? ERROR_CODES[error.status] : undefined
    if (!code) {
      console.error(
        'Erro no login com a Microsoft:',
        searchParams.get('error_description') ?? error,
      )
    }
    return redirectToLoginError(code ?? 'falha')
  }
}
