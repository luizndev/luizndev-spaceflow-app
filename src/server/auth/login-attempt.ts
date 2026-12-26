import { createHash, randomBytes } from 'node:crypto'
import { cookies } from 'next/headers'
import { env } from '@/server/config/env'

const COOKIE = 'portal_login'
const PATH = '/api/auth/microsoft'
const DURATION_IN_SECONDS = 10 * 60

const createSecret = () => randomBytes(32).toString('base64url')

interface LoginAttempt {
  state: string
  nonce: string
  codeVerifier: string
}

export async function startLoginAttempt() {
  const attempt: LoginAttempt = {
    state: createSecret(),
    nonce: createSecret(),
    codeVerifier: createSecret(),
  }

  ;(await cookies()).set(COOKIE, JSON.stringify(attempt), {
    httpOnly: true,
    sameSite: 'lax',
    secure: env.isProduction,
    path: PATH,
    maxAge: DURATION_IN_SECONDS,
  })

  const codeChallenge = createHash('sha256')
    .update(attempt.codeVerifier)
    .digest('base64url')
  return { state: attempt.state, nonce: attempt.nonce, codeChallenge }
}

export async function finishLoginAttempt(
  state: string | null,
): Promise<LoginAttempt | null> {
  const store = await cookies()
  const value = store.get(COOKIE)?.value
  store.delete({ name: COOKIE, path: PATH })

  try {
    const attempt = JSON.parse(value ?? '') as LoginAttempt
    return state && attempt.state === state ? attempt : null
  } catch {
    return null
  }
}
